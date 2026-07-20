import { useMemo, useState } from "react"
import { motion } from "framer-motion"
import { AudioLines, LayoutGrid, List, Plus, Search } from "lucide-react"
import { useNavigate } from "react-router"

import { PageHeader } from "@/components/layout/page-header"
import { TagChip } from "@/components/shared/badges"
import { EmptyState } from "@/components/shared/empty-state"
import { PageTransition, staggerContainer } from "@/components/shared/page-transition"
import { AvatarStack } from "@/components/shared/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useFakeLoading } from "@/hooks/use-fake-loading"
import { MEETING_TAGS } from "@/lib/constants"
import { formatDay, formatDuration, formatTimeRange } from "@/lib/dates"
import { toDate } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import { useSettings } from "@/store/settings-context"
import { MeetingCard } from "./meeting-card"

type StatusFilter = "all" | "processed" | "scheduled"

export function MeetingsPage() {
  const { data } = useData()
  const { t } = useSettings()
  const { setMeetingDialogOpen } = useOverlays()
  const navigate = useNavigate()
  const loading = useFakeLoading("meetings")

  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [tag, setTag] = useState<string | null>(null)
  const [view, setView] = useState<"grid" | "list">("grid")

  const meetings = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...data.meetings]
      .filter((m) => (status === "all" ? true : m.status === status))
      .filter((m) => (tag ? m.tags.includes(tag) : true))
      .filter((m) => (q ? `${m.title} ${m.location} ${m.tags.join(" ")}`.toLowerCase().includes(q) : true))
      .sort((a, b) => toDate(b.date, b.startTime).getTime() - toDate(a.date, a.startTime).getTime())
  }, [data.meetings, query, status, tag])

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <PageHeader
          title={t("nav.meetings")}
          description={t("pageDesc.meetings")}
          actions={
            <Button onClick={() => setMeetingDialogOpen(true)} className="glow-primary">
              <Plus className="size-4" /> {t("common.newMeeting")}
            </Button>
          }
        />

        {/* Toolbar */}
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter meetings…"
              className="h-8 pl-8"
              aria-label="Filter meetings"
            />
          </div>
          <Tabs value={status} onValueChange={(v) => setStatus(v as StatusFilter)}>
            <TabsList className="h-8">
              <TabsTrigger value="all" className="text-xs">
                All
              </TabsTrigger>
              <TabsTrigger value="processed" className="text-xs">
                Processed
              </TabsTrigger>
              <TabsTrigger value="scheduled" className="text-xs">
                Scheduled
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex flex-wrap gap-1">
            {MEETING_TAGS.map((tg) => (
              <button
                key={tg}
                type="button"
                aria-pressed={tag === tg}
                onClick={() => setTag(tag === tg ? null : tg)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  tag === tg
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:bg-accent",
                )}
              >
                {tg}
              </button>
            ))}
          </div>
          <div className="ml-auto">
            <ToggleGroup
              type="single"
              value={view}
              onValueChange={(v) => v && setView(v as "grid" | "list")}
              variant="outline"
              size="sm"
            >
              <ToggleGroupItem value="grid" aria-label="Grid view">
                <LayoutGrid className="size-3.5" />
              </ToggleGroupItem>
              <ToggleGroupItem value="list" aria-label="List view">
                <List className="size-3.5" />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border/70 bg-card p-4">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="mt-3 h-5 w-3/4" />
                <Skeleton className="mt-2 h-3 w-24" />
                <div className="mt-5 flex justify-between">
                  <div className="flex -space-x-1.5">
                    {Array.from({ length: 3 }).map((_, j) => (
                      <Skeleton key={j} className="size-6 rounded-full" />
                    ))}
                  </div>
                  <Skeleton className="h-4 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : meetings.length === 0 ? (
          <EmptyState
            icon={AudioLines}
            title="No meetings match"
            description="Try clearing the filters, or capture a new conversation to see it processed here."
            actionLabel={t("common.newMeeting")}
            onAction={() => setMeetingDialogOpen(true)}
          />
        ) : view === "grid" ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {meetings.map((m) => (
              <MeetingCard key={m.id} meeting={m} />
            ))}
          </motion.div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border/70 bg-card card-float">
            <ul className="divide-y divide-border/60">
              {meetings.map((m, i) => {
                const attendees = data.people.filter((p) => m.attendeeIds.includes(p.id))
                return (
                  <motion.li
                    key={m.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03, duration: 0.3 }}
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/app/meetings/${m.id}`)}
                      className="flex w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-accent/50"
                    >
                      <span className="w-24 shrink-0 text-xs font-medium text-muted-foreground">
                        {formatDay(m.date)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-medium">{m.title}</span>
                        <span className="block text-xs text-muted-foreground">
                          {formatTimeRange(m.date, m.startTime, m.durationMin)} · {formatDuration(m.durationMin)}
                        </span>
                      </span>
                      {m.status === "scheduled" && (
                        <Badge variant="secondary" className="hidden text-[10px] sm:inline-flex">
                          Scheduled
                        </Badge>
                      )}
                      <span className="hidden gap-1 md:flex">
                        {m.tags.slice(0, 2).map((tg) => (
                          <TagChip key={tg} label={tg} />
                        ))}
                      </span>
                      <AvatarStack people={attendees} max={3} className="hidden sm:flex" />
                    </button>
                  </motion.li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
    </PageTransition>
  )
}
