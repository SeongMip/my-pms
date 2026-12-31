import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Dashboard } from "@/components/dashboard"
import { todayLocal } from "@/lib/date"
import { getProjects } from "@/lib/projects"
import { TOPICS, getTopic, splitByTopic } from "@/lib/topics"

// 미리 만들어 둔 페이지를 보여 주고, 5분마다 DB 내용으로 새로 만듭니다.
export const revalidate = 300

export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const topic = getTopic((await params).slug)
  if (!topic) return {}
  return { title: `${topic.title} 프로젝트`, description: topic.description }
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const topic = getTopic((await params).slug)
  if (!topic) notFound()
  const { featured, others } = splitByTopic(await getProjects(), topic)
  return (
    <Dashboard
      projects={featured}
      others={others}
      today={todayLocal()}
      heading={`${topic.title} 프로젝트 ${featured.length}개`}
      description={topic.description}
      topicSlug={topic.slug}
    />
  )
}
