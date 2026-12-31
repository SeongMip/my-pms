"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getTopic } from "@/lib/topics"

/**
 * 주제 페이지에서 들어왔으면(?t=주제) 그 주제로 돌아갑니다.
 * 주소의 ?t= 값은 브라우저에서 읽어, 상세 페이지 자체는 미리 만들어 둘 수 있게 합니다.
 */
export function BackLink() {
  const t = useSearchParams().get("t")
  const topic = t ? getTopic(t) : undefined
  return (
    <Button
      variant="ghost"
      size="sm"
      render={<Link href={topic ? `/t/${topic.slug}` : "/"} />}
      nativeButton={false}
    >
      <ArrowLeftIcon data-icon="inline-start" />
      {topic ? topic.title : "전체 프로젝트"}
    </Button>
  )
}

/** 미리 만든 페이지에 들어가는 기본 모양 (?t= 를 읽기 전) */
export function BackLinkFallback() {
  return (
    <Button
      variant="ghost"
      size="sm"
      render={<Link href="/" />}
      nativeButton={false}
    >
      <ArrowLeftIcon data-icon="inline-start" />
      전체 프로젝트
    </Button>
  )
}
