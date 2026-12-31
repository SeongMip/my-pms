// 프로젝트마다 아키텍처 구성도(SVG)를 만들어 Storage에 올리고 DB에 경로를 적습니다.
//   npm run diagrams            모두 만들기
//   npm run diagrams -- --dry   파일만 만들고 올리거나 저장하지 않기
// 구성도: 사용자 → 화면(프론트엔드·모바일) → 서버(백엔드) → 데이터(DB)
//   각 칸에는 글에서 찾은 기술 로고(simple-icons, CC0)를 타일로 넣고, 원래 글은 칸 아래에 작게 적습니다.
//   Vercel·GitHub Actions를 쓰면 위쪽에 배포 흐름(git push → GitHub → 배포)을 그립니다.
// "(계획)·(예정)"이 붙은 칸은 점선 상자로 그립니다. 네 칸이 모두 비었거나 "해당 없음"이면 만들지 않습니다.
import { promises as fs } from "node:fs"
import path from "node:path"

import { createClient } from "@supabase/supabase-js"
import * as si from "simple-icons"

const BUCKET = "project-images"
const dry = process.argv.includes("--dry")
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY
if (!url || !key) {
  console.error(
    ".env.local에 NEXT_PUBLIC_SUPABASE_URL과 SUPABASE_SECRET_KEY가 필요합니다."
  )
  process.exit(1)
}
const supabase = createClient(url, key, { auth: { persistSession: false } })
const outRoot = path.resolve(import.meta.dirname, "../public/projects")

// ---------- 글자 폭 어림과 줄바꿈 ----------
const FONT =
  "Pretendard, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif"

function charWidth(ch, size) {
  if (/[\u3131-\uD79D\u4E00-\u9FFF]/.test(ch)) return size * 0.96
  if (ch === " ") return size * 0.3
  if (/[A-Z0-9]/.test(ch)) return size * 0.62
  if (/[·()\-+.,/:]/.test(ch)) return size * 0.38
  return size * 0.54
}
const textWidth = (s, size) =>
  [...s].reduce((w, c) => w + charWidth(c, size), 0)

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
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

// ---------- 아이콘 ----------
// 로고가 없는 것(사용자, 서버, 저장소 등)은 선 아이콘으로 그립니다. (24×24 기준)
const GENERIC = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
  phone:
    '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  browser:
    '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M6 6.5h.01M9 6.5h.01"/>',
  server:
    '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
  database:
    '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  script:
    '<rect x="2" y="3" width="20" height="18" rx="2"/><path d="m6 9 3 3-3 3M12 15h6"/>',
  canvas:
    '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
}

