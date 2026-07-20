import { CircleAlert, CircleCheck, CircleDashed, CircleDot, CircleEllipsis, Eye } from "lucide-react"

import {
  DECISION_STATUS_META,
  IMPACT_META,
  RISK_STATUS_META,
  TASK_PRIORITY_META,
  TASK_STATUS_META,
} from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { DecisionStatus, ImpactLevel, RiskStatus, TaskPriority, TaskStatus } from "@/types"

export function PriorityBadge({ priority, className }: { priority: TaskPriority; className?: string }) {
  const meta = TASK_PRIORITY_META[priority]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-px text-[10.5px] font-medium",
        meta.className,
        className,
      )}
    >
      {priority === "urgent" && <CircleAlert className="size-3" aria-hidden />}
      {meta.label}
    </span>
  )
}

const STATUS_ICONS: Record<TaskStatus, React.ComponentType<{ className?: string }>> = {
  backlog: CircleDashed,
  todo: CircleDot,
  "in-progress": CircleEllipsis,
  review: Eye,
  done: CircleCheck,
}

const STATUS_COLORS: Record<TaskStatus, string> = {
  backlog: "text-muted-foreground",
  todo: "text-chart-1",
  "in-progress": "text-[oklch(0.55_0.11_75)] dark:text-status-warning",
  review: "text-chart-5",
  done: "text-success",
}

export function TaskStatusIcon({ status, className }: { status: TaskStatus; className?: string }) {
  const Icon = STATUS_ICONS[status]
  return <Icon className={cn("size-3.5", STATUS_COLORS[status], className)} aria-hidden />
}

export function TaskStatusBadge({ status, className }: { status: TaskStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs text-muted-foreground", className)}>
      <TaskStatusIcon status={status} />
      {TASK_STATUS_META[status].label}
    </span>
  )
}

export function DecisionStatusBadge({ status, className }: { status: DecisionStatus; className?: string }) {
  const meta = DECISION_STATUS_META[status]
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-px text-[10.5px] font-medium",
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  )
}

export function ImpactDot({ impact, className }: { impact: ImpactLevel; className?: string }) {
  const meta = IMPACT_META[impact]
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs", meta.className, className)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {meta.label}
    </span>
  )
}

const RISK_STATUS_STYLE: Record<RiskStatus, string> = {
  open: "border-status-critical/35 bg-status-critical/10 text-status-critical dark:text-[oklch(0.72_0.16_25)]",
  mitigating:
    "border-status-warning/45 bg-status-warning/12 text-[oklch(0.52_0.11_75)] dark:text-status-warning",
  resolved: "border-status-good/35 bg-status-good/10 text-success",
}

export function RiskStatusBadge({ status, className }: { status: RiskStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-px text-[10.5px] font-medium",
        RISK_STATUS_STYLE[status],
        className,
      )}
    >
      {RISK_STATUS_META[status].label}
    </span>
  )
}

export function TagChip({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-border/70 bg-secondary/60 px-2 py-px text-[10.5px] font-medium text-muted-foreground",
        className,
      )}
    >
      {label}
    </span>
  )
}
