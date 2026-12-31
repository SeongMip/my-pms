/** 이 컴퓨터의 현지 날짜(YYYY-MM-DD). toISOString은 UTC라 한국 오전 9시 전엔 하루 밀립니다. */
export function todayLocal() {
  return new Date().toLocaleDateString("sv-SE")
}

export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / (1000 * 60 * 60 * 24))
}

export function relativeDay(date: string, today: string) {
  const d = daysBetween(date, today)
  if (d <= 0) return "오늘"
  if (d === 1) return "어제"
  return `${d}일 전`
}

/** 2026-12-02 → 2026.12.02 */
export function dotDate(date: string) {
  return date.replaceAll("-", ".")
}

/**
 * 개발 기간 글자. 같은 해면 끝 날짜에서 연도를 뺍니다.
 * 예: "2026.12.02 ~ 12.21", 하루면 "2026.12.08"
 */
export function formatPeriod(start: string, end: string) {
  if (start === end) return dotDate(start)
  const sameYear = start.slice(0, 4) === end.slice(0, 4)
  return `${dotDate(start)} ~ ${sameYear ? dotDate(end.slice(5)) : dotDate(end)}`
}
