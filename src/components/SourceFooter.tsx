import type { HolidaysMeta } from '@/src/types/holiday'
import { DisclaimerNotice } from './DisclaimerNotice'

interface SourceFooterProps {
  meta: HolidaysMeta
}

export function SourceFooter({ meta }: SourceFooterProps) {
  return (
    <section
      id="source"
      className="scroll-mt-6 mt-12 pt-8 border-t border-slate-200 space-y-6"
    >
      <div>
        <h2 className="text-lg font-bold text-slate-800 mb-2">資料來源與更新</h2>
        <ul className="text-base text-slate-600 space-y-1">
          <li>
            <strong>來源：</strong>
            {meta.source || '行政院人事行政總處辦公日曆表（data.gov.tw 14718）'}
          </li>
          <li>
            <strong>開放資料：</strong>
            <a
              href="https://data.gov.tw/dataset/14718"
              className="text-rose-700 underline underline-offset-2 ml-1"
              target="_blank"
              rel="noopener noreferrer"
            >
              data.gov.tw 資料集 14718
            </a>
          </li>
          <li>
            <strong>最後更新：</strong>
            {meta.lastUpdated}
          </li>
          {meta.updateNote && (
            <li className="text-slate-500 mt-2">{meta.updateNote}</li>
          )}
        </ul>
      </div>
      <DisclaimerNotice />
    </section>
  )
}
