import type { Project } from "@/lib/types"

/**
 * 포트폴리오 주제. 주제마다 /t/<slug> 페이지가 생기고, 그 링크만 따로 보낼 수 있습니다.
 * 한 프로젝트가 여러 주제에 들어갈 수 있으며, ids 순서대로 보여 줍니다(대표작을 앞에).
 */
export type Topic = {
  slug: string
  title: string
  description: string
  ids: string[]
}

export const TOPICS: Topic[] = [
  {
    slug: "healthcare",
    title: "디지털 헬스케어·재활",
    description:
      "어르신 돌봄, 간호 보조, 재활 운동처럼 몸과 건강을 돕는 서비스와 기기를 만든 프로젝트입니다.",
    ids: [
      "emg-hand-rehab",
      "nochiwon-pickup",
      "urine-monitor",
      "eonggeojuchum",
      "rehab-coach",
      "tongwon-rehab",
      "rehab-motion",
      "ilsimdongche",
      "body-relay",
      "cheonggi-baekgi",
      "myeongnang-undonghoe",
    ],
  },
  {
    slug: "embedded",
    title: "임베디드·하드웨어",
    description:
      "센서와 마이크로컨트롤러(ESP32, STM32, nRF52)로 기기를 움직이는 펌웨어와 시제품 프로젝트입니다.",
    ids: [
      "emg-hand-rehab",
      "smart-actuator-node",
      "urine-monitor",
      "embedded-efficiency",
    ],
  },
  {
    slug: "web",
    title: "웹 서비스 개발",
    description:
      "화면부터 서버와 DB까지 만들고 배포한 웹 서비스와 앱 프로젝트입니다.",
    ids: [
      "all-of-life",
      "nochiwon-pickup",
      "eonggeojuchum",
      "interior",
      "my-app-diary",
      "my-pms",
      "rehab-coach",
    ],
  },
]

export function getTopic(slug: string) {
  return TOPICS.find((t) => t.slug === slug)
}

/** 주제에 든 프로젝트(정한 순서)와 나머지 프로젝트로 나눕니다. */
export function splitByTopic(projects: Project[], topic: Topic) {
  const byId = new Map(projects.map((p) => [p.id, p]))
  const featured = topic.ids.flatMap((id) => byId.get(id) ?? [])
  const inTopic = new Set(topic.ids)
  const others = projects.filter((p) => !inTopic.has(p.id))
  return { featured, others }
}
