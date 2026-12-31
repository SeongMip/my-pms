// Supabase의 프로젝트 기록과 public/projects 이미지를 한 개의 HTML 파일로 묶습니다.
// 서버 없이 더블클릭으로 여는 보기 전용 파일입니다.
// 실행: npm run export:html  →  "내 프로젝트.html"
import { promises as fs } from "node:fs"
import path from "node:path"

import { createClient } from "@supabase/supabase-js"

import { fromRow } from "../lib/project-row.ts"

const root = path.resolve(import.meta.dirname, "..")
const OUT = path.join(root, "내 프로젝트.html")

const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" }

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY
if (!url || !key) throw new Error(".env.local에 Supabase URL과 secret key가 필요합니다.")
const { data, error } = await createClient(url, key, { auth: { persistSession: false } })
  .from("projects")
  .select("*")
  .order("last_activity_at", { ascending: false })
  .order("id")
if (error) throw new Error(`프로젝트를 불러오지 못했습니다: ${error.message}`)
const projects = data.map(fromRow)
for (const p of projects) {
  for (const img of p.images ?? []) {
    const file = path.join(root, "public", img.src)
    const buf = await fs.readFile(file)
    img.src = `data:${MIME[path.extname(file).toLowerCase()]};base64,${buf.toString("base64")}`
  }
}

// </script> 가 데이터 안에 있어도 깨지지 않게 막습니다.
const json = JSON.stringify(projects).replace(/</g, "\\u003c")
const exportedAt = new Date().toLocaleString("ko-KR", { dateStyle: "long", timeStyle: "short" })

