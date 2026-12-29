"use server"

import { revalidatePath } from "next/cache"

import { getProjects, insertProject, patchProject } from "@/lib/projects"
import { STATUSES, isDone, type Project, type Status } from "@/lib/types"

export type ProjectInput = {
  name: string
  category: string
  summary: string
  goal: string
  status: Status
  progress: number
  stoppedAt: string
  stopReason: string
  notes: string
  techStack: string
  startedAt: string
  lastActivityAt: string
}

export type ActionResult = { ok: true; id: string } | { ok: false; error: string }

function today() {
  return new Date().toISOString().slice(0, 10)
}

function validate(input: ProjectInput): string | null {
  if (!input.name.trim()) return "프로젝트 이름을 입력해 주세요."
  if (!STATUSES.includes(input.status)) return "상태 값이 올바르지 않습니다."
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.startedAt)) return "시작일 형식이 올바르지 않습니다."
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.lastActivityAt)) return "최근 작업일 형식이 올바르지 않습니다."
  if (input.lastActivityAt < input.startedAt) return "최근 작업일이 시작일보다 빠를 수 없습니다."
  return null
}

function applyInput(input: ProjectInput) {
  return {
    name: input.name.trim(),
    category: input.category.trim() || "기타",
    summary: input.summary.trim(),
    goal: input.goal.trim(),
    status: input.status,
    // 완료한 프로젝트는 항상 100%로 맞춥니다.
    progress:
      isDone(input.status)
        ? 100
        : Math.max(0, Math.min(100, Math.round(input.progress || 0))),
    stoppedAt: input.stoppedAt.trim(),
    stopReason: input.stopReason.trim(),
    notes: input.notes.trim(),
    techStack: input.techStack
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    startedAt: input.startedAt,
    lastActivityAt: input.lastActivityAt,
    updatedAt: today(),
  }
}

function slugify(name: string, taken: Set<string>) {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9가-힣]+/g, "-")
      .replace(/^-+|-+$/g, "") || "project"
  let id = base
  for (let i = 2; taken.has(id); i++) id = `${base}-${i}`
  return id
}

/** 자세한 원인은 서버 로그에만 남기고, 화면에는 짧게 알립니다. */
function saveFailed(e: unknown): ActionResult {
  console.error(e)
  return { ok: false, error: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." }
}

export async function updateProject(
  id: string,
  input: ProjectInput
): Promise<ActionResult> {
  const error = validate(input)
  if (error) return { ok: false, error }
  try {
    const found = await patchProject(id, applyInput(input))
    if (!found) return { ok: false, error: "프로젝트를 찾을 수 없습니다." }
  } catch (e) {
    return saveFailed(e)
  }
  revalidatePath("/")
  revalidatePath(`/projects/${id}`)
  return { ok: true, id }
}

export async function createProject(input: ProjectInput): Promise<ActionResult> {
  const error = validate(input)
  if (error) return { ok: false, error }
  try {
    const projects = await getProjects()
    const id = slugify(input.name, new Set(projects.map((p) => p.id)))
    const project: Project = {
      id,
      paths: [],
      links: [],
      statusReason: "직접 추가함",
      milestones: [],
      images: [],
      commits: null,
      sessions: 0,
      ...applyInput(input),
    }
    await insertProject(project)
    revalidatePath("/")
    return { ok: true, id }
  } catch (e) {
    return saveFailed(e)
  }
}
