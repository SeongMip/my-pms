import {
  CircleCheckIcon,
  CirclePauseIcon,
  CirclePlusIcon,
  CirclePlayIcon,
  CircleStopIcon,
  FlaskConicalIcon,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { STATUS_LABEL, type Status } from "@/lib/types"
import { cn } from "@/lib/utils"

type StatusMeta = {
  icon: LucideIcon
  /** 아이콘·점 색 */
  text: string
  /** 배지 테두리·옅은 바탕 */
  badge: string
  /** 카드 윗줄 같은 굵은 색 띠 */
  accent: string
  /** 타임라인 막대. 중단·보류는 빗금을 더해 색약에서도 구분되게 함 */
  bar: string
}

export const STATUS_META: Record<Status, StatusMeta> = {
  진행중: {
    icon: CirclePlayIcon,
    text: "text-status-active",
    badge: "border-status-active/50 bg-status-active/15",
    accent: "bg-status-active",
    bar: "bg-status-active",
  },
  검증중: {
    icon: FlaskConicalIcon,
    text: "text-status-verify",
    badge: "border-status-verify/50 bg-status-verify/15",
    accent: "bg-status-verify",
    bar: "bg-status-verify",
  },
  완료: {
    icon: CircleCheckIcon,
    text: "text-status-done",
    badge: "border-status-done/50 bg-status-done/15",
    accent: "bg-status-done",
    bar: "bg-status-done",
  },
  확장중: {
    icon: CirclePlusIcon,
    text: "text-status-done",
    badge: "border-status-done/50 bg-status-done/15",
    accent: "bg-status-done",
    bar: "bg-status-done",
  },
  보류: {
    icon: CirclePauseIcon,
    text: "text-status-hold",
    badge: "border-status-hold/50 bg-status-hold/15",
    accent: "bg-status-hold",
    bar: "bg-status-hold bg-[repeating-linear-gradient(135deg,transparent_0_5px,rgb(0_0_0/0.28)_5px_8px)]",
  },
  중단: {
    icon: CircleStopIcon,
    text: "text-status-stopped",
    badge: "border-status-stopped/50 bg-status-stopped/15",
    accent: "bg-status-stopped",
    bar: "bg-status-stopped bg-[repeating-linear-gradient(45deg,transparent_0_5px,rgb(0_0_0/0.32)_5px_8px)]",
  },
}

export function StatusIcon({
  status,
  className,
}: {
  status: Status
  className?: string
}) {
  const { icon: Icon, text } = STATUS_META[status]
  return <Icon aria-hidden className={cn(text, className)} />
}

export function StatusBadge({ status }: { status: Status }) {
  const { icon: Icon, text, badge } = STATUS_META[status]
  return (
    <Badge variant="outline" className={badge}>
      <Icon data-icon="inline-start" className={text} />
      {STATUS_LABEL[status]}
    </Badge>
  )
}
