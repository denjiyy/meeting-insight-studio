import { addMinutes, format, isToday, isTomorrow, isYesterday, parse, parseISO } from "date-fns"

/** Combine a yyyy-MM-dd date and HH:mm time into a Date. */
export function toDate(date: string, time = "00:00"): Date {
  return parse(`${date} ${time}`, "yyyy-MM-dd HH:mm", new Date())
}

export function isoDay(d: Date): string {
  return format(d, "yyyy-MM-dd")
}

export function formatDay(date: string): string {
  const d = parseISO(date)
  if (isToday(d)) return "Today"
  if (isTomorrow(d)) return "Tomorrow"
  if (isYesterday(d)) return "Yesterday"
  return format(d, "EEE, MMM d")
}

export function formatTimeRange(date: string, startTime: string, durationMin: number): string {
  const start = toDate(date, startTime)
  const end = addMinutes(start, durationMin)
  return `${format(start, "h:mm a")} – ${format(end, "h:mm a")}`
}

export function formatDuration(min: number): string {
  if (min < 60) return `${min}m`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

/** Seconds offset → m:ss or h:mm:ss timestamp. */
export function formatClock(sec: number): string {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = Math.floor(sec % 60)
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m)
  return h > 0 ? `${h}:${mm}:${String(s).padStart(2, "0")}` : `${mm}:${String(s).padStart(2, "0")}`
}
