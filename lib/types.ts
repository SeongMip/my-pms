export const STATUSES = [
  "진행중",
  "검증중",
  "보류",
  "중단",
  "완료",
  "확장중",
] as const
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
export const STATUS_GROUPS = [
  "완료",
  "검증중",
  "진행중",
  "보류",
  "중단",
] as const

/** 포트폴리오용 보여 주는 순서: 완료(확장중 포함) → 검증중 → 진행중 → 보류 → 중단 */
const STATUS_RANK: Record<Status, number> = {
  완료: 0,
  확장중: 0,
  검증중: 1,
  진행중: 2,
  보류: 3,
  중단: 4,
}

/** 상태 순서로 정렬합니다. 같은 상태끼리는 원래 순서를 지킵니다. */
export function sortByStatus<T extends { status: Status }>(list: T[]) {
  return [...list].sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status])
}

/** 필터 버튼 순서 */
export const STATUS_FILTER_ORDER: Status[] = [
  "완료",
  "확장중",
  "검증중",
  "진행중",
  "보류",
  "중단",
]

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

/** 서비스 구성. 해당 없으면 "없음", 문서·기획처럼 소프트웨어가 아니면 "해당 없음" */
export type Architecture = {
  frontend: string
  backend: string
  db: string
  mobile: string
}

export const ARCHITECTURE_FIELDS = [
  { key: "frontend", label: "프론트엔드" },
  { key: "backend", label: "백엔드" },
  { key: "db", label: "DB" },
  { key: "mobile", label: "모바일" },
] as const satisfies readonly { key: keyof Architecture; label: string }[]

export type Project = {
  id: string
  name: string
  category: string
  /** 서비스 개요 1~3문장 */
  overview: string
  /** 주요 고객 */
  customers: string[]
  /** 주요 기능 */
  features: string[]
  architecture: Architecture
  /** 아키텍처 보충 한 문장 (보드·센서, 계획 단계 등) */
  architectureNote: string
  /** 아키텍처 구성도 이미지 경로. 없으면 "" (글자 네 칸으로 보여 줌) */
  architectureImage: string
  /** 진행 메모: 개발 배경과 진행 방식 */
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

/** 배포된 서비스로 가는 링크인지 (상세 화면 위쪽 버튼, 카드의 '배포됨' 표시에 씀) */
export function isLiveLink(link: ProjectLink) {
  return (
    /바로가기/.test(link.label) ||
    /\.(vercel\.app|netlify\.app|pages\.dev|github\.io)/.test(link.url)
  )
}

export function liveLink(p: Pick<Project, "links">) {
  return p.links.find(isLiveLink)
}
