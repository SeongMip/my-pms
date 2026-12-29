import { Dashboard } from "@/components/dashboard"
import { todayLocal } from "@/lib/date"
import { getProjects } from "@/lib/projects"

export const dynamic = "force-dynamic"

export default async function Page() {
  const projects = await getProjects()
  return <Dashboard projects={projects} today={todayLocal()} />
}
