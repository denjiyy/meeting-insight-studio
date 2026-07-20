import {
  AudioLines,
  CalendarDays,
  ChartGantt,
  ChartNoAxesColumn,
  Scale,
  Settings,
  ShieldAlert,
  SquareKanban,
  type LucideIcon,
} from "lucide-react"

import type { TranslationKey } from "@/lib/i18n"

export interface NavItem {
  key: string
  labelKey: TranslationKey
  path: string
  icon: LucideIcon
  /** Two-key sequence shortcut, e.g. "g m". */
  shortcut: string
}

export const NAV_ITEMS: NavItem[] = [
  { key: "meetings", labelKey: "nav.meetings", path: "/app/meetings", icon: AudioLines, shortcut: "g m" },
  { key: "tasks", labelKey: "nav.tasks", path: "/app/tasks", icon: SquareKanban, shortcut: "g t" },
  { key: "decisions", labelKey: "nav.decisions", path: "/app/decisions", icon: Scale, shortcut: "g d" },
  { key: "risks", labelKey: "nav.risks", path: "/app/risks", icon: ShieldAlert, shortcut: "g r" },
  { key: "timeline", labelKey: "nav.timeline", path: "/app/timeline", icon: ChartGantt, shortcut: "g l" },
  { key: "analytics", labelKey: "nav.analytics", path: "/app/analytics", icon: ChartNoAxesColumn, shortcut: "g a" },
  { key: "calendar", labelKey: "nav.calendar", path: "/app/calendar", icon: CalendarDays, shortcut: "g c" },
  { key: "settings", labelKey: "nav.settings", path: "/app/settings", icon: Settings, shortcut: "g s" },
]
