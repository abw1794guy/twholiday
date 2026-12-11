#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
從 data.gov.tw 資料集 14718（人事總處辦公日曆表 CSV）更新 data/holidays.json。

主線資料來源（每月 CI 建議執行）：
  https://data.gov.tw/dataset/14718

用法：
  python fetch_opendata_holidays.py --merge --output ../data/holidays.json
  python fetch_opendata_holidays.py --years 2025,2026,2027 --merge -o ../data/holidays.json
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import re
import ssl
import sys
from collections import defaultdict
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any
from urllib.request import Request, urlopen

DATASET_API = "https://data.gov.tw/api/v2/rest/dataset/14718"
USER_AGENT = "Mozilla/5.0 (compatible; holiday-twtool-tw/1.0; +https://holiday.twtool.tw)"
_SSL_CTX: ssl.SSLContext | None = None


def _ssl_context() -> ssl.SSLContext | None:
    return _SSL_CTX

# 備註關鍵字 → (id_slug, 顯示名, 英文名, 預設旅遊建議)
HOLIDAY_NAME_MAP: list[tuple[str, str, str, str, list[str]]] = [
    ("春節", "lunar-new-year", "春節", "Lunar New Year", ["日本雪祭／溫泉", "東南亞避寒", "國內環島"]),
    ("開國紀念日", "new-year", "元旦", "New Year's Day", ["台北跨年", "礁溪溫泉", "日本初詣"]),
    ("元旦", "new-year", "元旦", "New Year's Day", ["台北跨年", "礁溪溫泉", "日本初詣"]),
    ("和平紀念日", "peace-memorial", "和平紀念日（228）", "Peace Memorial Day", ["中部賞櫻", "離島小旅行", "北台灣步道"]),
    ("二二八", "peace-memorial", "和平紀念日（228）", "Peace Memorial Day", ["中部賞櫻", "離島小旅行", "北台灣步道"]),
    ("兒童節", "qingming", "兒童節／清明節", "Children's Day & Qingming", ["掃墓＋踏青", "花東縱谷", "日本賞櫻尾聲"]),
    ("清明", "qingming", "兒童節／清明節", "Children's Day & Qingming", ["掃墓＋踏青", "花東縱谷", "日本賞櫻尾聲"]),
    ("勞動節", "labor-day", "勞動節", "Labor Day", ["宜蘭礁溪", "清境", "日本黃金週周邊"]),
    ("端午", "dragon-boat", "端午節", "Dragon Boat Festival", ["龍舟觀賽", "離島", "日本初夏祭"]),
    ("中秋", "mid-autumn", "中秋節", "Mid-Autumn Festival", ["烤肉露營", "日本紅葉先行", "花東夜宿"]),
    ("教師節", "teachers-day", "教師節", "Teachers' Day", ["中部山線", "日本秋遊", "國內溫泉"]),
    ("孔子誕辰", "teachers-day", "教師節", "Teachers' Day", ["中部山線", "日本秋遊", "國內溫泉"]),
    ("國慶", "national-day", "國慶日", "National Day", ["國慶煙火", "日本紅葉", "北部近郊"]),
    ("光復", "retrocession", "台灣光復節", "Taiwan Retrocession Day", ["金門戰地", "馬祖", "本島秋遊"]),
    ("行憲", "constitution", "行憲紀念日", "Constitution Day", ["聖誕市集", "日本冬燈飾", "溫泉之旅"]),
]


def http_get(url: str, timeout: int = 60) -> bytes:
    req = Request(url, headers={"User-Agent": USER_AGENT})
    with urlopen(req, timeout=timeout, context=_ssl_context()) as resp:
        return resp.read()


def decode_csv_bytes(raw: bytes) -> str:
    for enc in ("utf-8-sig", "utf-8", "big5", "cp950"):
        try:
            text = raw.decode(enc)
            if "西元日期" in text or "是否放假" in text:
                return text
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", errors="replace")


def roc_year_from_desc(desc: str) -> int | None:
    m = re.search(r"(\d{2,3})\s*年", desc)
    if not m:
        return None
    return int(m.group(1))


def is_google_calendar_resource(desc: str) -> bool:
    return "google" in desc.lower() or "行事曆專用" in desc


