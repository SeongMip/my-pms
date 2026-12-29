export const STATUSES = ["진행중", "검증중", "보류", "중단", "완료", "확장중"] as const
export type Status = (typeof STATUSES)[number]

/** 화면에 보이는 이름. '확장중'은 완료의 한 형태라 "완료 · 확장중"으로 보입니다. */
export const STATUS_LABEL: Record<Status, string> = {
  진행중: "진행중",
  검증중: "검증중",
  보류: "보류",
  중단: "중단",
  완료: "완료",
  확장중: "완료 · 확장중",
}

/** 상단 개수 카드에 쓰는 묶음. 확장중은 완료 카드에 함께 셉니다. */
export const STATUS_GROUPS = ["진행중", "검증중", "보류", "중단", "완료"] as const

/** 기본 기능을 끝낸 상태 (완료, 완료 · 확장중) */
export function isDone(s: Status) {
  return s === "완료" || s === "확장중"
}

/** 필터 값으로 고른 상태에 맞는지. "완료"를 고르면 확장중도 함께 보입니다. */
export function matchesStatus(filter: string, s: Status) {
  return filter === s || (filter === "완료" && s === "확장중")
}

export type Milestone = { date: string; title: string }
export type ProjectLink = { label: string; url: string }
export type ProjectImage = {
  src: string
  caption: string
  width: number
  height: number
}

export type Project = {
  id: string
  name: string
  category: string
  summary: string
  goal: string
  techStack: string[]
  paths: string[]
  links: ProjectLink[]
  startedAt: string
  lastActivityAt: string
  status: Status
  statusReason: string
  progress: number
  milestones: Milestone[]
  stoppedAt: string
  /** 중단·보류한 이유 */
  stopReason: string
  images: ProjectImage[]
  notes: string
  commits: number | null
  sessions: number
  updatedAt: string
}

/** 프로젝트 기록을 시작한 기준일. 타임라인 왼쪽 끝으로 씁니다. */
export const TRACKING_START = "2026-11-01"
