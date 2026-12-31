import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

/**
 * 메모(notes)가 "# 제목"으로 시작하면 사용 설명서로 보고 카드로 그립니다.
 *   ## 소제목   - 항목   1. 순서   나머지 줄은 문단
 */
export function isGuide(notes: string) {
  return notes.trimStart().startsWith("# ")
}

type Block =
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
type Section = { heading: string; blocks: Block[] }

function parse(notes: string) {
  let title = ""
  const sections: Section[] = []
  let cur: Section = { heading: "", blocks: [] }
  const push = (kind: "ul" | "ol", text: string) => {
    const last = cur.blocks.at(-1)
    if (last && last.kind === kind) last.items.push(text)
    else cur.blocks.push({ kind, items: [text] })
  }
  for (const raw of notes.split("\n")) {
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith("## ")) {
      if (cur.heading || cur.blocks.length) sections.push(cur)
      cur = { heading: line.slice(3), blocks: [] }
    } else if (line.startsWith("# ")) title = line.slice(2)
    else if (line.startsWith("- ")) push("ul", line.slice(2))
    else if (/^\d+\.\s/.test(line)) push("ol", line.replace(/^\d+\.\s/, ""))
    else cur.blocks.push({ kind: "p", text: line })
  }
  if (cur.heading || cur.blocks.length) sections.push(cur)
  return { title, sections }
}

export function GuideCard({ notes }: { notes: string }) {
  const { title, sections } = parse(notes)
  return (
    <Card aria-labelledby="guide-title">
      <CardHeader>
        <CardTitle>
          <h2 id="guide-title">{title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 text-sm leading-relaxed">
        {sections.map((s, i) => (
          <section key={`${i}-${s.heading}`} className="flex flex-col gap-2">
            {s.heading && (
              <h3 className="font-semibold text-foreground">{s.heading}</h3>
            )}
            {s.blocks.map((b, j) =>
              b.kind === "p" ? (
                <p key={j} className="text-muted-foreground">
                  {b.text}
                </p>
              ) : b.kind === "ul" ? (
                <ul key={j} className="flex list-disc flex-col gap-1 pl-5">
                  {b.items.map((t, k) => (
                    <li key={k}>{t}</li>
                  ))}
                </ul>
              ) : (
                <ol key={j} className="flex list-decimal flex-col gap-1.5 pl-5">
                  {b.items.map((t, k) => (
                    <li key={k}>{t}</li>
                  ))}
                </ol>
              )
            )}
          </section>
        ))}
      </CardContent>
    </Card>
  )
}
