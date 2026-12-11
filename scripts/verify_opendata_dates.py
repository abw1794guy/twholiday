#!/usr/bin/env python3
"""比對 data/holidays.json 與 data.gov.tw 14718 CSV 的放假區間。"""
from __future__ import annotations

import csv
import io
import json
import re
import ssl
import sys
from datetime import datetime, timedelta
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
UA = "Mozilla/5.0 (compatible; holiday-verify/1.0)"
CTX = ssl._create_unverified_context()


def http_get(url: str) -> bytes:
    req = Request(url, headers={"User-Agent": UA})
    with urlopen(req, timeout=60, context=CTX) as resp:
        return resp.read()


def decode(raw: bytes) -> str:
    for enc in ("utf-8-sig", "utf-8", "big5", "cp950"):
        try:
            t = raw.decode(enc)
            if "西元日期" in t or "是否放假" in t:
                return t
        except UnicodeDecodeError:
            pass
    return raw.decode("utf-8", errors="replace")


def pick_url(dists: list, roc: int) -> str | None:
    cands = []
    for d in dists:
        desc = d.get("resourceDescription") or ""
        if "google" in desc.lower() or "行事曆專用" in desc:
            continue
        if (d.get("resourceFormat") or "").upper() != "CSV":
            continue
        m = re.search(r"(\d{2,3})\s*年", desc)
        if not m or int(m.group(1)) != roc:
            continue
        score = 50 if ("更新" in desc or "修正" in desc) else 10
        cands.append((score, d["resourceDownloadUrl"], desc))
    if not cands:
        return None
    cands.sort(reverse=True)
    print(f"  CSV: {cands[0][2]}")
    return cands[0][1]


def parse_off_days(text: str) -> list[datetime]:
    rows = list(csv.DictReader(io.StringIO(text)))
    out = []
    for r in rows:
        flag = (r.get("是否放假") or "").strip()
        date = (r.get("西元日期") or "").strip().replace("/", "")
        if flag != "2" or not re.fullmatch(r"\d{8}", date):
            continue
        out.append(datetime.strptime(date, "%Y%m%d"))
    return sorted(out)


def spans(days: list[datetime]) -> list[tuple[str, str, int]]:
    if not days:
        return []
    res = []
    cur = [days[0]]
    for d in days[1:]:
        if d - cur[-1] == timedelta(days=1):
            cur.append(d)
        else:
            res.append(
                (
                    cur[0].strftime("%Y-%m-%d"),
                    cur[-1].strftime("%Y-%m-%d"),
                    (cur[-1] - cur[0]).days + 1,
                )
            )
            cur = [d]
    res.append(
        (
            cur[0].strftime("%Y-%m-%d"),
            cur[-1].strftime("%Y-%m-%d"),
            (cur[-1] - cur[0]).days + 1,
        )
    )
    return res


def main() -> int:
    local = json.loads((ROOT / "data" / "holidays.json").read_text(encoding="utf-8"))
    meta = json.loads(http_get("https://data.gov.tw/api/v2/rest/dataset/14718").decode())
    dists = meta["result"]["distribution"]
    ok = True

    for year, roc in ((2026, 115), (2027, 116)):
        print(f"=== {year} ===")
        url = pick_url(dists, roc)
        if not url:
            print("  ERROR: no CSV")
            ok = False
            continue
        off = parse_off_days(decode(http_get(url)))
        csv_spans = set(spans(off))
        # local holiday ranges should be subset of off-day spans OR contained in consecutive off days
        for h in local["years"][str(year)]:
            if "makeup" in h["id"] or not h.get("dateStart"):
                continue
            key = (h["dateStart"], h["dateEnd"] or h["dateStart"], h["days"])
            # also accept if every day in range is off
            s = datetime.strptime(h["dateStart"], "%Y-%m-%d")
            e = datetime.strptime(h["dateEnd"] or h["dateStart"], "%Y-%m-%d")
            days = []
            d = s
            while d <= e:
                days.append(d)
                d += timedelta(days=1)
            all_off = all(x in off for x in days)
            match = key in csv_spans or all_off
            mark = "OK" if match else "MISMATCH"
            if not match:
                ok = False
            print(f"  [{mark}] {h['name']}: {h['dateStart']}~{h['dateEnd']} ({h['days']})")
            if not match:
                # show nearest csv spans overlapping
                near = [sp for sp in csv_spans if not (sp[1] < h["dateStart"] or sp[0] > (h["dateEnd"] or h["dateStart"]))]
                print(f"         nearest CSV spans: {near[:3]}")

    print("RESULT:", "PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
