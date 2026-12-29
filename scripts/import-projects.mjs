// data/projects.json의 기록을 Supabase로 한 번 옮깁니다: npm run import:projects
// 테이블에 이미 기록이 있으면 덮어쓰지 않고 멈춥니다. 원본 JSON은 바꾸지 않습니다.
import { promises as fs } from "node:fs"
import path from "node:path"
import { isDeepStrictEqual } from "node:util"

import { createClient } from "@supabase/supabase-js"

import { fromRow, toRow } from "../lib/project-row.ts"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY
if (!url || !key) {
  console.error(
    ".env.local에 NEXT_PUBLIC_SUPABASE_URL과 SUPABASE_SECRET_KEY가 필요합니다."
  )
  process.exit(1)
}

const file = path.resolve(import.meta.dirname, "../data/projects.json")
const projects = JSON.parse(await fs.readFile(file, "utf8"))
const supabase = createClient(url, key, { auth: { persistSession: false } })

async function readAll() {
  const { data, error } = await supabase.from("projects").select("*")
  if (error) throw new Error(`읽기 실패: ${error.message}`)
  return data.map(fromRow)
}

if ((await readAll()).length > 0) {
  throw new Error("테이블에 이미 기록이 있어 옮기지 않았습니다.")
}

const { error } = await supabase.from("projects").insert(projects.map(toRow))
if (error) throw new Error(`저장 실패: ${error.message}`)

const saved = new Map((await readAll()).map((p) => [p.id, p]))
const different = projects.filter((p) => !isDeepStrictEqual(saved.get(p.id), p))
if (saved.size !== projects.length || different.length > 0) {
  throw new Error(
    `옮긴 내용이 원본과 다릅니다: ${different.map((p) => p.id).join(", ")}`
  )
}
console.log(`${projects.length}개를 옮겼고, 원본과 모두 같습니다.`)