function brand(slug) {
  const icon = si[`si${slug}`]
  if (!icon) throw new Error(`simple-icons에 ${slug} 아이콘이 없습니다.`)
  // 흰 바탕에서 잘 안 보이는 아주 밝은 색은 어둡게 바꿉니다.
  const hex = icon.hex
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const light = (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.72
  const color = light
    ? `#${[r, g, b]
        .map((v) =>
          Math.round(v * 0.55)
            .toString(16)
            .padStart(2, "0")
        )
        .join("")}`
    : `#${hex}`
  return { kind: "brand", path: icon.path, color }
}
const generic = (name, color = "#475569") => ({ kind: "generic", name, color })

function iconSvg(icon, x, y, size) {
  const s = size / 24
  if (icon.kind === "brand") {
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="${icon.path}" fill="${icon.color}"/></g>`
  }
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${icon.color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${GENERIC[icon.name]}</g>`
}

// 글에서 찾을 기술과 로고. 위에서부터 차례로 찾고, 같은 로고는 한 번만 넣습니다.
const v = (m) => (m[1] ? ` ${m[1]}` : "")
const TECH = [
  [/Next\.js(?:\s*([\d.]+))?/, (m) => ["Next.js" + v(m), brand("Nextdotjs")]],
  [/React Native/, () => ["React Native", brand("React")]],
  [/React(?! Native)(?:\s*([\d.]+))?/, (m) => ["React" + v(m), brand("React")]],
  [/Electron/, () => ["Electron", brand("Electron")]],
  [/HTML/, () => ["HTML", brand("Html5")]],
  [/TypeScript/, () => ["TypeScript", brand("Typescript")]],
  [/JavaScript/, () => ["JavaScript", brand("Javascript")]],
  [/Vite/, () => ["Vite", brand("Vite")]],
  [/WebGL2?/, () => ["WebGL2", brand("Webgl")]],
  [/Canvas/, () => ["Canvas", generic("canvas")]],
  [/Chrome/, () => ["Chrome", brand("Googlechrome")]],
  [/Kotlin/, () => ["Kotlin", brand("Kotlin")]],
  [/Android/, () => ["Android", brand("Android")]],
  [/PWA/, () => ["PWA", brand("Pwa")]],
  [/반응형 웹|모바일 브라우저/, () => ["모바일 웹", generic("phone")]],
  [/Vercel/, () => ["Vercel Functions", brand("Vercel")]],
  [/Hono/, () => ["Hono", brand("Hono")]],
  [/Node\.js(?:\s*([\d.]+))?/, (m) => ["Node.js" + v(m), brand("Nodedotjs")]],
  [
    /Spring Boot(?:\s*([\d.]+))?/,
    (m) => ["Spring Boot" + v(m), brand("Springboot")],
  ],
  [/Java\s*(\d+)/, (m) => ["Java" + v(m), brand("Openjdk")]],
  [/nRF52840/, () => ["XIAO nRF52840", brand("Nordicsemiconductor")]],
  [/STM32\w*/, (m) => [m[0], brand("Stmicroelectronics")]],
  [/ESP32[\w-]*/, (m) => [m[0], brand("Espressif")]],
  [/(?:^|[\s(])C(?=[\s)]|$)/, () => ["C", brand("C")]],
  [/Python/, () => ["Python", brand("Python")]],
  [/Supabase/, () => ["Supabase", brand("Supabase")]],
  [
    /PostgreSQL(?:\s*([\d.]+))?/,
    (m) => ["PostgreSQL" + v(m), brand("Postgresql")],
  ],
  [/MySQL(?:\s*([\d.]+))?/, (m) => ["MySQL" + v(m), brand("Mysql")]],
  [/Flyway/, () => ["Flyway", brand("Flyway")]],
  [/Drizzle/, () => ["Drizzle ORM", brand("Drizzle")]],
  [
    /localStorage|IndexedDB|브라우저 저장소/,
    (m) => [
      m[0] === "localStorage" ? "localStorage" : "IndexedDB",
      generic("database"),
    ],
  ],
  [/JSON/, () => ["JSON 파일", brand("Json")]],
]
const FALLBACK = {
  frontend: "browser",
  mobile: "phone",
  backend: "server",
  db: "database",
}

function tilesFor(role, text) {
  const tiles = []
  const seen = new Set()
  for (const [re, make] of TECH) {
    const m = text.match(re)
    if (!m) continue
    const [label, icon] = make(m)
    const id = icon.kind === "brand" ? icon.path : icon.name
    if (seen.has(id)) continue
    seen.add(id)
    tiles.push({ label, icon })
  }
  if (!tiles.length) {
    const icon = /펌웨어|보드/.test(text)
      ? "chip"
      : /스크립트|도구/.test(text)
        ? "script"
        : FALLBACK[role]
    tiles.push({
      label: text.replace(/\s*\(.*?\)\s*/g, " ").trim(),
      icon: generic(icon),
    })
  }
  return tiles
}

// ---------- 구성도 ----------
const ROLE = {
  user: {
    label: "사용자",
    stroke: "#94a3b8",
    fill: "#f8fafc",
    text: "#475569",
  },
  frontend: {
    label: "화면 · 프론트엔드",
    stroke: "#86efac",
    fill: "#f0fdf4",
    text: "#15803d",
  },
  mobile: {
    label: "모바일",
    stroke: "#c4b5fd",
    fill: "#f5f3ff",
    text: "#6d28d9",
  },
  backend: {
    label: "서버 · 백엔드",
    stroke: "#fdba74",
    fill: "#fff7ed",
    text: "#c2410c",
  },
  db: {
    label: "데이터 · DB",
    stroke: "#93c5fd",
    fill: "#eff6ff",
    text: "#1d4ed8",
  },
}
const PLANNED = /[(,]\s*(계획|예정)|(계획|예정)\s*\)/
const isEmpty = (v) =>
  !v ||
  /^(없음|해당 없음|-)$/.test(v.trim()) ||
  /^(없음|별도 서버 없음)\s*\(/.test(v.trim())

// 칸마다 따로 붙이는 연결선 이름 (자동으로 정하기 어려운 것만)
const EDGE_OVERRIDE = {
  "emg-hand-rehab": { "client-server": "BLE · WebSocket" },
  "urine-monitor": { "client-server": "현황 화면 생성" },
  "sketchup-33py": { "user-server": "한 번 실행" },
}

const TILE_W = 104
const TILE_H = 92
const GAP = 10
const GPAD = 14
const HEAD = 34
const CAP = 12
const CAP_H = 17

function makeGroup(role, text, tiles) {
  const cols = Math.min(2, tiles.length)
  const rows = Math.ceil(tiles.length / cols)
  const w = Math.max(168, GPAD * 2 + cols * TILE_W + (cols - 1) * GAP)
  const caption = role === "user" ? [] : wrap(text, CAP, w - GPAD * 2, 3)
  const h =
    HEAD +
    rows * TILE_H +
    (rows - 1) * GAP +
    (caption.length ? 10 + caption.length * CAP_H : 0) +
    GPAD
  return { role, text, tiles, cols, w, h, caption, planned: PLANNED.test(text) }
}

function makeUserGroup(customers) {
  const names = (customers.length ? customers : ["사용자"]).slice(0, 3)
  const w = 196
  const items = names.map((n) =>
    wrap(n.replace(/\s*\(.*?\)\s*/g, " ").trim(), 13, w - GPAD * 2 - 40, 3)
  )
  const h =
    HEAD +
    items.reduce((s, l) => s + Math.max(40, l.length * 18 + 14), 0) +
    (items.length - 1) * 8 +
    GPAD
  return { role: "user", items, w, h }
}

function buildSvg(p) {
  const a = p.architecture ?? {}
  const all = [
    a.frontend,
    a.mobile,
    a.backend,
    a.db,
    p.architectureNote,
    ...(p.techStack ?? []),
  ].join(" ")
  const vercel = /Vercel/.test(all)
  const actions = (p.techStack ?? []).some((t) => /GitHub Actions/.test(t))

  // 열 만들기 (빈 칸은 빼고, 남은 열끼리 잇습니다)
  const cols = [{ key: "user", groups: [makeUserGroup(p.customers ?? [])] }]
  const client = ["frontend", "mobile"]
    .filter((k) => !isEmpty(a[k]))
    .map((k) => makeGroup(k, a[k], tilesFor(k, a[k])))
  if (client.length) cols.push({ key: "client", groups: client })
  if (!isEmpty(a.backend))
    cols.push({
      key: "server",
      groups: [makeGroup("backend", a.backend, tilesFor("backend", a.backend))],
    })
  if (!isEmpty(a.db))
    cols.push({
      key: "data",
      groups: [makeGroup("db", a.db, tilesFor("db", a.db))],
    })

  const PAD = 36
  const STACK_GAP = 16
  const edgeLabel = (from, to) => {
    const k = `${from.key}-${to.key}`
    const o = EDGE_OVERRIDE[p.id]?.[k]
    if (o) return o
    if (from.key === "user") return ""
    if (to.key === "server")
      return /WebSocket/.test(all) ? "HTTPS · WebSocket" : "HTTPS · API"
    if (to.key === "data") {
      if (from.key === "client")
        return /Supabase/.test(a.db) ? "Supabase SDK" : "브라우저 저장"
      return /Supabase|PostgreSQL|MySQL/.test(a.db) ? "SQL" : "읽기 · 쓰기"
    }
    return ""
  }
  // 칸 사이 간격은 연결선 이름이 들어갈 만큼 넓힙니다.
  const gaps = cols
    .slice(1)
    .map((c, i) => Math.max(84, textWidth(edgeLabel(cols[i], c), 12) + 44))
  const hostCol =
    cols.find((c) => c.key === "server") ?? cols.find((c) => c.key === "client")
  if (vercel) {
    const g = hostCol.groups[0]
    if (!g.tiles?.some((t) => t.label.startsWith("Vercel"))) {
      g.badge = true
      g.w = Math.max(g.w, textWidth(ROLE[g.role].label, 13) + 72 + GPAD * 3)
      g.caption = wrap(g.text, CAP, g.w - GPAD * 2, 3)
    }
  }
  for (const c of cols) {
    c.w = Math.max(...c.groups.map((g) => g.w))
    c.h =
      c.groups.reduce((s, g) => s + g.h, 0) + (c.groups.length - 1) * STACK_GAP
  }
  const innerW =
    cols.reduce((s, c) => s + c.w, 0) + gaps.reduce((s, g) => s + g, 0)
  const W = Math.max(920, innerW + PAD * 2)
  const pipeline = vercel || actions
  const titleH = 92
  const pipeH = pipeline ? 118 : 0
  const bodyH = Math.max(...cols.map((c) => c.h))
  const top = titleH + pipeH
  const noteLines = p.architectureNote
    ? wrap(p.architectureNote, 14, W - PAD * 2, 3)
    : []
  const H =
    top + bodyH + 30 + (noteLines.length ? noteLines.length * 21 + 16 : 0) + 18

  // 위치 정하기
  let x = (W - innerW) / 2
  cols.forEach((c, ci) => {
    let y = top + (bodyH - c.h) / 2
    for (const g of c.groups) {
      g.x = x + (c.w - g.w) / 2
      g.y = y
      y += g.h + STACK_GAP
    }
    c.x = x
    x += c.w + (gaps[ci] ?? 0)
  })

  const out = []
  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${esc(FONT)}">`,
    `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#64748b"/></marker></defs>`,
    `<rect width="${W}" height="${H}" fill="#ffffff"/>`,
    `<text x="${PAD}" y="46" font-size="24" font-weight="700" fill="#0f172a">${esc(p.name)}</text>`,
    `<text x="${PAD}" y="72" font-size="14" fill="#64748b">시스템 구성도</text>`
  )

  // 연결선 (그룹보다 먼저 그려 뒤로 보냅니다)
  for (let i = 0; i + 1 < cols.length; i++) {
    const from = cols[i]
    const to = cols[i + 1]
    const label = edgeLabel(from, to)
    const both = from.key !== "user"
    let first = true
    for (const g of from.groups) {
      for (const h of to.groups) {
        const x1 = g.x + g.w
        const y1 = g.y + g.h / 2
        const x2 = h.x
        const y2 = h.y + h.h / 2
        const mx = (x1 + x2) / 2
        out.push(
          `<path d="M${x1 + 4} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2 - 4} ${y2}" fill="none" stroke="#94a3b8" stroke-width="1.8" marker-end="url(#ah)"${both ? ' marker-start="url(#ah)"' : ""}/>`
        )
        if (label && first) {
          const lw = textWidth(label, 12) + 16
          const ly = (y1 + y2) / 2
          out.push(
            `<rect x="${mx - lw / 2}" y="${ly - 11}" width="${lw}" height="22" rx="11" fill="#ffffff" stroke="#e2e8f0"/>`,
            `<text x="${mx}" y="${ly + 4}" font-size="12" text-anchor="middle" fill="#475569">${esc(label)}</text>`
          )
        }
        first = false
      }
    }
  }

  // 그룹
  for (const c of cols) {
    for (const g of c.groups) {
      const r = ROLE[g.role]
      const dash = g.planned ? ' stroke-dasharray="7 5"' : ""
      out.push(
        `<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="18" fill="${r.fill}" stroke="${r.stroke}" stroke-width="1.6"${dash}/>`
      )
      out.push(
        `<text x="${g.x + GPAD}" y="${g.y + 23}" font-size="13" font-weight="700" fill="${r.text}">${esc(r.label)}</text>`
      )
      if (g.planned) {
        const cx = g.x + g.w - GPAD - 34
        out.push(
          `<rect x="${cx}" y="${g.y + 9}" width="34" height="20" rx="10" fill="#ffffff" stroke="${r.stroke}"${dash}/>`,
          `<text x="${cx + 17}" y="${g.y + 23}" font-size="11" text-anchor="middle" fill="${r.text}">계획</text>`
        )
      } else if (g.badge) {
        // 배포 위치 표시
        const bw = 72
        const bx = g.x + g.w - GPAD - bw
        out.push(
          `<rect x="${bx}" y="${g.y + 9}" width="${bw}" height="20" rx="10" fill="#ffffff" stroke="#cbd5e1"/>`,
          iconSvg(brand("Vercel"), bx + 8, g.y + 13, 12),
          `<text x="${bx + 26}" y="${g.y + 23}" font-size="11" fill="#0f172a">Vercel</text>`
        )
      }

      if (g.role === "user") {
        let iy = g.y + HEAD
        for (const lines of g.items) {
          const ih = Math.max(40, lines.length * 18 + 14)
          out.push(
            `<rect x="${g.x + GPAD}" y="${iy}" width="${g.w - GPAD * 2}" height="${ih}" rx="12" fill="#ffffff" stroke="#e2e8f0"/>`
          )
          out.push(
            iconSvg(
              generic("user", "#64748b"),
              g.x + GPAD + 10,
              iy + ih / 2 - 11,
              22
            )
          )
          let ty = iy + ih / 2 - ((lines.length - 1) * 18) / 2 + 5
          for (const line of lines) {
            out.push(
              `<text x="${g.x + GPAD + 40}" y="${ty}" font-size="13" fill="#0f172a">${esc(line)}</text>`
            )
            ty += 18
          }
          iy += ih + 8
        }
        continue
      }

      const gridW = g.cols * TILE_W + (g.cols - 1) * GAP
      const gx = g.x + (g.w - gridW) / 2
      g.tiles.forEach((t, i) => {
        const tx = gx + (i % g.cols) * (TILE_W + GAP)
        const ty = g.y + HEAD + Math.floor(i / g.cols) * (TILE_H + GAP)
        out.push(
          `<rect x="${tx}" y="${ty}" width="${TILE_W}" height="${TILE_H}" rx="12" fill="#ffffff" stroke="#e2e8f0"${dash}/>`
        )
        out.push(iconSvg(t.icon, tx + TILE_W / 2 - 17, ty + 12, 34))
        const lines = wrap(t.label, 12, TILE_W - 12, 2)
        let ly =
          ty + 64 - ((lines.length - 1) * 15) / 2 + (lines.length > 1 ? 6 : 6)
        for (const line of lines) {
          out.push(
            `<text x="${tx + TILE_W / 2}" y="${ly}" font-size="12" font-weight="600" text-anchor="middle" fill="#0f172a">${esc(line)}</text>`
          )
          ly += 15
        }
      })
      if (g.caption.length) {
        const rows = Math.ceil(g.tiles.length / g.cols)
        let cy = g.y + HEAD + rows * TILE_H + (rows - 1) * GAP + 10 + 12
        for (const line of g.caption) {
          out.push(
            `<text x="${g.x + GPAD}" y="${cy}" font-size="${CAP}" fill="#64748b">${esc(line)}</text>`
          )
          cy += CAP_H
        }
      }
    }
  }

  // 배포 흐름: 개발자 → GitHub → (GitHub Actions) → (Vercel) ↓ 배포 위치
  if (pipeline) {
    const steps = [
      { label: "개발자", icon: generic("user", "#334155") },
      { label: "GitHub", icon: brand("Github") },
      ...(actions
        ? [{ label: "GitHub Actions", icon: brand("Githubactions") }]
        : []),
      ...(vercel ? [{ label: "Vercel", icon: brand("Vercel") }] : []),
    ]
    const arrows = [
      "git push",
      actions ? "테스트(CI)" : "자동 배포",
      "자동 배포",
    ]
    const SW = 96
    const SG = 92
    const rowW = steps.length * SW + (steps.length - 1) * SG
    const host = hostCol.groups[0]
    // 마지막 단계(배포)를 배포 위치 바로 위에 둡니다.
    let sx = vercel
      ? host.x + host.w / 2 - SW / 2 - (steps.length - 1) * (SW + SG)
      : (W - rowW) / 2
    sx = Math.max(PAD, Math.min(sx, W - PAD - rowW))
    const sy = titleH + 4
    steps.forEach((s, i) => {
      const x0 = sx + i * (SW + SG)
      out.push(
        `<rect x="${x0}" y="${sy}" width="${SW}" height="72" rx="12" fill="#ffffff" stroke="#e2e8f0"/>`
      )
      out.push(iconSvg(s.icon, x0 + SW / 2 - 14, sy + 10, 28))
      out.push(
        `<text x="${x0 + SW / 2}" y="${sy + 60}" font-size="12" font-weight="600" text-anchor="middle" fill="#0f172a">${esc(s.label)}</text>`
      )
      if (i + 1 < steps.length) {
        const ax = x0 + SW + 6
        const bx = x0 + SW + SG - 6
        out.push(
          `<path d="M${ax} ${sy + 36} L${bx} ${sy + 36}" stroke="#94a3b8" stroke-width="1.8" marker-end="url(#ah)"/>`
        )
        out.push(
          `<text x="${(ax + bx) / 2}" y="${sy + 28}" font-size="11.5" text-anchor="middle" fill="#64748b">${esc(arrows[i])}</text>`
        )
      }
    })
    if (vercel) {
      const lx = sx + (steps.length - 1) * (SW + SG) + SW / 2
      const tx = host.x + host.w / 2
      out.push(
        `<path d="M${lx} ${sy + 76} C${lx} ${sy + 100}, ${tx} ${host.y - 26}, ${tx} ${host.y - 5}" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="5 4" marker-end="url(#ah)"/>`
      )
      out.push(
        `<text x="${lx + 8}" y="${sy + 98}" font-size="11.5" fill="#64748b">배포</text>`
      )
    }
  }

  let ny = top + bodyH + 30 + 14
  for (const line of noteLines) {
    out.push(
      `<text x="${PAD}" y="${ny}" font-size="14" fill="#64748b">${esc(line)}</text>`
    )
    ny += 21
  }
  out.push("</svg>")
  return out.join("\n")
}

// ---------- 실행 ----------
const { data: rows, error } = await supabase
  .from("projects")
  .select("id,name,customers,architecture,architecture_note,tech_stack")
if (error) throw new Error(`읽기 실패: ${error.message}`)

if (!dry) {
  // SVG도 올릴 수 있게 버킷 허용 형식을 맞춥니다.
  const { error } = await supabase.storage.updateBucket(BUCKET, {
    public: true,
    allowedMimeTypes: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
    ],
    fileSizeLimit: "5MB",
  })
  if (error) throw new Error(`버킷 설정 실패: ${error.message}`)
}

let made = 0
for (const row of rows) {
  const p = {
    ...row,
    architectureNote: row.architecture_note,
    techStack: row.tech_stack ?? [],
  }
  const a = p.architecture ?? {}
  const has = ["frontend", "backend", "db", "mobile"].some(
    (k) => !isEmpty(a[k])
  )
  const src = `/projects/${p.id}/architecture.svg`
  if (!has) {
    console.log(`건너뜀 (아키텍처 없음): ${p.id}`)
    if (!dry)
      await supabase
        .from("projects")
        .update({ architecture_image: "" })
        .eq("id", p.id)
    continue
  }
  const svg = buildSvg(p)
  const file = path.join(outRoot, p.id, "architecture.svg")
  await fs.mkdir(path.dirname(file), { recursive: true })
  await fs.writeFile(file, svg, "utf8")
  if (!dry) {
    const up = await supabase.storage
      .from(BUCKET)
      .upload(`${p.id}/architecture.svg`, Buffer.from(svg, "utf8"), {
        contentType: "image/svg+xml",
        cacheControl: "300",
        upsert: true,
      })
    if (up.error) throw new Error(`${p.id} 올리기 실패: ${up.error.message}`)
    const { error } = await supabase
      .from("projects")
      .update({ architecture_image: src })
      .eq("id", p.id)
    if (error) throw new Error(`${p.id} 저장 실패: ${error.message}`)
  }
  console.log(`만듦: ${p.id}`)
  made++
}
console.log(
  `${made}개 구성도${dry ? "를 파일로만 만들었습니다." : "를 올리고 DB에 저장했습니다."}`
)
