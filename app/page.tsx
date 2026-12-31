import { Dashboard } from "@/components/dashboard"
import { todayLocal } from "@/lib/date"
import { getProjects } from "@/lib/projects"

// 미리 만들어 둔 페이지를 보여 주고, 5분마다 DB 내용으로 새로 만듭니다.
export const revalidate = 300

export default async function Page() {
  const projects = await getProjects()
  return (
    <Dashboard
      projects={projects}
      today={todayLocal()}
      heading="내 프로젝트"
      description={`2026년 11월부터 진행한 프로젝트 ${projects.length}개입니다. 위에서 주제를 고르면 그 분야 프로젝트만 모아 볼 수 있습니다.`}
    />
  )
}
