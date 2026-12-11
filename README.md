# holiday.twtool.tw — 台灣國定假日請假攻略

台灣國定假日、連假日期與請假攻略（請 X 天休 Y 天）。Next.js 14 (App Router) + Tailwind CSS 靜態匯出。

前台僅呈現**今年＋明年**，資料以 [data.gov.tw 14718](https://data.gov.tw/dataset/14718) 為準；請假攻略僅供參考，實際放假以人事總處公告為準。

站點以「連假決策」為主：`/` 決策首頁、`/guides` 請假攻略文、`/[year]` 行事曆查證。攻略文案可執行：

```bash
python scripts/generate_guides_editorial.py
```

## 開發

```bash
npm install
npm run dev
```

## 建置

```bash
npm run build
npm start
```

靜態匯出產物在 `out/`（`next.config.mjs` 已設 `output: 'export'`）。

### Cloudflare Pages 部署設定

本專案是**純靜態站**，請在 Cloudflare Pages 建置設定使用：

| 項目 | 建議值 |
|------|--------|
| Build command | `npm run build` |
| Build output directory | `out` |

不要使用 `npx @cloudflare/next-on-pages`（該工具給 SSR／Edge 用；搭配靜態匯出易因 wrangler peer 依賴衝突建置失敗）。

## 如何測試

```bash
npm run dev
```

瀏覽器開啟 **http://localhost:3000**，確認年份切換、連假卡片與請假攻略正常。

```bash
npm run build
```

## 資料更新

### 主線：Open Data（每月）

```bash
python scripts/fetch_opendata_holidays.py --merge --output data/holidays.json --years 2025,2026,2027
# 本機 SSL 異常時加 --insecure
```

- 來源：[data.gov.tw 14718](https://data.gov.tw/dataset/14718)
- CI：`.github/workflows/monthly-tw-opendata.yml`（開 PR）

### 備援：人事總處公告爬蟲

```bash
pip install -r scripts/requirements.txt
python scripts/fetch_holidays.py -o data/holidays.json --merge
```

## 技術規格

- **CSS**: Tailwind CSS (grid / flex)
- **Icons**: lucide-react
- **Fonts**: Noto Sans TC
- **SEO**: Metadata、Schema.org Dataset / Table JSON-LD
