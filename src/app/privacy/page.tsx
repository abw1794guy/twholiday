import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '隱私權政策',
  description: '本站隱私權政策：Cookie、Google Analytics 與 AdSense 說明。',
  alternates: { canonical: 'https://holiday.twtool.tw/privacy' },
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-6">隱私權政策</h1>
        <div className="space-y-5 text-slate-700 leading-relaxed">
          <p>最後更新：2026-12-10</p>
          <p>
            本站重視您的隱私。我們不會要求註冊帳號，也不主動蒐集可識別個人身分的表單資料（聯絡信箱僅在您主動來信時由郵件服務處理）。
          </p>
          <h2 className="text-xl font-bold text-slate-900">Cookie 與第三方服務</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Google Analytics</strong>：用來瞭解聚合流量與頁面瀏覽，可能使用 Cookie。詳見{' '}
              <a
                href="https://policies.google.com/privacy"
                className="text-rose-700 underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google 隱私權政策
              </a>
              。
            </li>
            <li>
              <strong>Google AdSense</strong>（若已啟用）：用於顯示廣告，可能使用 Cookie 提供相關廣告。您可透過{' '}
              <a
                href="https://adssettings.google.com/"
                className="text-rose-700 underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google 廣告設定
              </a>{' '}
              管理個人化廣告。
            </li>
          </ul>
          <h2 className="text-xl font-bold text-slate-900">資料保存</h2>
          <p>
            網站內容為靜態頁面與公開資料彙整；伺服器／CDN 可能保留一般存取紀錄（IP、User-Agent）以維運安全，保存期間依託管服務商政策。
          </p>
          <h2 className="text-xl font-bold text-slate-900">聯絡</h2>
          <p>
            若對本政策有疑問，請至「聯絡我們」頁面來信。
          </p>
        </div>
      </main>
    </div>
  )
}
