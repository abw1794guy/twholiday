import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '聯絡我們',
  description: '資料勘誤、合作或 AdSense／內容相關洽詢。',
  alternates: { canonical: 'https://holiday.twtool.tw/contact' },
}

export default function ContactPage() {
  const email = 'hello@twtool.tw'

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-6">聯絡我們</h1>
        <div className="space-y-4 text-slate-700 leading-relaxed">
          <p>資料勘誤、活動來源建議、合作或廣告相關，歡迎來信：</p>
          <p>
            <a
              href={`mailto:${email}?subject=${encodeURIComponent('holiday.twtool.tw 洽詢')}`}
              className="inline-flex rounded-lg bg-rose-600 px-4 py-2.5 font-semibold text-white hover:bg-rose-700"
            >
              {email}
            </a>
          </p>
          <p className="text-sm text-slate-500">
            請在主旨註明「假期資料」，並附上頁面網址，我們會儘速查證。
          </p>
        </div>
      </main>
    </div>
  )
}
