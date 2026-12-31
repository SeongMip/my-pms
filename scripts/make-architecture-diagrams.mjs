// 프로젝트마다 아키텍처 구성도(SVG)를 만들어 Storage에 올리고 DB에 경로를 적습니다.
//   npm run diagrams            모두 만들기
//   npm run diagrams -- --dry   파일만 만들고 올리거나 저장하지 않기
// 구성도: 사용자 → 화면(프론트엔드·모바일) → 서버(백엔드) → 데이터(DB)
// "(계획)·(예정)"이 붙은 칸은 점선 상자로 그립니다. 네 칸이 모두 비었거나 "해당 없음"이면 만들지 않습니다.
import { promises as fs } from "node:fs"
import path from "node:path"

import { createClient } from "@supabase/supabase-js"

const BUCKET = "project-images"
const dry = process.argv.includes("--dry")
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY
if (!url || !key) {
  console.error(".env.local에 NEXT_PUBLIC_SUPABASE_URL과 SUPABASE_SECRET_KEY가 필요합니다.")
  process.exit(1)
}
const supabase = createClient(url, key, { auth: { persistSession: false } })
const outRoot = path.resolve(import.meta.dirname, "../public/projects")

// ---------- 글자 폭 어림과 줄바꿈 ----------
const FONT = "Pretendard, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif"

function charWidth(ch, size) {
  if (/[\u3131-\uD79D\u4E00-\u9FFF]/.test(ch)) return size * 0.96
  if (ch === " ") return size * 0.3
  if (/[A-Z0-9]/.test(ch)) return size * 0.62
  if (/[·()\-+.,/:]/.test(ch)) return size * 0.38
  return size * 0.54
}
const textWidth = (s, size) => [...s].reduce((w, c) => w + charWidth(c, size), 0)

function wrap(text, size, maxWidth, maxLines = 3) {
  const lines = []
  let line = ""
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word
    if (textWidth(next, size) <= maxWidth) {
      line = next
      continue
    }
    if (line) lines.push(line)
    line = ""
    // 한 단어가 너무 길면 글자 단위로 자릅니다.
    let piece = ""
    for (const ch of word) {
      if (textWidth(piece + ch, size) > maxWidth) {
        lines.push(piece)
        piece = ""
      }
      piece += ch
    }
    line = piece
  }
  if (line) lines.push(line)
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines)
    kept[maxLines - 1] = kept[maxLines - 1].replace(/.?$/, "…")
    return kept
  }
  return lines
}

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

// ---------- 구성도 ----------
const ROLE = {
  user: { label: "사용자", stroke: "#64748b", fill: "#f8fafc", text: "#475569" },
  frontend: { label: "프론트엔드", stroke: "#3b82f6", fill: "#eff6ff", text: "#1d4ed8" },
  mobile: { label: "모바일", stroke: "#8b5cf6", fill: "#f5f3ff", text: "#6d28d9" },
  backend: { label: "백엔드", stroke: "#10b981", fill: "#ecfdf5", text: "#047857" },
  db: { label: "DB · 저장소", stroke: "#f59e0b", fill: "#fffbeb", text: "#b45309" },
}
const COLUMN_TITLE = ["사용자", "화면", "서버", "데이터"]

const isEmpty = (v) => {
  const t = (v ?? "").trim()
  return t === "" || t === "없음" || t === "해당 없음"
}
const PLANNED = /\s*\((계획|예정)\)\s*$/

function node(role, value) {
  // "(계획)", "(계획, 현재 …)", "(…, 예정)" 모두 계획으로 봅니다.
  const planned = /[(,]\s*(계획|예정)|(계획|예정)\s*\)/.test(value)
  return { role, value: value.replace(PLANNED, "").trim(), planned }
}

