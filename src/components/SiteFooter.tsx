import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="max-w-5xl mx-auto px-4 py-8 text-sm text-slate-600 space-y-3">
        <p className="font-semibold text-slate-800">台灣國定假日 · 連假請假攻略</p>
        <nav className="flex flex-wrap gap-x-4 gap-y-2" aria-label="頁尾連結">
          <Link href="/" className="hover:text-slate-900 underline-offset-2 hover:underline">
            首頁
          </Link>
          <Link href="/guides/" className="hover:text-slate-900 underline-offset-2 hover:underline">
            連假攻略
          </Link>
          <Link href="/about/" className="hover:text-slate-900 underline-offset-2 hover:underline">
            關於本站
          </Link>
          <Link href="/privacy/" className="hover:text-slate-900 underline-offset-2 hover:underline">
            隱私權政策
          </Link>
          <Link href="/contact/" className="hover:text-slate-900 underline-offset-2 hover:underline">
            聯絡我們
          </Link>
        </nav>
        <p className="text-slate-500 leading-relaxed">
          資料來源：政府資料開放平臺 data.gov.tw 資料集 14718（人事總處辦公日曆表）。
          前台僅呈現今年與明年之官方開放資料；實際放假、補班請以人事行政總處公告為準。請假攻略僅供參考。
        </p>
      </div>
    </footer>
  )
}
