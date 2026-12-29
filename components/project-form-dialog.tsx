"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import {
  createProject,
  updateProject,
  type ProjectInput,
} from "@/app/actions"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { STATUS_LABEL, STATUSES, isDone, type Project, type Status } from "@/lib/types"

function toInput(p?: Project): ProjectInput {
  const today = new Date().toISOString().slice(0, 10)
  return {
    name: p?.name ?? "",
    category: p?.category ?? "",
    summary: p?.summary ?? "",
    goal: p?.goal ?? "",
    status: p?.status ?? "진행중",
    progress: p?.progress ?? 0,
    stoppedAt: p?.stoppedAt ?? "",
    stopReason: p?.stopReason ?? "",
    notes: p?.notes ?? "",
    techStack: p?.techStack.join(", ") ?? "",
    startedAt: p?.startedAt ?? today,
    lastActivityAt: p?.lastActivityAt ?? today,
  }
}

export function ProjectFormDialog({
  project,
  trigger,
}: {
  project?: Project
  trigger: React.ReactElement
}) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [form, setForm] = React.useState<ProjectInput>(() => toInput(project))
  const [error, setError] = React.useState<string | null>(null)
  const [pending, startTransition] = React.useTransition()

  function set<K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function onOpenChange(next: boolean) {
    if (next) {
      setForm(toInput(project))
      setError(null)
    }
    setOpen(next)
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const result = project
        ? await updateProject(project.id, form)
        : await createProject(form)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setOpen(false)
      if (!project) router.push(`/projects/${result.id}`)
      else router.refresh()
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>{project ? "프로젝트 수정" : "새 프로젝트"}</DialogTitle>
            <DialogDescription>
              저장하면 Supabase DB에 바로 기록됩니다.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field data-invalid={error && !form.name.trim() ? true : undefined}>
              <FieldLabel htmlFor="name">이름</FieldLabel>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                aria-invalid={error && !form.name.trim() ? true : undefined}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel>상태</FieldLabel>
                <Select
                  items={STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))}
                  value={form.status}
                  onValueChange={(v) => {
                    set("status", v as Status)
                    if (isDone(v as Status)) set("progress", 100)
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {STATUS_LABEL[s]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="progress">진행률 (%)</FieldLabel>
                <Input
                  id="progress"
                  type="number"
                  min={0}
                  max={100}
                  value={form.progress}
                  onChange={(e) => set("progress", Number(e.target.value))}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="category">분류</FieldLabel>
                <Input
                  id="category"
                  value={form.category}
                  onChange={(e) => set("category", e.target.value)}
                  placeholder="웹앱, 임베디드…"
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="startedAt">시작일</FieldLabel>
                <Input
                  id="startedAt"
                  type="date"
                  value={form.startedAt}
                  onChange={(e) => set("startedAt", e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="lastActivityAt">최근 작업일</FieldLabel>
                <Input
                  id="lastActivityAt"
                  type="date"
                  value={form.lastActivityAt}
                  onChange={(e) => set("lastActivityAt", e.target.value)}
                />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="goal">목표 (한 줄)</FieldLabel>
              <Input
                id="goal"
                value={form.goal}
                onChange={(e) => set("goal", e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="summary">요약</FieldLabel>
              <Textarea
                id="summary"
                value={form.summary}
                onChange={(e) => set("summary", e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="stoppedAt">멈춘 지점 / 다음 할 일</FieldLabel>
              <Textarea
                id="stoppedAt"
                value={form.stoppedAt}
                onChange={(e) => set("stoppedAt", e.target.value)}
              />
            </Field>
            {(form.status === "중단" || form.status === "보류") && (
              <Field>
                <FieldLabel htmlFor="stopReason">{form.status} 이유</FieldLabel>
                <Textarea
                  id="stopReason"
                  value={form.stopReason}
                  onChange={(e) => set("stopReason", e.target.value)}
                />
              </Field>
            )}
            <Field>
              <FieldLabel htmlFor="techStack">기술 스택 (쉼표로 구분)</FieldLabel>
              <Input
                id="techStack"
                value={form.techStack}
                onChange={(e) => set("techStack", e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="notes">메모</FieldLabel>
              <Textarea
                id="notes"
                value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
              />
            </Field>
            {error && <FieldError>{error}</FieldError>}
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "저장 중…" : "저장"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
