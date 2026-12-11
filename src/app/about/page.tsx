import type { Metadata } from 'next'
import Link from 'next/link'
import { DisclaimerNotice } from '@/src/components/DisclaimerNotice'

export const metadata: Metadata = {
  title: '關於本站',
  description: '台灣國定假日與連假請假攻略：資料來源、更新頻率與免責聲明。',
  alternates: { canonical: 'https://holiday.twtool.tw/about' },
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-6">關於本站</h1>
        <div className="space-y-5 text-slate-700 leading-relaxed">
          <p>
            本站面向<strong>台灣使用者</strong>，整理國定假日、連假日期與請假攻略（請 X 天休 Y 天），協助快速規劃放假。
            前台僅提供<strong>今年與明年</strong>、且已有政府開放資料支援的年度，避免預估日期錯誤。
          </p>
          <h2 className="text-xl font-bold text-slate-900 pt-2">資料來源</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              國定假日／辦公日曆：行政院人事行政總處「中華民國政府行政機關辦公日曆表」，經{' '}
              <a
                href="https://data.gov.tw/dataset/14718"
                className="text-rose-700 underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                data.gov.tw 資料集 14718
              </a>{' '}
              取得（規劃以 Open Data 定期核對）。
            </li>
            <li>
              請假攻略與旅遊建議為本站編輯整理，<strong>非</strong>政府公告內容。
            </li>
          </ul>
          <DisclaimerNotice />
          <p>
            <Link href="/contact/" className="text-rose-700 underline">
              聯絡我們
            </Link>
            {' · '}
            <Link href="/privacy/" className="text-rose-700 underline">
              隱私權政策
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
