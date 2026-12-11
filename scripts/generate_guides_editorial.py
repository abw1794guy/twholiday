#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""依 data/holidays.json 產生 data/guides-editorial.json（日期以 Open Data 為準）。"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOLIDAYS = ROOT / "data" / "holidays.json"
OUT = ROOT / "data" / "guides-editorial.json"

SLUG = {
    "new-year": "yuandan",
    "lunar-new-year": "chunjie",
    "peace-memorial": "228",
    "qingming": "qingming",
    "labor-day": "laodong",
    "dragon-boat": "duanwu",
    "mid-autumn": "zhongqiu",
    "teachers-day": "jiaoshi",
    "national-day": "guoqing",
    "retrocession": "guangfu",
    "constitution": "xingxian",
}


def key_from_id(hid: str) -> str:
    for k, s in SLUG.items():
        if hid.startswith(k):
            return s
    return hid.replace("_", "-")


def main() -> None:
    holidays = json.loads(HOLIDAYS.read_text(encoding="utf-8"))
    guides: list[dict] = []

    for year in ("2026", "2027"):
        items = holidays["years"][year]
        multi = [h for h in items if h.get("days", 0) >= 3]
        longest = max(multi, key=lambda h: h["days"]) if multi else None

        intro_long = ""
        if longest:
            intro_long = (
                f"本年度最長連假之一是「{longest['name']}」（{longest['days']} 天），"
                "若年假有限可優先卡位。"
            )

        guides.append(
            {
                "slug": f"{year}-best-leave",
                "year": year,
                "title": f"{year} 台灣連假請假總覽｜哪次最值得請假",
                "description": (
                    f"{year} 年國定假日與連假整理：依天數與請假成本排出優先順序，協助規劃年假。"
                ),
                "isYearOverview": True,
                "intro": [
                    f"規劃 {year} 年休假時，最有效的方式不是把所有假都請掉，"
                    "而是先抓「免請假就能連休」與「請很少天就能放大」的連假。",
                    f"以下整理以行政院人事行政總處辦公日曆（政府開放資料）為日期依據；"
                    "請假攻略為本站編輯建議，實際仍以官方公告與公司規定為準。",
                    intro_long or f"{year} 年請搭配各連假攻略與行事曆一起看。",
                ],
                "leaveDetail": [
                    "建議先把「免請假」的 3 天以上連假標記在行事曆，"
                    "再決定要不要動用年假去銜接更長假期。",
                    "若年假有限，優先加在春節、清明、中秋、國慶這類本來就較長"
                    "或容易銜接週末的假期。",
                    f"完整日期與月曆請見本站 {year} 年行事曆頁，可與人事總處公告交叉核對。",
                ],
                "notes": [
                    "勞動節適用對象可能依身份而異，請假前請確認公司是否放假。",
                    "政策若修正放假日，以人事總處最新公告為準；本站會依 Open Data 更新。",
                ],
                "faqs": [
                    {
                        "question": f"{year} 年還有哪些長假？",
                        "answer": "請見本頁相關連假攻略與行事曆一覽；天數 3 天以上者通常較值得規劃。",
                    },
                    {
                        "question": "要請假應該先看什麼？",
                        "answer": "先看官方放假起迄，再看是否已含週末；最後才決定要不要請年假把前後補齊。",
                    },
                ],
                "travelHints": [
                    "長假優先安排返鄉或國內疏運較可控的行程；熱門連假交通與住宿請提早。",
                    "若要出國，先確認連假長短是否匹配來回時間，再回頭用請假攻略放大假期。",
                ],
            }
        )

        for h in items:
            if h.get("name") == "補假" or "makeup" in h.get("id", ""):
                continue
            key = key_from_id(h["id"])
            slug = f"{year}-{key}"
            name = h["name"]
            days = h["days"]
            plan = h.get("best_leave_plan") or "請對照行事曆規劃"
            start, end = h["dateStart"], h["dateEnd"]
            plan_short = plan.split("：")[0] if "：" in plan else plan[:24]

            guides.append(
                {
                    "slug": slug,
                    "holidayId": h["id"],
                    "year": year,
                    "title": f"{year}{name}連假請假攻略｜{plan_short}",
                    "description": (
                        f"{year} {name}放假 {start}～{end}（{days} 天）。"
                        "說明如何請假、能休幾天，以及規劃時要注意的事項。"
                    ),
                    "intro": [
                        f"{year} 年「{name}」依人事總處辦公日曆，放假期間為 {start} 至 {end}，共 {days} 天。",
                        f"若你的目標是用最少年假換最長休息，可先看結論：{plan}。",
                        "以下說明怎麼理解這段連假、請假時常見做法，以及和前後假期的關係。"
                        "日期以政府開放資料為準，若公告修正請以官方為先。",
                    ],
                    "leaveDetail": [
                        f"官方放假：{start}～{end}（{days} 天）。",
                        f"本站建議：{plan}。",
                        "實務上請先對照自己公司的出勤規則（是否含例假、是否需事先核准），"
                        "再把請假單上的日期與連假銜接寫清楚，避免只請到中間一天卻無法連上週末。",
                        "若年假充足、想拉長假期，可評估向前或向後各請數日，"
                        "但請同步考慮人潮與返鄉交通尖峰。",
                    ],
                    "notes": [
                        h.get("makeUpWorkNote")
                        or "請留意是否有補假說明；無補班不代表交通不塞。",
                        "本頁請假天數建議為編輯整理，非人事總處強制規定。",
                        "實際放假日以行政院人事行政總處公告為準。",
                    ],
                    "faqs": [
                        {
                            "question": f"{year} {name}放幾天？",
                            "answer": (
                                f"依目前開放資料，放假 {start}～{end}，共 {days} 天。"
                                "若日後公告修正，以官方為準。"
                            ),
                        },
                        {
                            "question": "一定要請年假嗎？",
                            "answer": (
                                "不一定。若官方連假已含你需要的天數，可能免請假；"
                                f"若要再延長，才需依「{plan}」評估。"
                            ),
                        },
                        {
                            "question": "和行事曆不一樣怎麼辦？",
                            "answer": "請以人事總處最新辦公日曆為準，並可到本站資料來源區塊查看 Open Data 更新日。",
                        },
                    ],
                    "travelHints": [
                        "連假適合安排返鄉、近郊或國內短住；出發前先查路況與訂房。",
                        "若規劃較長程旅行，請以連假實際天數評估來回時間，避免把交通日算進純休息。",
                    ],
                }
            )

    OUT.write_text(json.dumps(guides, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(guides)} guides -> {OUT}")


if __name__ == "__main__":
    main()
