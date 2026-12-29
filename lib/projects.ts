import "server-only"

import { fromRow, toRow } from "@/lib/project-row"
import { getSupabase } from "@/lib/supabase"
import type { Project } from "@/lib/types"

export async function getProjects(): Promise<Project[]> {
  const { data, error } = await getSupabase()
    .from("projects")
    .select("*")
    .order("last_activity_at", { ascending: false })
    .order("id")
  if (error) throw new Error(`프로젝트를 불러오지 못했습니다: ${error.message}`)
  return data.map(fromRow)
}

export async function getProject(id: string): Promise<Project | undefined> {
  const { data, error } = await getSupabase()
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle()
  if (error) throw new Error(`프로젝트를 불러오지 못했습니다: ${error.message}`)
  return data ? fromRow(data) : undefined
}

export async function insertProject(project: Project): Promise<void> {
  const { error } = await getSupabase().from("projects").insert(toRow(project))
  if (error) throw new Error(`프로젝트를 저장하지 못했습니다: ${error.message}`)
}

/** 바뀐 칸만 고칩니다. 해당 프로젝트가 없으면 false를 돌려줍니다. */
export async function patchProject(
  id: string,
  changes: Partial<Project>
): Promise<boolean> {
  const { data, error } = await getSupabase()
    .from("projects")
    .update(toRow(changes))
    .eq("id", id)
    .select("id")
  if (error) throw new Error(`프로젝트를 저장하지 못했습니다: ${error.message}`)
  return data.length > 0
}
