import type { EventKind } from "@/types"

/** Unified calendar item: meetings and standalone events share one shape. */
export interface CalItem {
  /** Drag id: "m:<meetingId>" or "e:<eventId>". */
  key: string
  title: string
  date: string
  startTime: string
  durationMin: number
  colorSlot: number
  kind: EventKind
  meetingId: string | null
  eventId: string | null
}

export function startMinutes(item: CalItem): number {
  const [h = 0, m = 0] = item.startTime.split(":").map(Number)
  return h * 60 + m
}

export function minutesToTime(min: number): string {
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
}