const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>내 프로젝트</title>
<style>
:root{--bg:#fff;--fg:#0a0a0a;--card:#fff;--muted:#f4f4f5;--mfg:#71717a;--border:rgba(0,0,0,.08);--ring:rgba(0,0,0,.25);
--s-active:#257de0;--s-verify:#c0399f;--s-hold:#f2a600;--s-stopped:#dc3c3d;--s-done:#008a17;color-scheme:light}
html.dark{--bg:#0a0a0a;--fg:#fafafa;--card:#171717;--muted:#262626;--mfg:#a1a1aa;--border:rgba(255,255,255,.1);--ring:rgba(255,255,255,.3);
--s-active:#338ced;--s-verify:#d95bbd;--s-hold:#fbb315;--s-stopped:#dc3c3d;--s-done:#0aac23;color-scheme:dark}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:14px/1.5 "Pretendard","Malgun Gothic",system-ui,sans-serif}
.wrap{max-width:1152px;margin:0 auto;padding:40px 24px;display:flex;flex-direction:column;gap:28px}
h1{font-size:24px;margin:0;letter-spacing:-.02em}.sub{color:var(--mfg);margin:4px 0 0}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
button{font:inherit;color:inherit;cursor:pointer}
.ghost{background:var(--muted);border:0;border-radius:999px;padding:6px 12px}
.card{background:var(--card);border-radius:20px;box-shadow:0 1px 2px rgba(0,0,0,.06);outline:1px solid var(--border);position:relative;overflow:hidden}
.stats{display:grid;grid-template-columns:repeat(5,1fr);gap:16px}
.stat{border:0;text-align:left;padding:20px;background:var(--card);border-radius:20px;outline:1px solid var(--border);position:relative;overflow:hidden}
.stat.on{outline:2px solid var(--ring)}.stat .n{font-size:30px;font-weight:600;font-variant-numeric:tabular-nums}
.stat .l{display:flex;gap:6px;align-items:center;color:var(--mfg)}
.top{position:absolute;inset:0 0 auto 0;height:4px}.left{position:absolute;inset:0 auto 0 0;width:4px}
.bar-row{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center}
.seg{display:inline-flex;background:var(--muted);border-radius:16px;padding:3px}
.seg button{border:0;background:none;padding:4px 10px;border-radius:12px;color:var(--mfg);display:inline-flex;gap:4px;align-items:center}
.seg button.on{background:var(--card);color:var(--fg);font-weight:600}
.filters{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
select,input[type=search]{font:inherit;color:inherit;background:var(--muted);border:0;border-radius:14px;padding:5px 12px;height:30px}
input[type=search]{width:210px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.pc{display:flex;flex-direction:column;cursor:pointer;text-align:left;border:0;padding:0;background:var(--card)}
.pc:hover{outline:2px solid var(--ring)}.pc img{width:100%;aspect-ratio:16/9;object-fit:cover;object-position:top;display:block}
.pc .body{padding:18px 20px;display:flex;flex-direction:column;gap:10px;flex:1}
.row{display:flex;justify-content:space-between;align-items:center;gap:8px}
.cat{color:var(--mfg);font-size:13px}.title{font-weight:600;font-size:15px}
.clamp{display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}.c1{-webkit-line-clamp:1}.c2{-webkit-line-clamp:2}.c3{-webkit-line-clamp:3}
.desc{color:var(--mfg)}.foot{margin-top:auto;display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--mfg)}
.badge{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;border-radius:999px;padding:1px 8px;border:1px solid;white-space:nowrap}
.track{height:8px;border-radius:99px;background:var(--muted);overflow:hidden;width:100%}.fill{height:100%;border-radius:99px}
svg.i{width:15px;height:15px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
table{width:100%;border-collapse:collapse}th,td{padding:10px 8px;border-bottom:1px solid var(--border);text-align:left}
th{font-weight:600}td.num{font-variant-numeric:tabular-nums}tbody tr{cursor:pointer}tbody tr:hover{background:var(--muted)}
.tl{display:grid;grid-template-columns:minmax(140px,220px) 1fr;column-gap:16px;min-width:640px}
.tl .name{padding:6px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.tl .lane{position:relative;padding:6px 0}.tl .b{height:20px;border-radius:4px;cursor:pointer}
.tick{position:absolute;top:0;bottom:0;width:1px;background:var(--border)}
.stripe45{background-image:repeating-linear-gradient(45deg,transparent 0 5px,rgba(0,0,0,.32) 5px 8px)}
.stripe135{background-image:repeating-linear-gradient(135deg,transparent 0 5px,rgba(0,0,0,.28) 5px 8px)}
.legend{display:flex;flex-wrap:wrap;gap:14px;font-size:12px;color:var(--mfg);margin-top:14px}.legend span{display:flex;gap:6px;align-items:center}
dialog{border:0;padding:0;border-radius:24px;max-width:860px;width:calc(100% - 32px);background:var(--bg);color:var(--fg)}
dialog::backdrop{background:rgba(0,0,0,.55)}
.dl{padding:28px;display:flex;flex-direction:column;gap:16px;max-height:88vh;overflow:auto}.dl>*{flex-shrink:0}
.dl h2{font-size:26px;margin:0;letter-spacing:-.02em}.goal{color:var(--mfg);font-size:16px;margin:0}
.kv{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.kv .card{padding:14px}.kv .k{color:var(--mfg);font-size:12px}.kv .v{font-weight:600}
.sec{padding:18px 20px;display:flex;flex-direction:column;gap:8px}.sec h3{margin:0;font-size:15px;display:flex;gap:6px;align-items:center}
.gal{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}.gal img{width:100%;max-height:420px;object-fit:contain;background:var(--muted);border-radius:12px;cursor:zoom-in}
.gal figure{margin:0;display:flex;flex-direction:column;gap:6px}.gal figcaption{font-size:12px;color:var(--mfg)}
.ms{display:grid;grid-template-columns:6.5rem 1fr;gap:6px 12px}.ms .d{color:var(--mfg);font-variant-numeric:tabular-nums}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{background:var(--muted);border-radius:999px;padding:2px 10px;font-size:12px}
code{font:12px ui-monospace,Consolas,monospace;color:var(--mfg);word-break:break-all}a{color:inherit}
.close{position:sticky;top:0;align-self:flex-end;border:0;background:var(--muted);border-radius:999px;width:32px;height:32px;margin-bottom:-48px}
#zoom img{max-width:100%;max-height:88vh;display:block}#zoom{max-width:96vw;width:auto;background:#000}
.empty{padding:48px;text-align:center;color:var(--mfg)}.note{font-size:12px;color:var(--mfg);text-align:center}
.period{color:var(--mfg);font-size:14px;margin:0}.period b{color:var(--fg)}
.lead{font-size:17px;line-height:1.85;margin:0;max-width:65ch;word-break:keep-all}
.prow{display:grid;grid-template-columns:6rem 1fr;gap:16px;padding:14px 0;border-top:1px solid var(--border)}.prow:first-of-type{border-top:0}
.prow>h4{margin:0;font-size:14px;color:var(--mfg);font-weight:500}.prow ul{margin:0;padding-left:18px;display:grid;gap:4px}
.feat{grid-template-columns:repeat(2,1fr);column-gap:24px}.planned{color:var(--mfg)}
.arch{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.arch div{background:var(--muted);border-radius:10px;padding:10px 12px}
.arch .k{font-size:12px;color:var(--mfg)}.arch .none{color:var(--mfg)}
@media (max-width:600px){.prow{grid-template-columns:1fr;gap:6px}.feat,.arch{grid-template-columns:1fr}}
@media (max-width:900px){.grid{grid-template-columns:repeat(2,1fr)}.stats{grid-template-columns:repeat(3,1fr)}.kv{grid-template-columns:repeat(2,1fr)}}
@media (max-width:600px){.grid,.gal{grid-template-columns:1fr}.stats{grid-template-columns:repeat(2,1fr)}}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div><h1>내 프로젝트</h1><p class="sub" id="sub"></p></div>
    <button class="ghost" id="theme">밝게 / 어둡게</button>
  </header>
  <section class="stats" id="stats"></section>
  <div class="bar-row">
    <div class="seg" id="views"></div>
    <div class="filters">
      <div class="seg" id="sfilter"></div>
      <select id="cat"></select>
      <input type="search" id="q" placeholder="이름, 기술, 경로 검색">
    </div>
  </div>
  <main id="main"></main>
  <p class="note">보기 전용 파일입니다 · ${exportedAt}에 만듦 · 수정은 my-pms 웹앱에서 한 뒤 <code>npm run export:html</code>로 다시 만드세요.</p>
</div>
<dialog id="detail"></dialog>
<dialog id="zoom"></dialog>
<script type="application/json" id="data">${json}</script>
<script>
const P = JSON.parse(document.getElementById("data").textContent)
const STATUSES = ["진행중","검증중","보류","중단","완료","확장중"]
const GROUPS = ["진행중","검증중","보류","중단","완료"]
const LABEL = s => s==="확장중" ? "완료 · 확장중" : s
const match = (f, s) => f===s || (f==="완료" && s==="확장중")
const META = {
  진행중:{v:"--s-active",icon:'<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/>'},
  검증중:{v:"--s-verify",icon:'<path d="M10 2v7.5L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9.5V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>'},
  보류:{v:"--s-hold",stripe:"stripe135",icon:'<circle cx="12" cy="12" r="10"/><path d="M10 15V9M14 15V9"/>'},
  중단:{v:"--s-stopped",stripe:"stripe45",icon:'<circle cx="12" cy="12" r="10"/><rect x="9" y="9" width="6" height="6" rx="1"/>'},
  완료:{v:"--s-done",icon:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'},
  확장중:{v:"--s-done",icon:'<circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/>'},
}
const col = s => "var(" + META[s].v + ")"
const START = "2026-11-01"
const today = new Date().toLocaleDateString("sv-SE")
const days = (a,b) => Math.round((Date.parse(b)-Date.parse(a))/864e5)
const rel = d => { const n = days(d, today); return n<=0?"오늘":n===1?"어제":n+"일 전" }

function h(tag, attrs, ...kids){
  const el = document.createElement(tag)
  for (const [k,v] of Object.entries(attrs||{})) {
    if (v==null || v===false) continue
    if (k==="style") el.style.cssText = v
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v)
    else if (k==="html") el.innerHTML = v
    else el.setAttribute(k, v)
  }
  for (const c of kids.flat(Infinity)) if (c!=null && c!==false) el.append(c.nodeType ? c : String(c))
  return el
}
const icon = (s, size) => h("span",{style:"display:inline-flex;color:"+col(s),html:'<svg class="i" viewBox="0 0 24 24"'+(size?' style="width:'+size+'px;height:'+size+'px"':'')+'>'+META[s].icon+'</svg>'})
const badge = s => h("span",{class:"badge",style:"border-color:color-mix(in srgb,"+col(s)+" 50%,transparent);background:color-mix(in srgb,"+col(s)+" 15%,transparent)"}, icon(s), LABEL(s))
const meter = p => h("div",{class:"track"}, h("div",{class:"fill",style:"width:"+p.progress+"%;background:"+col(p.status)}))

const state = { view:"cards", status:"전체", cat:"전체", q:"" }

document.getElementById("sub").textContent = "2026년 11월부터 진행한 프로젝트 " + P.length + "개 · 중단한 것까지 모두"

function renderStats(){
  const box = document.getElementById("stats"); box.replaceChildren()
  for (const s of GROUPS) {
    const n = P.filter(p=>match(s, p.status)).length
    const ext = s==="완료" ? P.filter(p=>p.status==="확장중").length : 0
    box.append(h("button",{class:"stat"+(state.status===s?" on":""),onclick:()=>{state.status = state.status===s?"전체":s; render()}},
      h("span",{class:"top",style:"background:"+col(s)}), h("div",{class:"l"}, icon(s), s), h("div",{class:"n"}, n), ext>0 && h("div",{class:"l",style:"font-size:12px"}, icon("확장중"), "그중 확장중 "+ext)))
  }
}
function renderControls(){
  const v = document.getElementById("views"); v.replaceChildren()
  for (const [k,l] of [["cards","카드"],["timeline","타임라인"],["table","표"]])
    v.append(h("button",{class:state.view===k?"on":"",onclick:()=>{state.view=k;render()}}, l))
  const f = document.getElementById("sfilter"); f.replaceChildren()
  for (const s of ["전체",...STATUSES])
    f.append(h("button",{class:state.status===s?"on":"",onclick:()=>{state.status=s;render()}}, s==="전체"?null:icon(s), s))
}
const catSel = document.getElementById("cat")
for (const c of ["전체", ...[...new Set(P.map(p=>p.category))].sort()]) catSel.append(h("option",{value:c}, c==="전체"?"모든 분류":c))
catSel.onchange = () => { state.cat = catSel.value; render() }
document.getElementById("q").oninput = e => { state.q = e.target.value.trim().toLowerCase(); render() }

function filtered(){
  return P.filter(p => (state.status==="전체"||match(state.status, p.status)) && (state.cat==="전체"||p.category===state.cat) &&
    (!state.q || [p.name,p.overview,p.summary,p.goal,p.category,...p.customers,...p.features,...Object.values(p.architecture||{}),...p.techStack,...p.paths].join(" ").toLowerCase().includes(state.q)))
    .sort((a,b)=>b.lastActivityAt.localeCompare(a.lastActivityAt))
}

function cards(list){
  return h("div",{class:"grid"}, list.map(p => h("button",{class:"card pc",onclick:()=>openDetail(p)},
    p.images[0] && h("img",{src:p.images[0].src,alt:p.images[0].caption,loading:"lazy"}),
    h("span",{class:"left",style:"background:"+col(p.status)}),
    h("div",{class:"body"},
      h("div",{class:"row"}, h("span",{class:"cat"}, p.category), badge(p.status)),
      h("div",{class:"title"}, p.name),
      h("div",{class:"desc"}, period(p)),
      h("div",{class:"clamp c3"}, p.overview||p.summary),
      p.customers.length>0 && h("div",{class:"desc clamp c1",style:"font-size:12px"}, "고객 "+p.customers.join(" · ")),
      (p.status==="중단"||p.status==="보류") && h("div",{class:"clamp c3"}, h("b",{style:"color:"+col(p.status)}, p.status+" 이유: "), p.stopReason||"아직 적지 않았습니다."),
      h("div",{class:"foot"}, h("div",{class:"row"}, h("span",{},"진행률 "+p.progress+"%"), h("span",{},"최근 작업 "+rel(p.lastActivityAt))), meter(p))
    ))))
}

function timeline(list){
  const total = Math.max(1, days(START, today))
  const pos = d => Math.min(days(START, d<START?START:d), total)/total*100
  const ticks = []; const c = new Date(START)
  while (c.toISOString().slice(0,10) <= today) { ticks.push([(c.getMonth()+1)+"월", pos(c.toISOString().slice(0,10))]); c.setMonth(c.getMonth()+1) }
  const grid = h("div",{class:"tl"}, h("div"), h("div",{style:"position:relative;height:22px;font-size:12px;color:var(--mfg)"},
    ticks.map(([l,x]) => h("span",{style:"position:absolute;left:"+x+"%"}, l)), h("span",{style:"position:absolute;right:0"},"오늘")))
  for (const p of [...list].sort((a,b)=>a.startedAt.localeCompare(b.startedAt))) {
    const left = pos(p.startedAt), width = Math.max(pos(p.lastActivityAt)-left, .8)
    grid.append(h("div",{class:"name",title:p.name,onclick:()=>openDetail(p)}, p.name),
      h("div",{class:"lane"}, ticks.map(([,x]) => h("span",{class:"tick",style:"left:"+x+"%"})),
        h("div",{class:"b "+(META[p.status].stripe||""),title:p.name+" · "+p.startedAt+" ~ "+p.lastActivityAt+" · "+p.status,
          style:"margin-left:"+left+"%;width:"+width+"%;background-color:"+col(p.status),onclick:()=>openDetail(p)})))
  }
  return h("div",{class:"card",style:"padding:20px;overflow-x:auto"}, grid,
    h("div",{class:"legend"}, STATUSES.map(s => h("span",{}, h("span",{class:META[s].stripe||"",style:"width:20px;height:12px;border-radius:3px;background-color:"+col(s)}), icon(s), LABEL(s))),
      h("span",{},"막대 = 시작일부터 마지막 작업일까지")))
}

function table(list){
  return h("div",{class:"card",style:"padding:12px 20px"}, h("table",{},
    h("thead",{}, h("tr",{}, ["이름","상태","분류","개발 기간","최근 작업","진행률"].map(t => h("th",{style:t==="진행률"?"text-align:right":""}, t)))),
    h("tbody",{}, list.map(p => h("tr",{onclick:()=>openDetail(p)},
      h("td",{style:"font-weight:600"}, p.name), h("td",{}, badge(p.status)), h("td",{class:"desc"}, p.category),
      h("td",{class:"num",style:"white-space:nowrap"}, period(p)), h("td",{class:"desc"}, rel(p.lastActivityAt)),
      h("td",{}, h("div",{style:"display:flex;gap:8px;align-items:center;justify-content:flex-end"}, h("div",{style:"width:120px"}, meter(p)), h("span",{class:"num",style:"width:40px;text-align:right"}, p.progress+"%"))))))))
}

function period(p){
  const dot = d => d.replaceAll("-",".")
  if (p.startedAt===p.lastActivityAt) return dot(p.startedAt)
  return dot(p.startedAt)+" ~ "+(p.startedAt.slice(0,4)===p.lastActivityAt.slice(0,4)?dot(p.lastActivityAt.slice(5)):dot(p.lastActivityAt))
}
const ARCH = [["frontend","프론트엔드"],["backend","백엔드"],["db","DB"],["mobile","모바일"]]
const emptyVal = v => !v || v==="없음" || v==="해당 없음"
function profile(p){
  return sec("서비스 소개",
    h("div",{class:"prow"}, h("h4",{},"주요 고객"), p.customers.length ? h("ul",{}, p.customers.map(c => h("li",{}, c))) : h("span",{class:"desc"},"아직 적지 않았습니다.")),
    h("div",{class:"prow"}, h("h4",{},"주요 기능"), p.features.length ? h("ul",{class:"feat"}, p.features.map(f => h("li",{class:/\((예정|계획)\)$/.test(f)?"planned":""}, f))) : h("span",{class:"desc"},"아직 적지 않았습니다.")),
    h("div",{class:"prow"}, h("h4",{},"아키텍처"), h("div",{},
      h("div",{class:"arch"}, ARCH.map(([k,l]) => { const v=(p.architecture||{})[k]||""; return h("div",{}, h("div",{class:"k"}, l), h("div",{class:emptyVal(v)?"none":""}, v||"아직 적지 않음")) })),
      p.architectureNote && h("p",{class:"desc",style:"font-size:12px;margin:8px 0 0"}, p.architectureNote))))
}
function sec(title, ...body){ return h("div",{class:"card sec"}, h("h3",{}, title), ...body) }

function openDetail(p){
  const d = document.getElementById("detail")
  const ms = [...p.milestones].sort((a,b)=>b.date.localeCompare(a.date))
  const nextLabel = p.status==="완료"?"마무리":p.status==="확장중"?"확장 중인 기능":(p.status==="진행중"||p.status==="검증중")?"다음 할 일":"멈춘 지점"
  d.replaceChildren(h("div",{class:"dl"},
    h("button",{class:"close",onclick:()=>d.close(),"aria-label":"닫기"},"✕"),
    h("div",{style:"border-left:4px solid "+col(p.status)+";padding-left:14px;display:flex;flex-direction:column;gap:8px"},
      h("div",{style:"display:flex;gap:6px"}, badge(p.status), h("span",{class:"badge",style:"border-color:var(--border)"}, p.category)),
      h("h2",{}, p.name),
      h("p",{class:"period"}, h("b",{},"개발 기간 "), period(p)+" · "+(days(p.startedAt,p.lastActivityAt)+1)+"일")),
    h("div",{}, h("div",{class:"desc",style:"font-size:13px;margin-bottom:4px"},"서비스 개요"), h("p",{class:"lead"}, p.overview||p.summary)),
    profile(p),
    sec("진행 현황 · "+p.progress+"%", p.goal && h("div",{class:"desc"},"목표: "+p.goal), meter(p),
      h("div",{class:"desc",style:"font-size:13px"}, "최근 작업 "+rel(p.lastActivityAt)+" · 세션 "+p.sessions+(p.commits!=null?" · 커밋 "+p.commits:"")),
      p.stoppedAt && h("div",{}, h("b",{}, nextLabel), h("div",{class:"desc"}, p.stoppedAt)),
      p.statusReason && h("div",{}, h("b",{},"상태 판단 근거"), h("div",{class:"desc"}, p.statusReason))),
    (p.status==="중단"||p.status==="보류") && h("div",{class:"card sec"}, h("span",{class:"left",style:"background:"+col(p.status)}),
      h("h3",{}, icon(p.status,18), p.status+" 이유"), h("div",{}, p.stopReason||"아직 적지 않았습니다.")),
    p.images.length>0 && sec("화면 · 이미지", h("div",{class:"gal"}, p.images.map(img => h("figure",{},
      h("img",{src:img.src,alt:img.caption,onclick:()=>zoom(img.src)}), h("figcaption",{}, img.caption))))),
    (p.summary||p.notes) && sec("진행 메모", p.summary && h("div",{}, p.summary),
      p.notes && h("div",{style:"white-space:pre-wrap"}, p.notes)),
    ms.length>0 && sec("주요 기록", h("div",{class:"ms"}, ms.map(m => [h("span",{class:"d"}, m.date), h("span",{}, m.title)]))),
    p.techStack.length>0 && sec("기술 스택", h("div",{class:"chips"}, p.techStack.map(t => h("span",{class:"chip"}, t)))),
    (p.paths.length>0||p.links.length>0) && sec("위치", p.paths.map(x => h("code",{}, x)),
      p.links.map(l => h("a",{href:l.url,target:"_blank",rel:"noreferrer"}, l.label+" ↗")))
  ))
  d.showModal(); d.firstChild.scrollTop = 0
}
function zoom(src){ const z = document.getElementById("zoom"); z.replaceChildren(h("img",{src,onclick:()=>z.close()})); z.showModal() }
for (const id of ["detail","zoom"]) document.getElementById(id).addEventListener("click", e => { if (e.target.tagName==="DIALOG") e.target.close() })

function render(){
  renderStats(); renderControls()
  const list = filtered(), main = document.getElementById("main")
  main.replaceChildren(list.length===0 ? h("div",{class:"card empty"},"조건에 맞는 프로젝트가 없습니다. 필터나 검색어를 바꿔 보세요.")
    : state.view==="cards" ? cards(list) : state.view==="timeline" ? timeline(list) : table(list))
}

const saved = localStorage.getItem("pms-theme")
if (saved ? saved==="dark" : matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.classList.add("dark")
document.getElementById("theme").onclick = () => {
  const dark = document.documentElement.classList.toggle("dark"); localStorage.setItem("pms-theme", dark?"dark":"light")
}
render()
</script>
</body>
</html>
`

await fs.writeFile(OUT, html, "utf8")
const kb = Math.round((await fs.stat(OUT)).size / 1024)
console.log(`만들었습니다: ${OUT} (${kb} KB, 프로젝트 ${projects.length}개)`)
