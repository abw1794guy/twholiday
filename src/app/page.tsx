import { HomeDecision } from '@/src/components/HomeDecision'
import { SchemaOrgJsonLd } from '@/src/components/SchemaOrgJsonLd'
import { getHolidaysData } from '@/lib/getHolidays'

export function generateMetadata() {
  return {
    title: '台灣連假請假攻略｜下一個連假請幾天最划算',
    description:
      '依政府開放資料整理今年與明年國定假日：下一個連假怎麼請、請 X 休 Y、長假排行與完整攻略。實際放假以人事總處公告為準。',
    alternates: { canonical: 'https://holiday.twtool.tw' },
    openGraph: {
      title: '台灣連假請假攻略｜下一個連假請幾天最划算',
      description:
        '下一個連假怎麼請最划算？長假排行與請假攻略，日期依 Open Data。',
      url: 'https://holiday.twtool.tw',
    },
  }
}

export default function HomePage() {
  const data = getHolidaysData()

  return (
    <>
      <SchemaOrgJsonLd data={data} />
      <div className="min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden">
        <HomeDecision />
      </div>
    </>
  )
}
