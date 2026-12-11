import Link from 'next/link'
import type { GuidePageData, GuideTimelineDay } from '@/src/types/guide'
import { formatGuideDateRange, getGuidesDataSourceNote, getRelatedGuides } from '@/lib/getGuides'
import { DisclaimerNotice } from './DisclaimerNotice'

const timelineStyles: Record<
  GuideTimelineDay['kind'],
  { cell: string; caption: string; mark: string }
> = {
  holiday: {
    cell: 'bg-rose-500 text-white shadow-sm',
    caption: '放假',
    mark: '放',
  },
  leave: {
    cell: 'bg-amber-400 text-amber-950 shadow-sm ring-2 ring-amber-200',
    caption: '請特休',
    mark: '請',
  },
  weekend: {
    cell: 'bg-sky-100 text-sky-900',
    caption: '週末',
    mark: '休',
  },
  work: {
    cell: 'bg-slate-100 text-slate-500',
    caption: '上班',
    mark: '班',
  },
}

export function GuideArticle({ guide }: { guide: GuidePageData }) {
  const related = getRelatedGuides(guide.slug)
  const recommended = guide.leaveOptions?.find((o) => o.recommended)

  return (
    <article className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <nav className="mb-6 text-sm flex flex-wrap gap-3 text-slate-600">
        <Link href="/guides/" className="text-rose-700 hover:underline">
          ← 連假攻略
        </Link>
        <Link href={`/${guide.year}/`} className="hover:underline">
          {guide.year} 行事曆
        </Link>
      </nav>

      <header className="mb-10 rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 via-amber-50 to-white p-6 sm:p-8">
        <p className="text-sm font-semibold text-rose-700 mb-2">{guide.year} 年連假攻略</p>
        <h1 className="text-3xl sm:text-[2rem] font-bold tracking-tight text-slate-900 leading-snug">
          {guide.title}
        </h1>
        {guide.hook && (
          <p className="mt-4 text-lg sm:text-xl text-slate-800 leading-relaxed font-medium">
            {guide.hook}
          </p>
        )}
        {!guide.isYearOverview && (
          <p className="mt-4 text-slate-700">
            官方放假{' '}
            <strong className="text-slate-900">
              {formatGuideDateRange(guide.dateStart, guide.dateEnd)}
            </strong>
            {guide.days ? ` · ${guide.days} 天` : ''}
          </p>
        )}
        {guide.bestLeavePlan && (
          <div className="mt-5 rounded-xl bg-white/80 border border-emerald-200 px-4 py-3.5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 mb-1">
              先講結論
            </p>
            <p className="text-emerald-950 font-semibold text-lg leading-snug">
              {guide.bestLeavePlan}
            </p>
          </div>
        )}
      </header>

      {guide.timeline && guide.timeline.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-1">連假怎麼長出來的</h2>
          <p className="text-sm text-slate-500 mb-4">左右滑一下，紅＝官方放假、黃＝建議特休、藍＝週末。</p>
          <div className="overflow-x-auto pb-2 -mx-1 px-1">
            <ol className="flex gap-2 min-w-max">
              {guide.timeline.map((d) => {
                const style = timelineStyles[d.kind]
                return (
                  <li key={`${d.label}-${d.kind}`} className="w-14 flex-shrink-0 text-center">
                    <div
                      className={`rounded-xl px-1 py-3 transition-transform duration-200 hover:-translate-y-0.5 ${style.cell}`}
                    >
                      <p className="text-[10px] opacity-80">{d.weekday}</p>
                      <p className="font-bold text-sm leading-tight">{d.label}</p>
                      <p className="mt-1 text-[11px] font-semibold">{style.mark}</p>
                    </div>
                    <p className="mt-1.5 text-[10px] text-slate-500">{style.caption}</p>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>
      )}

      <section className="space-y-4 text-slate-700 leading-relaxed mb-10 text-[1.05rem]">
        {guide.intro.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 mb-3">請假怎麼排才不虧</h2>
        <div className="space-y-4 text-slate-700 leading-relaxed">
          {guide.leaveDetail.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      {guide.leaveOptions && guide.leaveOptions.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-1">挑一個適合你的</h2>
          <p className="text-sm text-slate-500 mb-4">
            {recommended
              ? `大多數人直接選「${recommended.title}」就對了；其餘看你年假多不多。`
              : '依你手上的特休天數挑，不用全部看完。'}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {guide.leaveOptions.map((opt) => (
              <div
                key={opt.title}
                className={`rounded-2xl border p-4 transition-shadow duration-200 hover:shadow-md ${
                  opt.recommended
                    ? 'border-emerald-300 bg-gradient-to-br from-emerald-50 to-white sm:col-span-2'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      {opt.title}
                      {opt.recommended ? (
                        <span className="ml-2 align-middle text-xs font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                          最划算
                        </span>
                      ) : null}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      請假 {opt.leaveDates}
                      <span className="mx-1.5 text-slate-300">·</span>
                      連休 {opt.restDates}
                    </p>
                  </div>
                  <p className="text-right">
                    <span className="block text-2xl font-bold text-slate-900 leading-none">
                      {opt.leaveDays}
                      <span className="text-base font-semibold text-slate-400"> → </span>
                      {opt.restDays}
                    </span>
                    <span className="text-xs text-slate-500">請天／休天</span>
                  </p>
                </div>
                <p className="mt-3 text-slate-700 leading-relaxed">{opt.summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {guide.scenarios && guide.scenarios.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-1">你是哪一種過年？</h2>
          <p className="text-sm text-slate-500 mb-4">對號入座就好，不用每段都讀。</p>
          <div className="space-y-4">
            {guide.scenarios.map((s) => (
              <div
                key={s.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 border-l-4 border-l-rose-400"
              >
                <h3 className="font-bold text-slate-900 mb-2">{s.title}</h3>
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
        <h2 className="text-xl font-bold text-slate-900 mb-3">先講清楚的幾件事</h2>
        <ul className="space-y-2.5">
          {guide.notes.map((p, i) => (
            <li
              key={i}
              className="flex gap-3 text-slate-700 leading-relaxed rounded-xl bg-slate-100/80 px-4 py-3"
            >
              <span className="text-rose-500 font-bold flex-shrink-0">{i + 1}</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </section>

      {guide.travelHints.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-3">行程方向（夠用就好）</h2>
          <ul className="space-y-2">
            {guide.travelHints.map((p, i) => (
              <li
                key={i}
                className="rounded-xl border border-amber-100 bg-amber-50/60 px-4 py-3 text-slate-700 leading-relaxed"
              >
                {p}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-slate-500">
            本站主打請假決策；行程只當發想，交通與營業請自行再確認。
          </p>
        </section>
      )}

      <section className="mb-10">
        <h2 className="text-xl font-bold text-slate-900 mb-3">大家常問</h2>
        <dl className="space-y-3">
          {guide.faqs.map((f) => (
            <div
              key={f.question}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 hover:border-rose-200 transition-colors"
            >
              <dt className="font-bold text-slate-900">{f.question}</dt>
              <dd className="mt-2 text-slate-700 leading-relaxed">{f.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      {related.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-3">同年還可以看</h2>
          <ul className="grid sm:grid-cols-2 gap-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/guides/${r.slug}/`}
                  className="block rounded-xl border border-slate-200 bg-white px-4 py-3 hover:border-rose-300 transition"
                >
                  <span className="font-semibold text-rose-700">
                    {r.holidayName || r.title}
                  </span>
                  {r.dateStart && (
                    <span className="block text-slate-500 text-sm mt-0.5">
                      {formatGuideDateRange(r.dateStart, r.dateEnd)}
                    </span>
                  )}
                </Link>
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
