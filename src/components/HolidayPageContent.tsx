'use client'

import { useMemo } from 'react'
import type { HolidaysData } from '@/src/types/holiday'
import { filterPublicYears } from '@/lib/years'
import { YearSwitcher } from './YearSwitcher'
import { SectionNav } from './SectionNav'
import { YearIntroSection } from './YearIntroSection'
import { YearCalendar } from './YearCalendar'
import { HolidayGrid } from './HolidayGrid'
import { SourceFooter } from './SourceFooter'
import { FloatingNav } from './FloatingNav'

interface HolidayPageContentProps {
  data: HolidaysData
  initialYear: string
}

export function HolidayPageContent({ data, initialYear }: HolidayPageContentProps) {
  const years = useMemo(
    () => filterPublicYears(Object.keys(data.years), data.year_meta),
    [data.years, data.year_meta]
  )

  const selectedYear = initialYear
  const holidays = data.years[selectedYear] ?? []
  const yearNum = parseInt(selectedYear, 10)

  return (
    <>
      <YearSwitcher years={years} selectedYear={selectedYear} />
      <SectionNav />
      <div className="space-y-10 w-full min-w-0">
        <YearIntroSection year={selectedYear} holidays={holidays} yearMeta={data.year_meta[selectedYear]} />
        <YearCalendar year={yearNum} holidays={holidays} />
        <HolidayGrid year={yearNum} holidays={holidays} monthlyTips={data.monthly_travel_tips} />
        <SourceFooter meta={data.meta} />
      </div>
      <FloatingNav />
    </>
  )
}
