import Link from 'next/link'

/** 全站共用免責聲明（政府資料為準） */
export function DisclaimerNotice({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <p className="text-sm text-slate-500 leading-relaxed">
        本站放假日期整理自政府開放資料，僅供參考；實際放假、補班與連假安排，
        請以{' '}
        <a
          href="https://www.dgpa.gov.tw/informationlist?uid=30"
          className="text-rose-700 underline underline-offset-2"
          target="_blank"
          rel="noopener noreferrer"
        >
          行政院人事行政總處
        </a>{' '}
        最新公告為準。請假攻略與旅遊建議非官方意見。詳見{' '}
        <Link href="/about/" className="text-rose-700 underline underline-offset-2">
          關於本站
        </Link>
        。
      </p>
    )
  }

  return (
    <aside
      className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-950 leading-relaxed"
      role="note"
      aria-label="免責聲明"
    >
      <p className="font-semibold text-amber-900 mb-1">免責聲明</p>
      <p>
        本站國定假日／連假日期係整理自{' '}
        <a
          href="https://data.gov.tw/dataset/14718"
          className="underline underline-offset-2 font-medium"
          target="_blank"
          rel="noopener noreferrer"
        >
          政府資料開放平臺（data.gov.tw 資料集 14718）
        </a>
        所提供之「中華民國政府行政機關辦公日曆表」，前台僅呈現已有官方開放資料之
        <strong>今年與明年</strong>。資料可能因政策修正而變更；
        <strong>實際放假日、補假與補班請一律以人事行政總處正式公告為準</strong>
        。本站之請假攻略、天數建議與旅遊推薦僅供個人規劃參考，不構成任何法律、人事或旅遊保證。
      </p>
    </aside>
  )
}