def pick_resources(distributions: list[dict], target_years: set[str] | None) -> dict[str, str]:
    """回傳 {西元年字串: download_url}，同年度優先含「更新」的非 Google 資源。"""
    candidates: dict[str, list[tuple[int, str, str]]] = defaultdict(list)
    for dist in distributions:
        desc = dist.get("resourceDescription") or ""
        url = dist.get("resourceDownloadUrl") or ""
        fmt = (dist.get("resourceFormat") or "").upper()
        if not url or fmt != "CSV" or is_google_calendar_resource(desc):
            continue
        roc = roc_year_from_desc(desc)
        if roc is None:
            continue
        year = str(roc + 1911)
        if target_years and year not in target_years:
            continue
        score = 10
        if "更新" in desc or "修正" in desc:
            score += 50
        # 較新的資源描述通常較後出現，保留順序加分
        candidates[year].append((score, desc, url))

    chosen: dict[str, str] = {}
    for year, items in candidates.items():
        items.sort(key=lambda x: x[0], reverse=True)
        chosen[year] = items[0][2]
    return chosen


def parse_date_cell(value: str) -> datetime | None:
    v = value.strip().replace("/", "").replace("-", "")
    if re.fullmatch(r"\d{8}", v):
        return datetime.strptime(v, "%Y%m%d")
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", value.strip()):
        return datetime.strptime(value.strip(), "%Y-%m-%d")
    return None


def match_holiday_meta(note: str) -> tuple[str, str, str, list[str]] | None:
    note = note.strip()
    if not note:
        return None
    for key, slug, name, name_en, tips in HOLIDAY_NAME_MAP:
        if key in note:
            return slug, name, name_en, tips
    # 一般週末放假、補假等沒有具名節日
    if "補假" in note:
        return "makeup-holiday", note[:40], "Compensatory Holiday", []
    return None


def parse_calendar_csv(text: str) -> list[dict[str, Any]]:
    reader = csv.DictReader(io.StringIO(text))
    rows: list[dict[str, Any]] = []
    for row in reader:
        # 容錯欄位名空白
        normalized = { (k or "").strip(): (v or "").strip() for k, v in row.items() }
        date_raw = normalized.get("西元日期") or normalized.get("date") or ""
        holiday_flag = normalized.get("是否放假") or normalized.get("isHoliday") or ""
        note = normalized.get("備註") or normalized.get("name") or ""
        dt = parse_date_cell(date_raw)
        if not dt:
            continue
        is_off = holiday_flag in ("2", "true", "True", "Y", "y")
        rows.append(
            {
                "date": dt,
                "isHoliday": is_off,
                "note": note,
                "weekday": normalized.get("星期", ""),
            }
        )
    rows.sort(key=lambda r: r["date"])
    return rows


def group_holiday_spans(rows: list[dict[str, Any]], year: str) -> list[dict[str, Any]]:
    """將連續放假日聚成區間；具名節日優先用備註對應。"""
    off_days = [r for r in rows if r["isHoliday"]]
    if not off_days:
        return []

    spans: list[list[dict[str, Any]]] = []
    current: list[dict[str, Any]] = [off_days[0]]
    for r in off_days[1:]:
        prev = current[-1]["date"]
        if r["date"] - prev == timedelta(days=1):
            current.append(r)
        else:
            spans.append(current)
            current = [r]
    spans.append(current)

    items: list[dict[str, Any]] = []
    used_ids: set[str] = set()
    for span in spans:
        named = None
        for day in span:
            meta = match_holiday_meta(day["note"])
            if meta and not meta[0].startswith("makeup"):
                named = meta
                break
        if not named:
            # 純週末連休略過（不進國定假日列表）；若有補假備註則保留
            notes = " ".join(d["note"] for d in span)
            if "補假" not in notes and all(not d["note"] or d["note"] in ("",) for d in span):
                # 週末無備註 → 跳過
                continue
            if not any(d["note"] for d in span):
                continue
            # 有備註但非對照表：仍可能是國定假日名稱
            first_note = next((d["note"] for d in span if d["note"]), "")
            named = match_holiday_meta(first_note)
            if not named:
                slug = re.sub(r"[^a-z0-9]+", "-", first_note.lower())[:24] or "holiday"
                named = (slug, first_note or "放假", first_note or "Holiday", [])

        slug, name, name_en, tips = named
        item_id = f"{slug}-{year}"
        if item_id in used_ids:
            item_id = f"{slug}-{span[0]['date'].strftime('%m%d')}-{year}"
        used_ids.add(item_id)

        date_start = span[0]["date"].strftime("%Y-%m-%d")
        date_end = span[-1]["date"].strftime("%Y-%m-%d")
        days = (span[-1]["date"] - span[0]["date"]).days + 1
        make_up = None
        for d in span:
            if "補行上班" in d["note"] or "補班" in d["note"]:
                make_up = d["note"]
        # 補班通常出現在 isHoliday=0 的日子，額外掃描整年
        is_single = days == 1
        if is_single:
            best_plan = f"單日假：可依需求請假搭配週末（以人事總處公告為準）"
        else:
            best_plan = f"免請假：連休 {days} 天（實際以人事總處公告為準）"

        items.append(
            {
                "id": item_id,
                "name": name,
                "nameEn": name_en,
                "dateStart": date_start,
                "dateEnd": date_end,
                "days": days,
                "isSingleDay": is_single,
                "makeUpWorkNote": make_up,
                "best_leave_plan": best_plan,
                "travel_suggestions": tips,
            }
        )
    return items


