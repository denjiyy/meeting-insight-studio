/** Shared domain model for the whole workspace. */

export type ID = string

export interface Person {
  id: ID
  name: string
  role: string
  initials: string
  /** Fixed categorical chart slot (1–8). Color follows the person everywhere. */
  colorSlot: number
  isSelf?: boolean
}

export interface SegmentComment {
  id: ID
  authorId: ID
  text: string
  createdAt: string
}

export interface TranscriptSegment {
  id: ID
  speakerId: ID
  /** Offset from meeting start, in seconds. */
  atSec: number
  text: string
  highlighted: boolean
  comments: SegmentComment[]
}

export interface TranscriptSection {
  id: ID
  title: string
  segments: TranscriptSegment[]
}

export type MeetingStatus = "processed" | "scheduled"

export interface Meeting {
  id: ID
  title: string
  /** yyyy-MM-dd */
  date: string
  /** HH:mm (24h) */
  startTime: string
  durationMin: number
  status: MeetingStatus
  attendeeIds: ID[]
  tags: string[]
  colorSlot: number
  location: string
  notes: string
  sections: TranscriptSection[]
  createdAt: string
}

export const TASK_STATUSES = ["backlog", "todo", "in-progress", "review", "done"] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const TASK_PRIORITIES = ["urgent", "high", "medium", "low"] as const
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

export interface Task {
  id: ID
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assigneeId: ID
  /** yyyy-MM-dd or null */
  dueDate: string | null
  labels: string[]
  meetingId: ID | null
  /** Sort position inside its column. */
  order: number
  createdAt: string
  completedAt: string | null
}

export const DECISION_STATUSES = ["adopted", "pending", "revisited"] as const
export type DecisionStatus = (typeof DECISION_STATUSES)[number]

export const IMPACT_LEVELS = ["high", "medium", "low"] as const
export type ImpactLevel = (typeof IMPACT_LEVELS)[number]

export interface Decision {
  id: ID
  title: string
  detail: string
  meetingId: ID | null
  date: string
  ownerId: ID
  status: DecisionStatus
  impact: ImpactLevel
}

export const RISK_STATUSES = ["open", "mitigating", "resolved"] as const
export type RiskStatus = (typeof RISK_STATUSES)[number]

export interface Risk {
  id: ID
  title: string
  detail: string
  meetingId: ID | null
  /** 1–5 */
  likelihood: number
  /** 1–5 */
  impact: number
  status: RiskStatus
  ownerId: ID
  createdAt: string
}

export const EVENT_KINDS = ["meeting", "focus", "external"] as const
export type EventKind = (typeof EVENT_KINDS)[number]

export interface CalendarEvent {
  id: ID
  title: string
  date: string
  startTime: string
  durationMin: number
  kind: EventKind
  colorSlot: number
  /** Set when the event mirrors a meeting; moving it reschedules the meeting. */
  meetingId: ID | null
}

export interface WorkspaceData {
  people: Person[]
  meetings: Meeting[]
  tasks: Task[]
  decisions: Decision[]
  risks: Risk[]
  /** Standalone events only — meeting events are derived. */
  events: CalendarEvent[]
}

export type NotificationKind = "mention" | "task" | "meeting" | "digest"

export interface AppNotification {
  id: ID
  title: string
  body: string
  createdAt: string
  read: boolean
  kind: NotificationKind
}

/* ----- "AI" insights, derived deterministically from transcript text ----- */

export interface InsightItem {
  id: string
  text: string
  speakerId: ID
  atSec: number
  segmentId: ID
  sectionId: ID
}

export type InsightSeverity = "low" | "medium" | "high"

export interface RiskInsight extends InsightItem {
  severity: InsightSeverity
}

export interface MeetingInsights {
  summary: string
  decisions: InsightItem[]
  risks: RiskInsight[]
  actions: InsightItem[]
  nextSteps: string[]
  topics: string[]
  /** 0–100 */
  riskScore: number
  wordsBySpeaker: Record<ID, number>
  totalWords: number
}

/* ----------------------------- Settings ----------------------------- */

export const ACCENTS = ["clay", "terracotta", "amber", "sage", "teal", "plum", "rose"] as const
export type Accent = (typeof ACCENTS)[number]

export const LANGUAGES = ["en", "es"] as const
export type Language = (typeof LANGUAGES)[number]

export type ThemeMode = "light" | "dark" | "system"
export type Density = "comfortable" | "compact"

export interface NotificationPrefs {
  demoFeed: boolean
  mentions: boolean
  digest: boolean
  sound: boolean
}

export interface Settings {
  theme: ThemeMode
  accent: Accent
  density: Density
  reducedMotion: boolean
  language: Language
  notifications: NotificationPrefs
  profile: { name: string; role: string }
  bannerDismissed: boolean
  sidebarCollapsed: boolean
}
