import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Dashboard } from "@/components/dashboard"
import { todayLocal } from "@/lib/date"
import { getProjects } from "@/lib/projects"
import { getTopic, splitByTopic } from "@/lib/topics"

export const dynamic = "force-dynamic"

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
