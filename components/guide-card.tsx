import { imageUrl } from "@/lib/image-url"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

/**
 * 메모(notes)가 "# 제목"으로 시작하면 설명 카드로 보고 그립니다. "# "가 여러 번 나오면 카드도 여러 장입니다.
 *   ## 소제목   - 항목   1. 순서   | 표 | 칸 |   @영상 경로 | 설명   나머지 줄은 문단
 */
export function isGuide(notes: string) {
  return notes.trimStart().startsWith("# ")
}

type Block =
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "table"; rows: string[][] }
  | { kind: "video"; src: string; caption: string }
type Section = { heading: string; blocks: Block[] }
type Guide = { title: string; sections: Section[] }

function parse(notes: string): Guide[] {
  const guides: Guide[] = []
  let guide: Guide | null = null
  let cur: Section = { heading: "", blocks: [] }
  const flush = () => {
    if (guide && (cur.heading || cur.blocks.length)) guide.sections.push(cur)
    cur = { heading: "", blocks: [] }
  }
  let sawBlank = false
  const add = (b: Block) => {
    const last = sawBlank ? undefined : cur.blocks.at(-1)
    sawBlank = false
    if (b.kind === "ul" && last?.kind === "ul") last.items.push(...b.items)
    else if (b.kind === "ol" && last?.kind === "ol") last.items.push(...b.items)
    else if (b.kind === "table" && last?.kind === "table")
      last.rows.push(...b.rows)
    else cur.blocks.push(b)
  }
  for (const raw of notes.split("\n")) {
    const line = raw.trim()
    if (!line) {
      sawBlank = true
      continue
    }
    if (line.startsWith("# ")) {
      flush()
      guide = { title: line.slice(2), sections: [] }
      guides.push(guide)
    } else if (line.startsWith("## ")) {
      flush()
      cur.heading = line.slice(3)
    } else if (line.startsWith("@영상 ")) {
      const rest = line.slice(4)
      const bar = rest.indexOf("|")
      add({
        kind: "video",
        src: (bar < 0 ? rest : rest.slice(0, bar)).trim(),
        caption: bar < 0 ? "" : rest.slice(bar + 1).trim(),
      })
    } else if (line.startsWith("|")) {
      const cells = line
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((t) => t.trim())
      if (!cells.every((c) => /^:?-+:?$/.test(c)))
        add({ kind: "table", rows: [cells] })
    } else if (line.startsWith("- "))
      add({ kind: "ul", items: [line.slice(2)] })
    else if (/^\d+\.\s/.test(line))
      add({ kind: "ol", items: [line.replace(/^\d+\.\s/, "")] })
    else add({ kind: "p", text: line })
  }
  flush()
  return guides
}

function BlockView({ b }: { b: Block }) {
  switch (b.kind) {
    case "video":
      return (
        <figure className="flex flex-col gap-2">
          <video
            src={imageUrl(b.src)}
            controls
            aria-label={b.caption || "사용 방법 영상"}
            playsInline
            muted
            preload="metadata"
            className="max-h-[70vh] w-full rounded-lg bg-black object-contain ring-1 ring-foreground/10"
          />
          {b.caption && (
            <figcaption className="text-xs text-muted-foreground">
              {b.caption}
            </figcaption>
          )}
        </figure>
      )
    case "p":
      return <p className="text-muted-foreground">{b.text}</p>
    case "ul":
      return (
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {b.items.map((t, k) => (
            <li key={k}>{t}</li>
          ))}
        </ul>
      )
    case "ol":
      return (
        <ol className="flex list-decimal flex-col gap-1.5 pl-5">
          {b.items.map((t, k) => (
            <li key={k}>{t}</li>
          ))}
        </ol>
      )
    case "table": {
      const [head, ...body] = b.rows
      return (
        <div className="overflow-x-auto rounded-lg ring-1 ring-foreground/10">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-muted/60">
              <tr>
                {head.map((c, k) => (
                  <th
                    key={k}
                    className="px-3 py-2 font-medium whitespace-nowrap"
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((r, k) => (
                <tr key={k} className="border-t border-foreground/10">
                  {r.map((c, m) => (
                    <td
                      key={m}
                      className={
                        m === 0
                          ? "px-3 py-1.5 font-mono whitespace-nowrap"
                          : m === 1
                            ? "px-3 py-1.5 font-mono whitespace-nowrap text-muted-foreground"
                            : "px-3 py-1.5"
                      }
                    >
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }
  }
}

export function GuideCards({ notes }: { notes: string }) {
  return parse(notes).map((g, i) => (
    <Card key={i} aria-labelledby={`guide-title-${i}`}>
      <CardHeader>
        <CardTitle>
          <h2 id={`guide-title-${i}`}>{g.title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 text-sm leading-relaxed">
        {g.sections.map((s, j) => (
          <section key={`${j}-${s.heading}`} className="flex flex-col gap-2">
            {s.heading && (
              <h3 className="font-semibold text-foreground">{s.heading}</h3>
            )}
            {s.blocks.map((b, k) => (
              <BlockView key={k} b={b} />
            ))}
          </section>
        ))}
      </CardContent>
    </Card>
  ))
}
