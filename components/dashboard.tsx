"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronDownIcon, GlobeIcon, SearchIcon } from "lucide-react"

import { ProgressMeter } from "@/components/progress-meter"
import { STATUS_META, StatusBadge, StatusIcon } from "@/components/status-badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { TOPICS } from "@/lib/topics"
import { daysBetween, formatPeriod, relativeDay } from "@/lib/date"
import { imageUrl } from "@/lib/image-url"
import { cn } from "@/lib/utils"
import {
  STATUS_GROUPS,
  STATUS_LABEL,
  STATUSES,
  TRACKING_START,
  liveLink,
  matchesStatus,
  type Project,
  type Status,
} from "@/lib/types"

const ALL = "전체"

/** 상세 화면 주소. 주제 페이지에서 들어가면 돌아올 주제를 붙입니다. */
function projectHref(id: string, topicSlug?: string) {
  return `/projects/${id}${topicSlug ? `?t=${topicSlug}` : ""}`
}

export function Dashboard({
  projects,
  today,
  heading,
  description,
  topicSlug,
  others = [],
}: {
  projects: Project[]
  today: string
  heading: string
  description: string
  /** 주제 페이지면 그 주제의 slug */
  topicSlug?: string
  /** 주제 밖 프로젝트. 접힌 영역에 분류별로 보여 줍니다. */
  others?: Project[]
}) {
  const [status, setStatus] = React.useState<string>(ALL)
  const [category, setCategory] = React.useState<string>(ALL)
  const [query, setQuery] = React.useState("")

  const categories = React.useMemo(
    () => [ALL, ...Array.from(new Set(projects.map((p) => p.category))).sort()],
    [projects]
  )

  const counts = React.useMemo(() => {
    const c = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<
      Status,
      number
    >
    for (const p of projects) c[p.status]++
    return c
  }, [projects])

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects.filter((p) => {
      if (status !== ALL && !matchesStatus(status, p.status)) return false
      if (category !== ALL && p.category !== category) return false
      if (!q) return true
      return [
        p.name,
        p.overview,
        p.summary,
        p.goal,
        p.category,
        ...p.customers,
        ...p.features,
        ...Object.values(p.architecture ?? {}),
        ...p.techStack,
        ...p.paths,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    })
  }, [projects, status, category, query])

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="flex flex-col gap-4">
        <TopicNav current={topicSlug} />
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            {heading}
          </h1>
          <p className="max-w-[65ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        </div>
      </header>

      {/* 주제 페이지는 포트폴리오용이라 상태 개수 카드를 빼고 프로젝트부터 보여 줍니다. */}
      {!topicSlug && (
        <section className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {STATUS_GROUPS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(status === s ? ALL : s)}
              className="h-full text-left"
              aria-pressed={status === s}
            >
              <Card
                className={cn(
                  "relative h-full transition-shadow hover:ring-2 hover:ring-ring/30",
                  status === s && "ring-2 ring-ring"
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-0 top-0 h-1",
                    STATUS_META[s].accent
                  )}
                />
                <CardHeader>
                  <CardDescription className="flex items-center gap-1.5">
                    <StatusIcon status={s} className="size-4" />
                    {s}
                  </CardDescription>
                  <CardTitle className="text-3xl tabular-nums">
                    {s === "완료" ? counts.완료 + counts.확장중 : counts[s]}
                  </CardTitle>
                  {s === "완료" && counts.확장중 > 0 && (
                    <CardDescription className="flex items-center gap-1">
                      <StatusIcon status="확장중" className="size-3.5" />
                      그중 확장중 {counts.확장중}
                    </CardDescription>
                  )}
                </CardHeader>
              </Card>
            </button>
          ))}
        </section>
      )}

      <Tabs defaultValue="cards" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="cards">카드</TabsTrigger>
            <TabsTrigger value="timeline">타임라인</TabsTrigger>
            <TabsTrigger value="table">표</TabsTrigger>
          </TabsList>
          <div className="flex flex-wrap items-center gap-2">
            {!topicSlug && (
              <ToggleGroup
                variant="outline"
                size="sm"
                spacing={0}
                value={[status]}
                onValueChange={(v) => setStatus(v[0] ?? ALL)}
              >
                <ToggleGroupItem value={ALL}>{ALL}</ToggleGroupItem>
                {STATUSES.map((s) => (
                  <ToggleGroupItem key={s} value={s}>
                    <StatusIcon status={s} />
                    {s}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            )}
            <Select
              value={category}
              onValueChange={(v) => setCategory(v ?? ALL)}
              items={categories.map((c) => ({
                value: c,
                label: c === ALL ? "모든 분류" : c,
              }))}
            >
              <SelectTrigger size="sm" className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c === ALL ? "모든 분류" : c}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="이름, 기능, 기술 검색"
                aria-label="프로젝트 검색"
                className="h-7 w-52 pl-8"
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyTitle>조건에 맞는 프로젝트가 없습니다</EmptyTitle>
              <EmptyDescription>필터나 검색어를 바꿔 보세요.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <TabsContent value="cards">
              <CardGrid
                projects={filtered}
                today={today}
                topicSlug={topicSlug}
              />
            </TabsContent>
            <TabsContent value="timeline">
              <Timeline
                projects={filtered}
                today={today}
                topicSlug={topicSlug}
              />
            </TabsContent>
            <TabsContent value="table">
              <ProjectTable
                projects={filtered}
                today={today}
                topicSlug={topicSlug}
              />
            </TabsContent>
          </>
        )}
      </Tabs>

      {others.length > 0 && (
        <OtherProjects projects={others} today={today} topicSlug={topicSlug} />
      )}
    </div>
  )
}

