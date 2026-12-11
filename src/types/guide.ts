export interface GuideFaq {
  question: string
  answer: string
}

/** 攻略文編輯層（日期仍以 holidays.json／Open Data 為準） */
export interface GuideEditorial {
  slug: string
  /** 對應 holidays.json 的 id；全年總覽可為空 */
  holidayId?: string
  year: string
  title: string
  description: string
  /** 是否為全年請假總覽 */
  isYearOverview?: boolean
  intro: string[]
  leaveDetail: string[]
  notes: string[]
  faqs: GuideFaq[]
  /** 出遊方向短句（以台灣為主，出國僅配菜） */
  travelHints: string[]
}

export interface GuidePageData extends GuideEditorial {
  holidayName?: string
  dateStart?: string
  dateEnd?: string
  days?: number
  bestLeavePlan?: string
  makeUpWorkNote?: string
}