def find_makeup_notes(rows: list[dict[str, Any]]) -> str | None:
    notes = []
    for r in rows:
        n = r["note"]
        if "補行上班" in n or ("補班" in n and "補假" not in n):
            notes.append(f"{r['date'].strftime('%Y/%-m/%-d') if False else r['date'].strftime('%Y/%m/%d')} {n}")
    if not notes:
        return None
    return "；".join(notes[:5])


def merge_year_items(existing: list[dict], incoming: list[dict]) -> list[dict]:
    by_id = {e["id"]: dict(e) for e in existing}
    # 也用名稱模糊對應，避免 id 不一致
    by_name = {e.get("name", ""): e["id"] for e in existing}

    for item in incoming:
        eid = item["id"]
        matched_id = eid if eid in by_id else by_name.get(item["name"])
        if matched_id and matched_id in by_id:
            cur = by_id[matched_id]
            # Open Data 權威欄位：日期、天數
            for k in ("dateStart", "dateEnd", "days", "isSingleDay", "name", "nameEn"):
                if item.get(k) not in (None, ""):
                    cur[k] = item[k]
            if item.get("makeUpWorkNote"):
                cur["makeUpWorkNote"] = item["makeUpWorkNote"]
            # 保留既有攻略／旅遊建議（若有較豐富內容）
            if not cur.get("best_leave_plan") and item.get("best_leave_plan"):
                cur["best_leave_plan"] = item["best_leave_plan"]
            if (not cur.get("travel_suggestions")) and item.get("travel_suggestions"):
                cur["travel_suggestions"] = item["travel_suggestions"]
        else:
            by_id[eid] = item
    return sorted(by_id.values(), key=lambda x: x.get("dateStart") or "9999")


