import Link from 'next/link'
import type { GuidePageData } from '@/src/types/guide'
import { formatGuideDateRange, getGuidesDataSourceNote, getRelatedGuides } from '@/lib/getGuides'
import { DisclaimerNotice } from './DisclaimerNotice'

export function GuideArticle({ guide }: { guide: GuidePageData }) {
  const related = getRelatedGuides(guide.slug)

  return (
    <article className="max-w-3xl mx-auto px-4 py-8">
      <nav className="mb-6 text-sm flex flex-wrap gap-3 text-slate-600">
        <Link href="/guides/" className="text-rose-700 hover:underline">
          ← 連假攻略
        </Link>
        <Link href={`/${guide.year}/`} className="hover:underline">
          {guide.year} 行事曆
        </Link>
      </nav>

      <header className="mb-8">
        <p className="text-sm font-medium text-rose-700 mb-2">{guide.year} 年連假攻略</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 leading-snug">
          {guide.title}
        </h1>
        {!guide.isYearOverview && (
          <p className="mt-3 text-lg text-slate-700">
            放假期間{' '}
            <strong>
              {formatGuideDateRange(guide.dateStart, guide.dateEnd)}
            </strong>
            {guide.days ? `（${guide.days} 天）` : ''}
          </p>
        )}
        {guide.bestLeavePlan && (
          <p className="mt-3 rounded-lg bg-emerald-50 border border-emerald-100 px-4 py-3 text-emerald-900 font-medium">
            結論：{guide.bestLeavePlan}
          </p>
        )}
      </header>

      <section className="space-y-4 text-slate-700 leading-relaxed mb-10">
        {guide.intro.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 mb-3">請假怎麼排</h2>
        <div className="space-y-3 text-slate-700 leading-relaxed">
          {guide.leaveDetail.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      {guide.leaveOptions && guide.leaveOptions.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-3">請假方案比較</h2>
          <div className="space-y-3">
            {guide.leaveOptions.map((opt) => (
              <div
                key={opt.title}
                className={`rounded-lg border p-4 ${
                  opt.recommended
                    ? 'border-emerald-300 bg-emerald-50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-semibold text-slate-900">
                    {opt.title}
                    {opt.recommended ? (
                      <span className="ml-2 text-sm font-medium text-emerald-700">推薦</span>
                    ) : null}
                  </h3>
                  <p className="text-sm text-slate-600">
                    請 {opt.leaveDays} 天 → 休 {opt.restDays} 天
                  </p>
                </div>
                <p className="mt-2 text-sm text-slate-700">
                  請假日：{opt.leaveDates}
                  <span className="mx-2 text-slate-300">|</span>
                  實際連休：{opt.restDates}
                </p>
                <p className="mt-2 text-slate-700 leading-relaxed">{opt.summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {guide.scenarios && guide.scenarios.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-3">依情境怎麼選</h2>
          <div className="space-y-6">
            {guide.scenarios.map((s) => (
              <div key={s.title}>
                <h3 className="font-semibold text-slate-900 mb-2">{s.title}</h3>
                <div className="space-y-2 text-slate-700 leading-relaxed">
                  {s.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 mb-3">注意事項</h2>
        <ul className="list-disc pl-5 space-y-2 text-slate-700 leading-relaxed">
          {guide.notes.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </section>

      {guide.travelHints.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-3">出遊方向（簡短）</h2>
          <ul className="list-disc pl-5 space-y-2 text-slate-700 leading-relaxed">
            {guide.travelHints.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-slate-500">
            本站以請假決策為主；行程僅供發想，請自行確認交通與營業資訊。
          </p>
        </section>
      )}

      <section className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 mb-3">常見問題</h2>
        <dl className="space-y-4">
          {guide.faqs.map((f) => (
            <div key={f.question} className="rounded-lg border border-slate-200 bg-white p-4">
              <dt className="font-semibold text-slate-900">{f.question}</dt>
              <dd className="mt-2 text-slate-700 leading-relaxed">{f.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      {related.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-3">同年其他連假攻略</h2>
          <ul className="space-y-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/guides/${r.slug}/`} className="text-rose-700 hover:underline font-medium">
                  {r.holidayName || r.title}
                </Link>
                {r.dateStart && (
                  <span className="text-slate-500 text-sm ml-2">
                    {formatGuideDateRange(r.dateStart, r.dateEnd)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-sm text-slate-500 mb-6">日期資料來源：{getGuidesDataSourceNote()}</p>
      <DisclaimerNotice />
    </article>
  )
}
