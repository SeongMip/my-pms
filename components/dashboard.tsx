"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { PlusIcon, SearchIcon } from "lucide-react"

import { ProjectFormDialog } from "@/components/project-form-dialog"
import { ProgressMeter } from "@/components/progress-meter"
import { STATUS_META, StatusBadge, StatusIcon } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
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
import { daysBetween, relativeDay } from "@/lib/date"
import { cn } from "@/lib/utils"
import {
  STATUS_GROUPS,
  STATUS_LABEL,
  STATUSES,
  TRACKING_START,
  matchesStatus,
  type Project,
  type Status,
} from "@/lib/types"

const ALL = "전체"

export function Dashboard({
  projects,
  today,
}: {
  projects: Project[]
  today: string
}) {
  const [status, setStatus] = React.useState<string>(ALL)
  const [category, setCategory] = React.useState<string>(ALL)
  const [query, setQuery] = React.useState("")

  const categories = React.useMemo(
    () => [ALL, ...Array.from(new Set(projects.map((p) => p.category))).sort()],
    [projects]
  )

  const counts = React.useMemo(() => {
    const c = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<Status, number>
    for (const p of projects) c[p.status]++
    return c
  }, [projects])

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects.filter((p) => {
      if (status !== ALL && !matchesStatus(status, p.status)) return false
      if (category !== ALL && p.category !== category) return false
      if (!q) return true
      return [p.name, p.summary, p.goal, p.category, ...p.techStack, ...p.paths]
        .join(" ")
        .toLowerCase()
        .includes(q)
    })
  }, [projects, status, category, query])

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">내 프로젝트</h1>
          <p className="text-sm text-muted-foreground">
            2026년 11월부터 진행한 프로젝트 {projects.length}개 · 중단한 것까지 모두
          </p>
        </div>
        <ProjectFormDialog
          trigger={
            <Button>
              <PlusIcon data-icon="inline-start" />
              새 프로젝트
            </Button>
          }
        />
      </header>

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
                className={cn("absolute inset-x-0 top-0 h-1", STATUS_META[s].accent)}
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

      <Tabs defaultValue="cards" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="cards">카드</TabsTrigger>
            <TabsTrigger value="timeline">타임라인</TabsTrigger>
            <TabsTrigger value="table">표</TabsTrigger>
          </TabsList>
          <div className="flex flex-wrap items-center gap-2">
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
                placeholder="이름, 기술, 경로 검색"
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
              <CardGrid projects={filtered} today={today} />
            </TabsContent>
            <TabsContent value="timeline">
              <Timeline projects={filtered} today={today} />
            </TabsContent>
            <TabsContent value="table">
              <ProjectTable projects={filtered} today={today} />
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  )
}

function CardGrid({ projects, today }: { projects: Project[]; today: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p) => (
        <Link key={p.id} href={`/projects/${p.id}`} className="flex">
          <Card className="relative flex w-full flex-col transition-shadow hover:ring-2 hover:ring-ring/30">
            {p.images[0] && (
              <Image
                src={p.images[0].src}
                alt={p.images[0].caption}
                width={p.images[0].width}
                height={p.images[0].height}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="aspect-video w-full object-cover object-top"
              />
            )}
            <span
              aria-hidden
              className={cn("absolute inset-y-0 left-0 w-1", STATUS_META[p.status].accent)}
            />
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardDescription>{p.category}</CardDescription>
                <StatusBadge status={p.status} />
              </div>
              <CardTitle>{p.name}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-3">
              <p className="line-clamp-3 text-sm text-muted-foreground">{p.summary}</p>
              {(p.status === "진행중" || p.status === "검증중" || p.status === "확장중") &&
                p.stoppedAt && (
                <p className="line-clamp-2 text-sm">
                  <span className="text-muted-foreground">다음: </span>
                  {p.stoppedAt}
                </p>
              )}
              {(p.status === "중단" || p.status === "보류") && (
                <p className="line-clamp-3 text-sm">
                  <span className={cn("font-medium", STATUS_META[p.status].text)}>
                    {p.status} 이유:{" "}
                  </span>
                  {p.stopReason || "아직 적지 않았습니다."}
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

function Timeline({ projects, today }: { projects: Project[]; today: string }) {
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

  const sorted = [...projects].sort((a, b) => a.startedAt.localeCompare(b.startedAt))

  return (
    <Card>
      <CardContent className="flex flex-col gap-1 overflow-x-auto">
        <div className="grid min-w-[640px] grid-cols-[minmax(140px,220px)_1fr] gap-x-4">
          <div />
          <div className="relative mb-2 h-5 text-xs text-muted-foreground">
            {ticks.map((t) => (
              <span key={t.label} className="absolute" style={{ left: `${t.left}%` }}>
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
                  href={`/projects/${p.id}`}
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
                    href={`/projects/${p.id}`}
                    title={`${p.name} · ${p.startedAt} ~ ${p.lastActivityAt} · ${p.status}`}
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

function ProjectTable({ projects, today }: { projects: Project[]; today: string }) {
  return (
    <Card>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>이름</TableHead>
              <TableHead>상태</TableHead>
              <TableHead>분류</TableHead>
              <TableHead>시작</TableHead>
              <TableHead>최근 작업</TableHead>
              <TableHead className="text-right">진행률</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">
                  <Link href={`/projects/${p.id}`} className="hover:underline">
                    {p.name}
                  </Link>
                </TableCell>
                <TableCell>
                  <StatusBadge status={p.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">{p.category}</TableCell>
                <TableCell className="tabular-nums">{p.startedAt}</TableCell>
                <TableCell className="tabular-nums">
                  {p.lastActivityAt}{" "}
                  <span className="text-muted-foreground">
                    ({relativeDay(p.lastActivityAt, today)})
                  </span>
                </TableCell>
                <TableCell>
                  <div className="ml-auto flex w-40 items-center gap-2">
                    <ProgressMeter value={p.progress} status={p.status} />
                    <span className="w-10 text-right tabular-nums">{p.progress}%</span>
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
