import type { Project } from "@/lib/types"

/** DB 행. 칸 이름만 snake_case이고 값은 Project와 같습니다. */
export type ProjectRow = Record<string, unknown>

/** techStack → tech_stack */
export function toRow(project: Partial<Project>): ProjectRow {
  return Object.fromEntries(
    Object.entries(project).map(([key, value]) => [
      key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`),
      value,
    ])
  )
}

/** tech_stack → techStack */
export function fromRow(row: ProjectRow): Project {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()),
      value,
    ])
  ) as Project
}
