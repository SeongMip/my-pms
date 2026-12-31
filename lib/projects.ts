import "server-only"

import { fromRow } from "@/lib/project-row"
import { getSupabase } from "@/lib/supabase"
import type { Project } from "@/lib/types"

/** 개인 Notion 페이지는 방문자가 열 수 없어 공개 화면에서 뺍니다. */
const PRIVATE_LINK = /(^|\.)notion\.(so|site|com)$/

function isPublicLink(url: string) {
  try {
    return !PRIVATE_LINK.test(new URL(url).hostname)
  } catch {
    return false
  }
}

/**
 * 공개 사이트라 내 PC 폴더 경로와 개인 Notion 링크는 화면 데이터에 싣지 않습니다.
 * DB에는 그대로 남아 있습니다.
 */
function toPublic(row: Record<string, unknown>): Project {
  const p = fromRow(row)
  return { ...p, paths: [], links: p.links.filter((l) => isPublicLink(l.url)) }
}

export async function getProjects(): Promise<Project[]> {
  const { data, error } = await getSupabase()
    .from("projects")
    .select("*")
    .order("last_activity_at", { ascending: false })
    .order("id")
  if (error) throw new Error(`프로젝트를 불러오지 못했습니다: ${error.message}`)
  return data.map(toPublic)
}

export async function getProject(id: string): Promise<Project | undefined> {
  const { data, error } = await getSupabase()
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle()
  if (error) throw new Error(`프로젝트를 불러오지 못했습니다: ${error.message}`)
  return data ? toPublic(data) : undefined
}
