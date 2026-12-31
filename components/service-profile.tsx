import {
  CheckIcon,
  DatabaseIcon,
  MonitorIcon,
  ServerIcon,
  SmartphoneIcon,
  type LucideIcon,
} from "lucide-react"

import { imageUrl } from "@/lib/image-url"
import {
  ARCHITECTURE_FIELDS,
  type Architecture,
  type Project,
} from "@/lib/types"
import { cn } from "@/lib/utils"

const ARCH_ICON: Record<keyof Architecture, LucideIcon> = {
  frontend: MonitorIcon,
  backend: ServerIcon,
  db: DatabaseIcon,
  mobile: SmartphoneIcon,
}

/** "없음", "해당 없음", 빈 값은 흐리게 보여 줍니다. */
export function isEmptyValue(value: string) {
  const v = value.trim()
  return v === "" || v === "없음" || v === "해당 없음"
}

/** 주요 고객 · 주요 기능 · 아키텍처를 한 덩어리로 보여 줍니다. */
export function ServiceProfile({ project: p }: { project: Project }) {
  return (
    <div className="flex flex-col divide-y">
      <Row label="주요 고객">
        {p.customers.length > 0 ? (
          <ul className="flex flex-col gap-1.5">
            {p.customers.map((c, i) => (
              <li key={`${i}-${c}`} className="flex gap-2.5">
                <span
                  aria-hidden
                  className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-foreground/40"
                />
                {c}
              </li>
            ))}
          </ul>
        ) : (
          <Missing />
        )}
      </Row>

      <Row label="주요 기능">
        {p.features.length > 0 ? (
          <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {p.features.map((f, i) => {
              const planned = /\((예정|계획)\)$/.test(f)
              return (
                <li key={`${i}-${f}`} className="flex gap-2">
                  <CheckIcon
                    aria-hidden
                    className={cn(
                      "mt-[0.2em] size-4 shrink-0",
                      planned ? "text-muted-foreground/60" : "text-status-done"
                    )}
                  />
                  <span className={cn(planned && "text-muted-foreground")}>
                    {f}
                  </span>
                </li>
              )
            })}
          </ul>
        ) : (
          <Missing />
        )}
      </Row>

      <Row label="아키텍처">
        {p.architectureImage ? (
          <ArchitectureImage project={p} />
        ) : (
          <ArchitectureText project={p} />
        )}
      </Row>
    </div>
  )
}

/** 구성도 이미지. 화면 읽기 도구에는 네 칸 내용을 글로 알려 줍니다. */
function ArchitectureImage({ project: p }: { project: Project }) {
  const src = imageUrl(p.architectureImage)
  const alt = [
    `${p.name} 시스템 구성도.`,
    ...ARCHITECTURE_FIELDS.map(
      ({ key, label }) => `${label}: ${p.architecture[key] || "없음"}.`
    ),
    p.architectureNote,
  ]
    .filter(Boolean)
    .join(" ")
  return (
    // 좁은 화면에서는 그림을 줄이지 않고 옆으로 밀어 봅니다.
    <a
      href={src}
      target="_blank"
      rel="noreferrer"
      className="block overflow-x-auto rounded-xl ring-1 ring-foreground/10 transition-shadow hover:ring-2 hover:ring-ring/40"
    >
      {/* SVG 그림이라 크기 변환 없이 그대로 보여 줍니다. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="block h-auto w-full min-w-[600px] bg-white"
      />
      <span className="sr-only">(새 창에서 크게 보기)</span>
    </a>
  )
}

function ArchitectureText({ project: p }: { project: Project }) {
  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {ARCHITECTURE_FIELDS.map(({ key, label }) => {
          const Icon = ARCH_ICON[key]
          const value = p.architecture[key] ?? ""
          const empty = isEmptyValue(value)
          return (
            <div
              key={key}
              className="flex items-start gap-3 rounded-lg bg-muted/50 px-3 py-2.5"
            >
              <Icon
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
              <div className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd
                  className={cn("break-keep", empty && "text-muted-foreground")}
                >
                  {value.trim() || "아직 적지 않음"}
                </dd>
              </div>
            </div>
          )
        })}
      </dl>
      {p.architectureNote && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          {p.architectureNote}
        </p>
      )}
    </div>
  )
}

function Row({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <section className="grid gap-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[6rem_1fr] sm:gap-4">
      <h3 className="text-sm font-medium text-muted-foreground">{label}</h3>
      <div className="text-sm leading-relaxed">{children}</div>
    </section>
  )
}

function Missing() {
  return (
    <span className="text-muted-foreground">
      정리된 내용이 없습니다.
    </span>
  )
}
