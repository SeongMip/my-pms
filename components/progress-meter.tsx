"use client"

import { Progress as ProgressPrimitive } from "@base-ui/react/progress"

import { STATUS_META } from "@/components/status-badge"
import { ProgressIndicator, ProgressTrack } from "@/components/ui/progress"
import type { Status } from "@/lib/types"
import { cn } from "@/lib/utils"

/** 진행률 막대. 색은 프로젝트의 현재 상태 색(진행중 파랑, 완료 초록…)을 따릅니다. */
export function ProgressMeter({
  value,
  status,
  className,
}: {
  value: number
  status: Status
  className?: string
}) {
  return (
    <ProgressPrimitive.Root
      value={value}
      aria-label={`진행률 ${value}% (${status})`}
      className={cn("flex w-full", className)}
    >
      <ProgressTrack>
        <ProgressIndicator className={STATUS_META[status].accent} />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  )
}