function TopicNav({ current }: { current?: string }) {
  const items = [{ slug: undefined, title: "전체" }, ...TOPICS]
  return (
    <nav
      aria-label="주제"
      className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1"
    >
      {items.map((t) => {
        const active = t.slug === current
        return (
          <Link
            key={t.slug ?? "all"}
            href={t.slug ? `/t/${t.slug}` : "/"}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
              active
                ? "border-foreground bg-foreground text-background"
                : "text-muted-foreground hover:border-foreground/40 hover:text-foreground"
            )}
          >
            {t.title}
          </Link>
        )
      })}
    </nav>
  )
}

/** 주제 밖 프로젝트. 처음엔 접혀 있고, 펼치면 분류별로 묶어 보여 줍니다. */
function OtherProjects({
  projects,
  today,
  topicSlug,
}: {
  projects: Project[]
  today: string
  topicSlug?: string
}) {
  const groups = React.useMemo(() => {
    const map = new Map<string, Project[]>()
    for (const p of projects)
      map.set(p.category, [...(map.get(p.category) ?? []), p])
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, "ko"))
  }, [projects])

  return (
    <details className="group rounded-2xl border bg-muted/30">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
        <span className="flex flex-col gap-0.5">
          <span className="font-medium">
            이 주제 밖의 다른 프로젝트 {projects.length}개
          </span>
          <span className="text-sm text-muted-foreground">
            {groups.map(([c, list]) => `${c} ${list.length}`).join(" · ")}
          </span>
        </span>
        <ChevronDownIcon
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="flex flex-col gap-8 border-t px-5 py-6">
        {groups.map(([category, list]) => (
          <section key={category} className="flex flex-col gap-3">
            <h2 className="text-sm font-medium text-muted-foreground">
              {category} <span className="tabular-nums">{list.length}</span>
            </h2>
            <CardGrid projects={list} today={today} topicSlug={topicSlug} />
          </section>
        ))}
      </div>
    </details>
  )
}

function CardGrid({
  projects,
  today,
  topicSlug,
}: {
  projects: Project[]
  today: string
  topicSlug?: string
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p) => (
        <Link key={p.id} href={projectHref(p.id, topicSlug)} className="flex">
          <Card className="relative flex w-full flex-col transition-shadow hover:ring-2 hover:ring-ring/30">
            {p.images[0] && (
              <Image
                src={imageUrl(p.images[0].src)}
                alt={p.images[0].caption}
                width={p.images[0].width}
                height={p.images[0].height}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="aspect-video w-full object-cover object-top"
              />
            )}
            <span
              aria-hidden
              className={cn(
                "absolute inset-y-0 left-0 w-1",
                STATUS_META[p.status].accent
              )}
            />
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardDescription className="flex items-center gap-2">
                  {p.category}
                  {liveLink(p) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-status-done/15 px-2 py-0.5 text-xs font-medium text-status-done">
                      <GlobeIcon aria-hidden className="size-3" />
                      배포됨
                    </span>
                  )}
                </CardDescription>
                <StatusBadge status={p.status} />
              </div>
              <CardTitle className="text-base leading-snug text-balance">
                {p.name}
              </CardTitle>
              <CardDescription className="tabular-nums">
                {formatPeriod(p.startedAt, p.lastActivityAt)}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-3">
              <p className="line-clamp-3 text-sm leading-relaxed break-keep">
                {p.overview || p.summary}
              </p>
              {p.customers.length > 0 && (
                <p className="line-clamp-1 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground/70">고객 </span>
                  {p.customers.join(" · ")}
                </p>
              )}
              {(p.status === "중단" || p.status === "보류") && (
                <p className="mt-auto line-clamp-2 text-xs">
                  <span
                    className={cn("font-medium", STATUS_META[p.status].text)}
                  >
                    {p.status} 이유:{" "}
                  </span>
                  <span className="text-muted-foreground">
                    {p.stopReason || "아직 적지 않았습니다."}
                  </span>
                </p>
              )}
            </CardContent>
            <CardFooter className="flex flex-col items-stretch gap-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>진행률 {p.progress}%</span>
                <span>최근 작업 {relativeDay(p.lastActivityAt, today)}</span>
              </div>
              <ProgressMeter value={p.progress} status={p.status} />
            </CardFooter>
          </Card>
        </Link>
      ))}
    </div>
  )
}