export function buildSvg(p) {
  const a = p.architecture ?? {}
  const columns = [
    p.customers.slice(0, 3).map((c) => node("user", c)),
    [!isEmpty(a.frontend) && node("frontend", a.frontend), !isEmpty(a.mobile) && node("mobile", a.mobile)].filter(Boolean),
    [!isEmpty(a.backend) && node("backend", a.backend)].filter(Boolean),
    [!isEmpty(a.db) && node("db", a.db)].filter(Boolean),
  ]
    .map((nodes, i) => ({ title: COLUMN_TITLE[i], nodes }))
    .filter((c) => c.nodes.length > 0)

  const W = 920
  const PAD = 28
  const GAP = 40
  const colW = (W - PAD * 2 - GAP * (columns.length - 1)) / columns.length
  const boxInner = colW - 28
  const VALUE_SIZE = 17
  const LINE_H = 23
  const top = 104

  // 상자 크기
  for (const col of columns) {
    for (const n of col.nodes) {
      const size = n.role === "user" ? 16 : VALUE_SIZE
      n.size = size
      n.lines = wrap(n.value, size, boxInner, 3)
      n.h = 48 + n.lines.length * LINE_H + (n.role === "user" ? -18 : 0)
    }
  }
  const BOX_GAP = 14
  const colHeight = (col) => col.nodes.reduce((h, n) => h + n.h, 0) + BOX_GAP * (col.nodes.length - 1)
  const bodyH = Math.max(...columns.map(colHeight))

  // 위치
  columns.forEach((col, i) => {
    const x = PAD + i * (colW + GAP)
    let y = top + 28 + (bodyH - colHeight(col)) / 2
    for (const n of col.nodes) {
      Object.assign(n, { x, y, w: colW })
      y += n.h + BOX_GAP
    }
  })

  const noteLines = p.architectureNote ? wrap(p.architectureNote, 15, W - PAD * 2, 3) : []
  const H = top + 28 + bodyH + 32 + (noteLines.length ? noteLines.length * 22 + 12 : 0) + 8
  const anyPlanned = columns.some((c) => c.nodes.some((n) => n.planned))

  const out = []
  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FONT}">`,
    `<title>${esc(p.name)} 아키텍처</title>`,
    `<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#94a3b8"/></marker></defs>`,
    `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="20" fill="#ffffff" stroke="#e2e8f0"/>`,
    `<text x="${PAD}" y="48" font-size="24" font-weight="700" fill="#0f172a">${esc(p.name)}</text>`,
    `<text x="${PAD}" y="74" font-size="15" fill="#64748b">시스템 구성도</text>`
  )
  // 범례
  const legend = anyPlanned ? [["#0f172a", "구현", false], ["#64748b", "계획", true]] : []
  let lx = W - PAD
  for (const [color, label, dashed] of legend.reverse()) {
    const tw = textWidth(label, 14)
    lx -= tw
    out.push(`<text x="${lx}" y="54" font-size="14" fill="#475569">${label}</text>`)
    lx -= 28
    out.push(`<rect x="${lx}" y="41" width="20" height="13" rx="4" fill="#fff" stroke="${color}" stroke-width="1.5"${dashed ? ' stroke-dasharray="4 3"' : ""}/>`)
    lx -= 18
  }

  // 칸 제목
  columns.forEach((col) => {
    const n = col.nodes[0]
    out.push(`<text x="${n.x + colW / 2}" y="${top + 8}" font-size="14" font-weight="700" fill="#94a3b8" text-anchor="middle" letter-spacing="1">${col.title}</text>`)
  })

  // 화살표 (앞 칸의 각 상자 → 다음 칸의 각 상자)
  for (let i = 0; i < columns.length - 1; i++) {
    for (const from of columns[i].nodes) {
      for (const to of columns[i + 1].nodes) {
        const x1 = from.x + from.w
        const y1 = from.y + from.h / 2
        const x2 = to.x - 2
        const y2 = to.y + to.h / 2
        const mx = (x1 + x2) / 2
        const dashed = from.planned || to.planned
        out.push(`<path d="M${x1} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}" fill="none" stroke="#94a3b8" stroke-width="1.6"${dashed ? ' stroke-dasharray="5 4"' : ""} marker-end="url(#arrow)"/>`)
      }
    }
  }

  // 상자
  for (const col of columns) {
    for (const n of col.nodes) {
      const r = ROLE[n.role]
      out.push(`<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="14" fill="${n.planned ? "#ffffff" : r.fill}" stroke="${r.stroke}" stroke-width="1.6"${n.planned ? ' stroke-dasharray="6 4"' : ""}/>`)
      let ty = n.y + 26
      if (n.role !== "user") {
        out.push(`<text x="${n.x + 14}" y="${ty}" font-size="14" font-weight="700" fill="${r.text}">${r.label}${n.planned ? " · 계획" : ""}</text>`)
        ty += 24
      } else {
        ty += 1
      }
      for (const line of n.lines) {
        out.push(`<text x="${n.x + 14}" y="${ty}" font-size="${n.size}" fill="#0f172a"${n.role === "user" ? "" : ' font-weight="500"'}>${esc(line)}</text>`)
        ty += LINE_H
      }
    }
  }

  // 보충 설명
  let ny = top + 28 + bodyH + 40
  for (const line of noteLines) {
    out.push(`<text x="${PAD}" y="${ny}" font-size="15" fill="#64748b">${esc(line)}</text>`)
    ny += 22
  }
  out.push("</svg>")
  return out.join("\n")
}

// ---------- 실행 ----------
const { data: rows, error } = await supabase.from("projects").select("id,name,customers,architecture,architecture_note")
if (error) throw new Error(`읽기 실패: ${error.message}`)

if (!dry) {
  // SVG도 올릴 수 있게 버킷 허용 형식을 맞춥니다.
  const { error } = await supabase.storage.updateBucket(BUCKET, {
    public: true,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
    fileSizeLimit: "5MB",
  })
  if (error) throw new Error(`버킷 설정 실패: ${error.message}`)
}

let made = 0
for (const row of rows) {
  const p = { ...row, architectureNote: row.architecture_note }
  const a = p.architecture ?? {}
  const has = ["frontend", "backend", "db", "mobile"].some((k) => !isEmpty(a[k]))
  const src = `/projects/${p.id}/architecture.svg`
  if (!has) {
    console.log(`건너뜀 (아키텍처 없음): ${p.id}`)
    if (!dry) await supabase.from("projects").update({ architecture_image: "" }).eq("id", p.id)
    continue
  }
  const svg = buildSvg(p)
  const file = path.join(outRoot, p.id, "architecture.svg")
  await fs.mkdir(path.dirname(file), { recursive: true })
  await fs.writeFile(file, svg, "utf8")
  if (!dry) {
    const up = await supabase.storage.from(BUCKET).upload(`${p.id}/architecture.svg`, Buffer.from(svg, "utf8"), {
      contentType: "image/svg+xml",
      cacheControl: "300",
      upsert: true,
    })
    if (up.error) throw new Error(`${p.id} 올리기 실패: ${up.error.message}`)
    const { error } = await supabase.from("projects").update({ architecture_image: src }).eq("id", p.id)
    if (error) throw new Error(`${p.id} 저장 실패: ${error.message}`)
  }
  console.log(`만듦: ${p.id}`)
  made++
}
console.log(`${made}개 구성도${dry ? "를 파일로만 만들었습니다." : "를 올리고 DB에 저장했습니다."}`)
