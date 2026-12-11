import type { HolidaysData } from '@/src/types/holiday'
import { filterPublicYears } from '@/lib/years'

interface SchemaOrgJsonLdProps {
  data: HolidaysData
}

/**
 * Schema.org Dataset + Table 結構化資料，供 Google 等搜尋引擎抓取
 */
export function SchemaOrgJsonLd({ data }: SchemaOrgJsonLdProps) {
  const years = filterPublicYears(Object.keys(data.years), data.year_meta)
  const allRows: { name: string; dateStart: string; dateEnd: string; days: number }[] = []
  years.forEach((y) => {
    const list = data.years[y] ?? []
    list.forEach((h) => {
      allRows.push({
        name: `${h.name} (${y})`,
        dateStart: h.dateStart,
        dateEnd: h.dateEnd,
        days: h.days,
      })
    })
  })

  // Google Dataset 結構化資料：description 須約 50–5000 字元；license 建議填寫
  const datasetDescription =
    `本資料集彙整台灣國定假日、政府行政機關辦公日曆表之放假起迄日期、連假天數、補班補假說明與請假攻略建議。` +
    `放假日期來源為政府資料開放平臺 data.gov.tw 資料集 14718（人事總處辦公日曆表）；本站僅公開已有官方開放資料之今年與明年。` +
    `實際放假仍以行政院人事行政總處公告為準；請假攻略僅供參考。${data.meta.updateNote ?? ''}`

  const dataset = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: '台灣國定假日與連假請假攻略（多年度）',
    description: datasetDescription,
    url: 'https://holiday.twtool.tw',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    dateModified: data.meta.lastUpdated,
    creator: {
      '@type': 'Organization',
      name: 'TWTool',
      url: 'https://twtool.tw',
    },
    publisher: {
      '@type': 'Organization',
      name: 'TWTool',
      url: 'https://twtool.tw',
    },
    isBasedOn: {
      '@type': 'CreativeWork',
      name: data.meta.source,
      url: 'https://www.dgpa.gov.tw/',
    },
    distribution: {
      '@type': 'DataDownload',
      encodingFormat: 'application/json',
      contentUrl: 'https://holiday.twtool.tw/data/holidays.json',
    },
  }

  const table = {
    '@context': 'https://schema.org',
    '@type': 'Table',
    name: '台灣國定假日一覽表',
    about: '台灣政府行政機關辦公日曆表之國定假日與連假',
    columns: [
      { '@type': 'Column', name: '節日名稱' },
      { '@type': 'Column', name: '開始日期' },
      { '@type': 'Column', name: '結束日期' },
      { '@type': 'Column', name: '天數' },
    ],
    rows: allRows.map((r) => ({
      '@type': 'Row',
      row: [r.name, r.dateStart, r.dateEnd, String(r.days)],
    })),
  }

  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: '2026年有哪些連假？',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '2026年主要連假包含：春節連假（9天）、228和平紀念日（3天）、清明連假（4天）、勞動節（3天，全國放假）、端午節（3天）、中秋節與教師節（4天）、國慶日（3天）、台灣光復節（3天）、行憲紀念日（3天）。依《紀念日及節日實施條例》修正案，5/1勞動節、9/28教師節、10/25光復節等為國定假日。',
        },
      },
      {
        '@type': 'Question',
        name: '2026年春節放幾天？',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '2026年農曆春節連假從 2 月 14 日至 2 月 22 日，共計連休 9 天。',
        },
      },
      {
        '@type': 'Question',
        name: '人事行政總處的補班規定是什麼？',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '自《紀念日及節日實施條例》與相關處理要點修正後，政府行政機關已取消「彈性放假再補班」做法；放假日逢例假日則於前後上班日補假。2025 年春節仍有 2/8 補班一日；2026、2027 年辦公日曆表均無補班。實際以人事行政總處當年公告為準。',
        },
      },
      {
        '@type': 'Question',
        name: '教師節、光復節什麼時候開始放假？',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '2025年5月立法院三讀通過《紀念日及節日實施條例》修正案（俗稱「4+1」）：9月28日教師節、10月25日台灣光復節、12月25日行憲紀念日為國定假日；5月1日勞動節改為全國一致放假。教師節若逢週日補假至隔週一，逢週六則前一日（週五）補假。實際放假日以總統公布施行與人事行政總處辦公日曆表為準。',
        },
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dataset) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(table) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }}
      />
    </>
  )
}