function Timeline({
  projects,
  today,
  topicSlug,
}: {
  projects: Project[]
  today: string
  topicSlug?: string
}) {
  const total = Math.max(1, daysBetween(TRACKING_START, today))
  const pos = (date: string) => {
    const clamped = date < TRACKING_START ? TRACKING_START : date
    return (Math.min(daysBetween(TRACKING_START, clamped), total) / total) * 100
  }

  // 각 달의 1일 위치에 눈금을 그립니다.
  const ticks: { label: string; left: number }[] = []
  const cursor = new Date(TRACKING_START)
  while (cursor.toISOString().slice(0, 10) <= today) {
    const iso = cursor.toISOString().slice(0, 10)
    ticks.push({ label: `${cursor.getMonth() + 1}월`, left: pos(iso) })
    cursor.setMonth(cursor.getMonth() + 1)
  }

  const sorted = [...projects].sort((a, b) =>
    a.startedAt.localeCompare(b.startedAt)
  )

  return (
    <Card>
      <CardContent className="flex flex-col gap-1 overflow-x-auto">
        <div className="grid min-w-[640px] grid-cols-[minmax(140px,220px)_1fr] gap-x-4">
          <div />
          <div className="relative mb-2 h-5 text-xs text-muted-foreground">
            {ticks.map((t) => (
              <span
                key={t.label}
                className="absolute"
                style={{ left: `${t.left}%` }}
              >
                {t.label}
              </span>
            ))}
            <span className="absolute right-0">오늘</span>
          </div>
          {sorted.map((p) => {
            const left = pos(p.startedAt)
            const width = Math.max(pos(p.lastActivityAt) - left, 0.8)
            return (
              <React.Fragment key={p.id}>
                <Link
                  href={projectHref(p.id, topicSlug)}
                  className="truncate py-1.5 text-sm hover:underline"
                  title={p.name}
                >
                  {p.name}
                </Link>
                <div className="relative py-1.5">
                  {ticks.map((t) => (
                    <span
                      key={t.label}
                      className="absolute inset-y-0 w-px bg-border"
                      style={{ left: `${t.left}%` }}
                    />
                  ))}
                  <Link
                    href={projectHref(p.id, topicSlug)}
                    title={`${p.name} · ${p.startedAt} ~ ${p.lastActivityAt} · ${p.status}`}
                    aria-hidden
                    tabIndex={-1}
                    className={cn(
                      "relative block h-5 rounded-sm",
                      STATUS_META[p.status].bar
                    )}
                    style={{ marginLeft: `${left}%`, width: `${width}%` }}
                  />
                </div>
              </React.Fragment>
            )
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
          {STATUSES.map((s) => (
            <span key={s} className="flex items-center gap-1.5">
              <span className={cn("h-3 w-5 rounded-sm", STATUS_META[s].bar)} />
              <StatusIcon status={s} className="size-3.5" />
              {STATUS_LABEL[s]}
            </span>
          ))}
          <span>막대 = 시작일부터 마지막 작업일까지</span>
        </div>
      </CardContent>
    </Card>
  )
}

function ProjectTable({
  projects,
  today,
  topicSlug,
}: {
  projects: Project[]
  today: string
  topicSlug?: string
}) {
  return (
    <Card>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>이름</TableHead>
              <TableHead>상태</TableHead>
              <TableHead>분류</TableHead>
              <TableHead>개발 기간</TableHead>
              <TableHead>최근 작업</TableHead>
              <TableHead className="text-right">진행률</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">
                  <Link
                    href={projectHref(p.id, topicSlug)}
                    className="hover:underline"
                  >
                    {p.name}
                  </Link>
                </TableCell>
                <TableCell>
                  <StatusBadge status={p.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {p.category}
                </TableCell>
                <TableCell className="whitespace-nowrap tabular-nums">
                  {formatPeriod(p.startedAt, p.lastActivityAt)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {relativeDay(p.lastActivityAt, today)}
                </TableCell>
                <TableCell>
                  <div className="ml-auto flex w-40 items-center gap-2">
                    <ProgressMeter value={p.progress} status={p.status} />
                    <span className="w-10 text-right tabular-nums">
                      {p.progress}%
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
