import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon, ExternalLinkIcon, PencilIcon } from "lucide-react"

import { ProjectFormDialog } from "@/components/project-form-dialog"
import { STATUS_META, StatusBadge, StatusIcon } from "@/components/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ProgressMeter } from "@/components/progress-meter"
import { Separator } from "@/components/ui/separator"
import { daysBetween, relativeDay, todayLocal } from "@/lib/date"
import { getProject } from "@/lib/projects"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const project = await getProject(decodeURIComponent(id))
  if (!project) notFound()
  const today = todayLocal()
  const p = project

  const milestones = [...p.milestones].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" render={<Link href="/" />} nativeButton={false}>
          <ArrowLeftIcon data-icon="inline-start" />
          전체 프로젝트
        </Button>
        <ProjectFormDialog
          project={p}
          trigger={
            <Button variant="outline" size="sm">
              <PencilIcon data-icon="inline-start" />
              수정
            </Button>
          }
        />
      </div>

      <header className="relative flex flex-col gap-3 pl-4">
        <span
          aria-hidden
          className={cn("absolute inset-y-0 left-0 w-1 rounded-full", STATUS_META[p.status].accent)}
        />
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={p.status} />
          <Badge variant="outline">{p.category}</Badge>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">{p.name}</h1>
        {p.goal && <p className="text-lg text-muted-foreground">{p.goal}</p>}
      </header>

      <div className="grid gap-4 sm:grid-cols-4">
        <Stat label="시작일" value={p.startedAt} />
        <Stat
          label="최근 작업"
          value={p.lastActivityAt}
          hint={relativeDay(p.lastActivityAt, today)}
        />
        <Stat
          label="작업 기간"
          value={`${daysBetween(p.startedAt, p.lastActivityAt) + 1}일`}
        />
        <Stat
          label="기록"
          value={`세션 ${p.sessions}`}
          hint={p.commits != null ? `커밋 ${p.commits}` : undefined}
        />
      </div>

      <Card>
        <CardHeader>
          <CardDescription>진행률</CardDescription>
          <CardTitle className="tabular-nums">{p.progress}%</CardTitle>
        </CardHeader>
        <CardContent>
          <ProgressMeter value={p.progress} status={p.status} />
        </CardContent>
      </Card>

      {(p.status === "중단" || p.status === "보류") && (
        <Card className="relative">
          <span
            aria-hidden
            className={cn("absolute inset-y-0 left-0 w-1", STATUS_META[p.status].accent)}
          />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <StatusIcon status={p.status} className="size-5" />
              {p.status} 이유
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed">
            {p.stopReason || (
              <span className="text-muted-foreground">
                아직 적지 않았습니다. 수정 버튼에서 추가할 수 있습니다.
              </span>
            )}
          </CardContent>
        </Card>
      )}

      {p.images.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>화면 · 이미지</CardTitle>
            <CardDescription>누르면 원본 크기로 열립니다.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {p.images.map((img) => (
              <figure key={img.src} className="flex flex-col gap-2">
                <a
                  href={img.src}
                  target="_blank"
                  rel="noreferrer"
                  className="overflow-hidden rounded-lg ring-1 ring-foreground/10"
                >
                  <Image
                    src={img.src}
                    alt={img.caption}
                    width={img.width}
                    height={img.height}
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="max-h-[28rem] w-full bg-muted object-contain"
                  />
                </a>
                <figcaption className="text-xs text-muted-foreground">{img.caption}</figcaption>
              </figure>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>요약</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-sm leading-relaxed">
          <p>{p.summary}</p>
          {p.stoppedAt && (
            <>
              <Separator />
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground">
                  {p.status === "완료"
                    ? "마무리"
                    : p.status === "확장중"
                      ? "확장 중인 기능"
                      : p.status === "진행중" || p.status === "검증중"
                      ? "다음 할 일"
                      : "멈춘 지점"}
                </span>
                <p>{p.stoppedAt}</p>
              </div>
            </>
          )}
          {p.statusReason && (
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">상태 판단 근거</span>
              <p>{p.statusReason}</p>
            </div>
          )}
          {p.notes && (
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">메모</span>
              <p className="whitespace-pre-wrap">{p.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {milestones.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>주요 기록</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-3">
              {milestones.map((m, i) => (
                <li key={i} className="grid grid-cols-[6.5rem_1fr] gap-3 text-sm">
                  <span className="tabular-nums text-muted-foreground">{m.date}</span>
                  <span>{m.title}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {p.techStack.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>기술 스택</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {p.techStack.map((t) => (
                <Badge key={t} variant="secondary">
                  {t}
                </Badge>
              ))}
            </CardContent>
          </Card>
        )}
        {(p.paths.length > 0 || p.links.length > 0) && (
          <Card>
            <CardHeader>
              <CardTitle>위치</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              {p.paths.map((path) => (
                <code key={path} className="font-mono text-xs break-all text-muted-foreground">
                  {path}
                </code>
              ))}
              {p.links.map((l) => (
                <a
                  key={l.url}
                  href={l.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
                >
                  {l.label}
                  <ExternalLinkIcon className="size-3.5" />
                </a>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="tabular-nums">{value}</CardTitle>
        {hint && <CardDescription>{hint}</CardDescription>}
      </CardHeader>
    </Card>
  )
}
