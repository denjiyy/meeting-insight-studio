import Fuse from "fuse.js"

import { formatDay } from "@/lib/dates"
import type { WorkspaceData } from "@/types"

export type SearchEntryType = "meeting" | "task" | "decision" | "risk" | "event" | "transcript"

export interface SearchEntry {
  type: SearchEntryType
  id: string
  title: string
  subtitle: string
  keywords: string
  route: string
}

/** Flatten the workspace into search entries (including transcript lines). */
export function buildSearchIndex(data: WorkspaceData): SearchEntry[] {
  const personName = (id: string) => data.people.find((p) => p.id === id)?.name ?? ""
  const meetingTitle = (id: string | null) =>
    id ? (data.meetings.find((m) => m.id === id)?.title ?? "") : ""

  const entries: SearchEntry[] = []

  for (const m of data.meetings) {
    entries.push({
      type: "meeting",
      id: m.id,
      title: m.title,
      subtitle: `${formatDay(m.date)} · ${m.attendeeIds.length} attendees`,
      keywords: [...m.tags, m.location].join(" "),
      route: `/app/meetings/${m.id}`,
    })
    for (const sec of m.sections) {
      for (const seg of sec.segments) {
        entries.push({
          type: "transcript",
          id: seg.id,
          title: seg.text,
          subtitle: `${personName(seg.speakerId)} · ${m.title}`,
          keywords: sec.title,
          route: `/app/meetings/${m.id}?segment=${seg.id}`,
        })
      }
    }
  }

  for (const t of data.tasks) {
    entries.push({
      type: "task",
      id: t.id,
      title: t.title,
      subtitle: `${personName(t.assigneeId)} · ${t.status.replace("-", " ")}`,
      keywords: [...t.labels, t.priority, t.description].join(" "),
      route: `/app/tasks?task=${t.id}`,
    })
  }

  for (const d of data.decisions) {
    entries.push({
      type: "decision",
      id: d.id,
      title: d.title,
      subtitle: `${personName(d.ownerId)} · ${meetingTitle(d.meetingId) || "No meeting"}`,
      keywords: d.detail,
      route: `/app/decisions?decision=${d.id}`,
    })
  }

  for (const r of data.risks) {
    entries.push({
      type: "risk",
      id: r.id,
      title: r.title,
      subtitle: `${r.status} · owned by ${personName(r.ownerId)}`,
      keywords: r.detail,
      route: `/app/risks?risk=${r.id}`,
    })
  }

  for (const e of data.events) {
    entries.push({
      type: "event",
      id: e.id,
      title: e.title,
      subtitle: `${formatDay(e.date)} · ${e.startTime}`,
      keywords: e.kind,
      route: "/app/calendar",
    })
  }

  return entries
}

export function createSearcher(entries: SearchEntry[]): Fuse<SearchEntry> {
  return new Fuse(entries, {
    keys: [
      { name: "title", weight: 0.6 },
      { name: "subtitle", weight: 0.25 },
      { name: "keywords", weight: 0.15 },
    ],
    threshold: 0.38,
    ignoreLocation: true,
    minMatchCharLength: 2,
  })
}
