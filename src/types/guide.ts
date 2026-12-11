export interface GuideFaq {
  question: string
  answer: string
}

/** 請假方案比較（旗艦攻略用） */
export interface GuideLeaveOption {
  title: string
  leaveDays: number
  restDays: number
  leaveDates: string
  restDates: string
  summary: string
  recommended?: boolean
}

/** 情境段落（返鄉／國內／休養等） */
export interface GuideScenario {
  title: string
  body: string[]
}

/** 連假時間軸（旗艦攻略用，一眼看出哪天放假／要請） */
export interface GuideTimelineDay {
  label: string
  weekday: string
  kind: 'work' | 'holiday' | 'leave' | 'weekend'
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
  /** 開頭一句話 hook（比 intro 更短、更搶眼） */
  hook?: string
  intro: string[]
  leaveDetail: string[]
  /** 可選：請假方案表 */
  leaveOptions?: GuideLeaveOption[]
  /** 可選：連假時間軸 */
  timeline?: GuideTimelineDay[]
  /** 可選：情境攻略 */
  scenarios?: GuideScenario[]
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
