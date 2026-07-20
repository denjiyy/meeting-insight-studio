import { useMemo, useState } from "react"
import { addDays, addMonths, format, isSameMonth, parseISO, subDays, subMonths } from "date-fns"
import { CalendarPlus, ChevronLeft, ChevronRight } from "lucide-react"
import { useNavigate } from "react-router"
import { toast } from "sonner"

import { PageHeader } from "@/components/layout/page-header"
import { PageTransition } from "@/components/shared/page-transition"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EVENT_KIND_META } from "@/lib/constants"
import { formatDay, isoDay } from "@/lib/dates"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import { useSettings } from "@/store/settings-context"
import type { CalItem } from "./calendar-types"
import { MonthView } from "./month-view"
import { TimeGridView } from "./time-grid-view"

type ViewMode = "month" | "week" | "day"

const KIND_DOT: Record<string, string> = {
  meeting: "var(--chart-1)",
  focus: "var(--chart-2)",
  external: "var(--chart-6)",
}

export function CalendarPage() {
  const { data, updateItem } = useData()
  const { t } = useSettings()
  const { openEventDialog } = useOverlays()
  const navigate = useNavigate()

  const [view, setView] = useState<ViewMode>("month")
  const [anchor, setAnchor] = useState(() => new Date())

  // Unify meetings + events into one draggable item list.
  const items = useMemo<CalItem[]>(() => {
    const meetingItems = data.meetings.map<CalItem>((m) => ({
      key: `m:${m.id}`,
      title: m.title,
      date: m.date,
      startTime: m.startTime,
      durationMin: m.durationMin,
      colorSlot: m.colorSlot,
      kind: "meeting",
      meetingId: m.id,
      eventId: null,
    }))
    const eventItems = data.events.map<CalItem>((e) => ({
      key: `e:${e.id}`,
      title: e.title,
      date: e.date,
      startTime: e.startTime,
      durationMin: e.durationMin,
      colorSlot: e.colorSlot,
      kind: e.kind,
      meetingId: null,
      eventId: e.id,
    }))
    return [...meetingItems, ...eventItems]
  }, [data.meetings, data.events])

  const moveItem = (item: CalItem, date: string, startTime?: string) => {
    if (item.meetingId) {
      updateItem(
        "meetings",
        item.meetingId,
        startTime ? { date, startTime } : { date },
        "Reschedule meeting",
      )
    } else if (item.eventId) {
      updateItem("events", item.eventId, startTime ? { date, startTime } : { date }, "Move event")
    }
    toast(`Moved to ${formatDay(date)}`, {
      description: startTime ? `${item.title} · ${startTime}` : item.title,
    })
  }

  const openItem = (item: CalItem) => {
    if (item.meetingId) navigate(`/app/meetings/${item.meetingId}`)
    else if (item.eventId) openEventDialog({}, item.eventId)
  }

  const goPrev = () =>
    setAnchor((a) => (view === "month" ? subMonths(a, 1) : view === "week" ? subDays(a, 7) : subDays(a, 1)))
  const goNext = () =>
    setAnchor((a) => (view === "month" ? addMonths(a, 1) : view === "week" ? addDays(a, 7) : addDays(a, 1)))

  const title =
    view === "month"
      ? format(anchor, "MMMM yyyy")
      : view === "day"
        ? format(anchor, "EEEE, MMMM d")
        : `Week of ${format(anchor, "MMM d, yyyy")}`

  // Upcoming list (next 6 items from today).
  const upcoming = useMemo(() => {
    const today = isoDay(new Date())
    return items
      .filter((item) => item.date >= today)
      .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
      .slice(0, 6)
  }, [items])

  const monthCount = items.filter((item) => isSameMonth(parseISO(item.date), anchor)).length

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <PageHeader
          title={t("nav.calendar")}
          description={t("pageDesc.calendar")}
          actions={
            <Button onClick={() => openEventDialog({ date: isoDay(anchor) })} className="glow-primary">
              <CalendarPlus className="size-4" /> {t("common.newEvent")}
            </Button>
          }
        />

        {/* Controls */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon-sm" aria-label="Previous" onClick={goPrev}>
              <ChevronLeft className="size-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setAnchor(new Date())}>
              {t("common.today")}
            </Button>
            <Button variant="outline" size="icon-sm" aria-label="Next" onClick={goNext}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
          <h2 className="ml-1 font-sans text-sm font-semibold tabular-nums">{title}</h2>
          <span className="hidden text-xs text-muted-foreground sm:inline">· {monthCount} this month</span>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden items-center gap-2.5 sm:flex">
              {Object.entries(EVENT_KIND_META).map(([kind, meta]) => (
                <span key={kind} className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <span className="size-2 rounded-full" style={{ background: KIND_DOT[kind] }} aria-hidden />
                  {meta.label}
                </span>
              ))}
            </div>
            <Tabs value={view} onValueChange={(v) => setView(v as ViewMode)}>
              <TabsList className="h-8">
                <TabsTrigger value="month" className="text-xs">
                  Month
                </TabsTrigger>
                <TabsTrigger value="week" className="text-xs">
                  Week
                </TabsTrigger>
                <TabsTrigger value="day" className="text-xs">
                  Day
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
          <div className="min-w-0">
            {view === "month" ? (
              <MonthView
                anchor={anchor}
                items={items}
                onMove={(item, date) => moveItem(item, date)}
                onOpen={openItem}
                onCreate={(date) => openEventDialog({ date })}
              />
            ) : (
              <TimeGridView
                anchor={anchor}
                mode={view}
                items={items}
                onMove={(item, date, startTime) => moveItem(item, date, startTime)}
                onOpen={openItem}
                onCreate={(date, minutes) => {
                  const h = Math.floor(minutes / 60)
                  const m = minutes % 60
                  openEventDialog({ date, startTime: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}` })
                }}
              />
            )}
          </div>

          {/* Upcoming rail */}
          <aside className="hidden lg:block">
            <div className="rounded-xl border border-border/70 bg-card p-3 card-float">
              <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Up next
              </p>
              <ul className="space-y-1">
                {upcoming.map((item) => (
                  <li key={item.key}>
                    <button
                      type="button"
                      onClick={() => openItem(item)}
                      className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-accent/60"
                    >
                      <span
                        className="mt-1 size-2 shrink-0 rounded-full"
                        style={{ background: KIND_DOT[item.kind] }}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium">{item.title}</span>
                        <span className="block text-[10.5px] text-muted-foreground">
                          {formatDay(item.date)} · {item.startTime}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
                {upcoming.length === 0 && (
                  <li className="px-2 py-4 text-center text-xs text-muted-foreground">Nothing coming up.</li>
                )}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </PageTransition>
  )
}
