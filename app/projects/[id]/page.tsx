import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  ExternalLinkIcon,
  GlobeIcon,
  CodeXmlIcon,
} from "lucide-react"

import { ServiceProfile } from "@/components/service-profile"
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
import { daysBetween, formatPeriod, relativeDay, todayLocal } from "@/lib/date"
import { getProject } from "@/lib/projects"
import { getTopic } from "@/lib/topics"
import { isLiveLink } from "@/lib/types"
import { imageUrl } from "@/lib/image-url"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ t?: string | string[] }>
}) {
  const { id } = await params
  const { t } = await searchParams
  // 주제 페이지에서 들어왔으면 그 주제로 돌아갑니다.
  const topic = typeof t === "string" ? getTopic(t) : undefined
  const project = await getProject(decodeURIComponent(id))
  if (!project) notFound()
  const today = todayLocal()
  const p = project

  const live = p.links.filter(isLiveLink)
  const github = p.links.filter((l) => /github\.com/.test(l.url))
  const otherLinks = p.links.filter(
    (l) => !live.includes(l) && !github.includes(l)
  )

  const milestones = [...p.milestones].sort((a, b) =>
    b.date.localeCompare(a.date)
  )

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div>
        <Button
          variant="ghost"
          size="sm"
          render={<Link href={topic ? `/t/${topic.slug}` : "/"} />}
          nativeButton={false}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          {topic ? topic.title : "전체 프로젝트"}
        </Button>
      </div>

      <header className="relative flex flex-col gap-3 pl-4">
        <span
          aria-hidden
          className={cn(
            "absolute inset-y-0 left-0 w-1 rounded-full",
            STATUS_META[p.status].accent
          )}
        />
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={p.status} />
          <Badge variant="outline">{p.category}</Badge>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          {p.name}
        </h1>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <CalendarDaysIcon aria-hidden className="size-4" />
          <span className="font-medium text-foreground">개발 기간</span>
          <span className="tabular-nums">
            {formatPeriod(p.startedAt, p.lastActivityAt)}
          </span>
          <span aria-hidden>·</span>
          <span className="tabular-nums">
            {daysBetween(p.startedAt, p.lastActivityAt) + 1}일
            {(p.status === "진행중" ||
              p.status === "검증중" ||
              p.status === "확장중") &&
              " (진행 중)"}
          </span>
        </p>
        {github.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {github.map((l) => (
              <Button
                key={l.url}
                variant="outline"
                size="sm"
                render={<a href={l.url} target="_blank" rel="noreferrer" />}
                nativeButton={false}
              >
                <CodeXmlIcon data-icon="inline-start" />
                {l.label}
              </Button>
            ))}
          </div>
        )}
      </header>

      <section aria-labelledby="overview-title" className="flex flex-col gap-2">
        <h2
          id="overview-title"
          className="text-sm font-medium text-muted-foreground"
        >
          서비스 개요
        </h2>
        <p className="max-w-[65ch] text-base leading-8 break-keep sm:text-lg">
          {p.overview || p.summary}
        </p>
      </section>

      {(p.images.length > 0 || live.length > 0) && (
        <Card aria-labelledby="screens-title">
          <CardHeader>
            <CardTitle>
              <h2 id="screens-title">화면</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {live.length > 0 && (
              <div className="flex flex-col gap-3 rounded-xl bg-primary/10 p-4 ring-1 ring-primary/30 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <GlobeIcon
                    aria-hidden
                    className="size-5 shrink-0 text-primary"
                  />
                  <p className="text-sm">
                    <span className="font-semibold">배포된 서비스</span>
                    <span className="text-muted-foreground">
                      {" "}
                      · 지금 바로 써 볼 수 있습니다.
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {live.map((l) => (
                    <Button
                      key={l.url}
                      size="lg"
                      className="w-full sm:w-auto"
                      render={
                        <a href={l.url} target="_blank" rel="noreferrer" />
                      }
                      nativeButton={false}
                    >
                      {l.label}
                      <ExternalLinkIcon data-icon="inline-end" />
                    </Button>
                  ))}
                </div>
              </div>
            )}
            {p.images.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {p.images.map((img) => (
                  <figure key={img.src} className="flex flex-col gap-2">
                    <div className="overflow-hidden rounded-lg ring-1 ring-foreground/10">
                      <Image
                        src={imageUrl(img.src)}
                        alt={img.caption}
                        width={img.width}
                        height={img.height}
                        sizes="(min-width: 640px) 50vw, 100vw"
                        className="max-h-[28rem] w-full bg-muted object-contain"
                      />
                    </div>
                    <figcaption className="text-xs text-muted-foreground">
                      {img.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card aria-labelledby="profile-title">
        <CardHeader>
          <CardTitle>
            <h2 id="profile-title">서비스 소개</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ServiceProfile project={p} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>진행 현황</CardTitle>
          {p.goal && <CardDescription>목표: {p.goal}</CardDescription>}
        </CardHeader>
        <CardContent className="flex flex-col gap-5 text-sm leading-relaxed">
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-muted-foreground">진행률</span>
              <span className="text-xl font-semibold tabular-nums">
                {p.progress}%
              </span>
            </div>
            <ProgressMeter value={p.progress} status={p.status} />
          </div>
          <dl className="grid grid-cols-3 gap-3 rounded-lg bg-muted/50 p-3">
            <Fact
              label="최근 작업"
              value={relativeDay(p.lastActivityAt, today)}
            />
            <Fact label="대화 세션" value={`${p.sessions}개`} />
            <Fact
              label="커밋"
              value={p.commits != null ? `${p.commits}개` : "없음"}
            />
          </dl>
          {p.stoppedAt && (
            <div className="flex flex-col gap-1">
              <span className="font-medium">
                {p.status === "완료"
                  ? "마무리"
                  : p.status === "확장중"
                    ? "확장 중인 기능"
                    : p.status === "진행중" || p.status === "검증중"
                      ? "다음 할 일"
                      : "멈춘 지점"}
              </span>
              <p className="text-muted-foreground">{p.stoppedAt}</p>
            </div>
          )}
          {p.statusReason && (
            <div className="flex flex-col gap-1">
              <span className="font-medium">상태 판단 근거</span>
              <p className="text-muted-foreground">{p.statusReason}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {(p.status === "중단" || p.status === "보류") && (
        <Card className="relative">
          <span
            aria-hidden
            className={cn(
              "absolute inset-y-0 left-0 w-1",
              STATUS_META[p.status].accent
            )}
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
                정리된 내용이 없습니다.
              </span>
            )}
          </CardContent>
        </Card>
      )}

      {((p.overview && p.summary) || p.notes) && (
        <Card>
          <CardHeader>
            <CardTitle>진행 메모</CardTitle>
            <CardDescription>개발 배경과 진행 방식</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm leading-relaxed">
            {p.overview && p.summary && <p>{p.summary}</p>}
            {p.notes && (
              <>
                {p.overview && p.summary && <Separator />}
                <p className="whitespace-pre-wrap">{p.notes}</p>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {milestones.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>주요 기록</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-3">
              {milestones.map((m, i) => (
                <li
                  key={i}
                  className="grid grid-cols-[6.5rem_1fr] gap-3 text-sm"
                >
                  <span className="text-muted-foreground tabular-nums">
                    {m.date}
                  </span>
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
        {otherLinks.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>관련 링크</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              {otherLinks.map((l) => (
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

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  )
}
