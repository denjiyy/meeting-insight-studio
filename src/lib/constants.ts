import type { Accent, DecisionStatus, EventKind, ImpactLevel, RiskStatus, TaskPriority, TaskStatus } from "@/types"

/** Chart slot n → CSS var. Fixed order — never re-sorted or cycled past 8. */
export function chartColor(slot: number): string {
  const clamped = ((slot - 1) % 8) + 1
  return `var(--chart-${clamped})`
}

export const TASK_STATUS_META: Record<TaskStatus, { label: string; hint: string }> = {
  backlog: { label: "Backlog", hint: "Not scheduled yet" },
  todo: { label: "To do", hint: "Ready to pick up" },
  "in-progress": { label: "In progress", hint: "Being worked on" },
  review: { label: "In review", hint: "Waiting on feedback" },
  done: { label: "Done", hint: "Shipped and verified" },
}

export const TASK_PRIORITY_META: Record<
  TaskPriority,
  { label: string; rank: number; className: string }
> = {
  urgent: {
    label: "Urgent",
    rank: 0,
    className:
      "border-status-critical/35 bg-status-critical/12 text-status-critical dark:text-[oklch(0.72_0.16_25)]",
  },
  high: {
    label: "High",
    rank: 1,
    className:
      "border-status-serious/40 bg-status-serious/12 text-[oklch(0.55_0.14_45)] dark:text-status-serious",
  },
  medium: {
    label: "Medium",
    rank: 2,
    className: "border-chart-1/35 bg-chart-1/10 text-chart-1",
  },
  low: {
    label: "Low",
    rank: 3,
    className: "border-border bg-muted text-muted-foreground",
  },
}

export const DECISION_STATUS_META: Record<DecisionStatus, { label: string; className: string }> = {
  adopted: { label: "Adopted", className: "border-status-good/35 bg-status-good/10 text-success" },
  pending: {
    label: "Pending",
    className:
      "border-status-warning/45 bg-status-warning/12 text-[oklch(0.52_0.11_75)] dark:text-status-warning",
  },
  revisited: { label: "Revisited", className: "border-chart-5/35 bg-chart-5/10 text-chart-5" },
}

export const IMPACT_META: Record<ImpactLevel, { label: string; className: string }> = {
  high: { label: "High impact", className: "text-status-critical" },
  medium: { label: "Medium impact", className: "text-[oklch(0.52_0.11_75)] dark:text-status-warning" },
  low: { label: "Low impact", className: "text-muted-foreground" },
}

export const RISK_STATUS_META: Record<RiskStatus, { label: string }> = {
  open: { label: "Open" },
  mitigating: { label: "Mitigating" },
  resolved: { label: "Resolved" },
}

export const EVENT_KIND_META: Record<EventKind, { label: string }> = {
  meeting: { label: "Meeting" },
  focus: { label: "Focus block" },
  external: { label: "External" },
}

export const MEETING_TAGS = [
  "product",
  "engineering",
  "design",
  "growth",
  "customer",
  "ops",
  "leadership",
] as const

export const TASK_LABELS = ["product", "engineering", "design", "growth", "ops", "docs"] as const

export const ACCENT_META: Record<Accent, { label: string; swatch: string }> = {
  clay: { label: "Clay", swatch: "oklch(0.575 0.135 42)" },
  terracotta: { label: "Terracotta", swatch: "oklch(0.565 0.15 32)" },
  amber: { label: "Amber", swatch: "oklch(0.59 0.115 66)" },
  sage: { label: "Sage", swatch: "oklch(0.52 0.072 140)" },
  teal: { label: "Teal", swatch: "oklch(0.55 0.082 202)" },
  plum: { label: "Plum", swatch: "oklch(0.5 0.115 352)" },
  rose: { label: "Rose", swatch: "oklch(0.575 0.135 16)" },
}

export const WORKSPACE_NAME = "Lumina Labs"
export const APP_NAME = "Meeting Insight Studio"