def merge_into_holidays(existing_path: Path, scraped: dict[str, list], makeup_by_year: dict[str, str | None]) -> dict:
    if existing_path.exists():
        with open(existing_path, "r", encoding="utf-8") as f:
            data = json.load(f)
    else:
        data = {
            "meta": {},
            "year_meta": {},
            "monthly_travel_tips": {},
            "years": {},
        }

    meta = data.setdefault("meta", {})
    meta["source"] = "行政院人事行政總處政府行政機關辦公日曆表（data.gov.tw 資料集 14718）"
    meta["lastUpdated"] = datetime.now().strftime("%Y-%m-%d")
    note = meta.get("updateNote") or ""
    stamp = f"Open Data 自動更新於 {meta['lastUpdated']}。"
    if stamp not in note:
        meta["updateNote"] = (note + " " + stamp).strip()

    years = data.setdefault("years", {})
    year_meta = data.setdefault("year_meta", {})

    for y, items in scraped.items():
        makeup = makeup_by_year.get(y)
        if makeup:
            for it in items:
                if not it.get("makeUpWorkNote"):
                    it["makeUpWorkNote"] = makeup
        years[y] = merge_year_items(years.get(y, []), items)

        # 更新 year_meta 基本狀態
        ym = year_meta.get(y, {})
        longest = max(items, key=lambda i: i.get("days", 0), default=None)
        ym = {
            "status": ym.get("status") or "official",
            "announcement": ym.get("announcement")
            or "行政院人事行政總處辦公日曆表（Open Data）",
            "longestHolidayName": (longest or {}).get("name") or ym.get("longestHolidayName") or "春節",
            "longestHolidayDays": (longest or {}).get("days") or ym.get("longestHolidayDays") or 0,
            "bestTrickLeaveDays": ym.get("bestTrickLeaveDays", 0),
            "note": ym.get("note")
            or f"{y} 年資料依 data.gov.tw 資料集 14718 CSV 合併更新。",
        }
        # 若已有 official/historical 保留；predicted 被 Open Data 覆蓋時改 official
        if ym["status"] == "predicted":
            ym["status"] = "official"
            ym["announcement"] = "行政院人事行政總處辦公日曆表（Open Data）"
        year_meta[y] = ym

    data["meta"] = meta
    data["years"] = years
    data["year_meta"] = year_meta
    return data


def main() -> int:
    ap = argparse.ArgumentParser(description="從 data.gov.tw 14718 更新 holidays.json")
    ap.add_argument("--output", "-o", type=Path, default=Path(__file__).resolve().parents[1] / "data" / "holidays.json")
    ap.add_argument("--merge", action="store_true", default=True, help="與現有 JSON 合併（預設開啟）")
    ap.add_argument("--no-merge", action="store_true", help="不合併，只輸出抓到的 years")
    ap.add_argument("--years", default="", help="西元年逗號分隔；空白＝最近／可用年度全部下載")
    ap.add_argument("--dry-run", action="store_true", help="只列印，不寫入")
    ap.add_argument("--insecure", action="store_true", help="略過 SSL 驗證（僅本機／憑證異常時）")
    args = ap.parse_args()
    global _SSL_CTX
    if args.insecure:
        _SSL_CTX = ssl._create_unverified_context()
    merge = args.merge and not args.no_merge
    target_years = {y.strip() for y in args.years.split(",") if y.strip()} or None

    print("抓取 data.gov.tw 資料集 14718 metadata...", file=sys.stderr)
    try:
        raw = http_get(DATASET_API)
        payload = json.loads(raw.decode("utf-8"))
    except Exception as e:
        print(f"無法取得資料集 API: {e}", file=sys.stderr)
        return 1

    result = payload.get("result") or {}
    distributions = result.get("distribution") or []
    resources = pick_resources(distributions, target_years)
    if not resources:
        print("找不到符合條件的 CSV 資源。", file=sys.stderr)
        return 1

    scraped: dict[str, list] = {}
    makeup_by_year: dict[str, str | None] = {}
    for year, url in sorted(resources.items()):
        print(f"下載 {year} CSV...", file=sys.stderr)
        try:
            csv_bytes = http_get(url)
            text = decode_csv_bytes(csv_bytes)
            rows = parse_calendar_csv(text)
            items = group_holiday_spans(rows, year)
            makeup_by_year[year] = find_makeup_notes(rows)
            scraped[year] = items
            print(f"  → {len(items)} 個具名／連假區間（列數 {len(rows)}）", file=sys.stderr)
        except Exception as e:
            print(f"  失敗: {e}", file=sys.stderr)

    if not scraped:
        print("未成功解析任何年度。", file=sys.stderr)
        return 1

    if merge:
        out_data = merge_into_holidays(args.output, scraped, makeup_by_year)
    else:
        out_data = {
            "meta": {
                "source": "data.gov.tw 14718",
                "lastUpdated": datetime.now().strftime("%Y-%m-%d"),
                "updateNote": "opendata dry extract",
            },
            "years": scraped,
        }

    out_json = json.dumps(out_data, ensure_ascii=False, indent=2) + "\n"
    if args.dry_run:
        print(out_json[:4000])
        return 0

    args.output.parent.mkdir(parents=True, exist_ok=True)
    with open(args.output, "w", encoding="utf-8") as f:
        f.write(out_json)
    print(f"已寫入 {args.output}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
