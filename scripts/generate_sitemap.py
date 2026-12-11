#!/usr/bin/env python3
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
guides = json.loads((ROOT / "data" / "guides-editorial.json").read_text(encoding="utf-8"))
base = "https://holiday.twtool.tw"
urls = [
    f"{base}/",
    f"{base}/guides/",
    f"{base}/2026/",
    f"{base}/2027/",
    f"{base}/about/",
    f"{base}/privacy/",
    f"{base}/contact/",
]
urls += [f"{base}/guides/{g['slug']}/" for g in guides]

lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
]
for u in urls:
    if u == f"{base}/":
        pri = "1.0"
    elif "/guides/" in u:
        pri = "0.9"
    else:
        pri = "0.7"
    lines.append(
        f"  <url><loc>{u}</loc><changefreq>weekly</changefreq><priority>{pri}</priority></url>"
    )
lines.append("</urlset>")
(ROOT / "public" / "sitemap.xml").write_text("\n".join(lines) + "\n", encoding="utf-8")
print(f"Wrote {len(urls)} urls")
