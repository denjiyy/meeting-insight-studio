import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  eachMonthOfInterval,
  eachWeekOfInterval,
  endOfMonth,
  format,
  isToday,
  isWeekend,
  parseISO,
  startOfDay,
  subDays,
} from "date-fns"
import { motion } from "framer-motion"
import { AudioLines, Crosshair, Scale, ShieldAlert, SquareKanban, ZoomIn, ZoomOut } from "lucide-react"
import { useNavigate } from "react-router"

import { PageHeader } from "@/components/layout/page-header"
import { PageTransition } from "@/components/shared/page-transition"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { formatDay } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import { useSettings } from "@/store/settings-context"

const MIN_ZOOM = 14
const MAX_ZOOM = 120

interface LaneItem {
  id: string
  label: string
  date: Date
  /** Bar width in days-equivalent (meetings only). */
  spanDays?: number
  color: string
  sub?: string
  onOpen: () => void
}

function Lane({
  icon: Icon,
  title,
  items,
  rangeStart,
  pxPerDay,
  shape,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  items: LaneItem[]
  rangeStart: Date
  pxPerDay: number
  shape: "bar" | "diamond" | "dot" | "flag"
}) {
  return (
    <div className="relative flex h-14 items-center border-b border-border/50">
      <div className="sticky left-0 z-10 flex h-full w-36 shrink-0 items-center gap-2 border-r border-border/60 bg-background/95 px-3 backdrop-blur">
        <Icon className="size-3.5 text-muted-foreground" aria-hidden />
        <span className="text-xs font-semibold">{title}</span>
        <span className="ml-auto rounded-full bg-muted px-1.5 text-[10px] font-medium tabular-nums text-muted-foreground">
          {items.length}
        </span>
      </div>
      <div className="relative h-full flex-1">
        {items.map((item, i) => {
          const left = differenceInCalendarDays(item.date, rangeStart) * pxPerDay
          const width = item.spanDays ? Math.max(26, item.spanDays * pxPerDay) : undefined
          return (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.02, 0.35), duration: 0.3 }}
                  whileHover={{ scale: shape === "bar" ? 1.03 : 1.35, zIndex: 12 }}
                  onClick={item.onOpen}
                  aria-label={item.label}
                  className={cn(
                    "absolute top-1/2 -translate-y-1/2 outline-none transition-[left,width] duration-300 ease-out focus-visible:ring-2 focus-visible:ring-ring",
                    shape === "bar" &&
                      "flex h-7 items-center overflow-hidden rounded-md px-2 text-[10.5px] font-medium text-white shadow-sm",
                    shape === "diamond" && "size-3 rotate-45 rounded-[2px] ring-2 ring-background",
                    shape === "dot" && "size-3 rounded-full ring-2 ring-background",
                    shape === "flag" && "h-4 w-3 rounded-sm rounded-bl-none ring-2 ring-background",
                  )}
                  style={{
                    left,
                    width,
                    background: item.color,
                  }}
                >
                  {shape === "bar" && width && width > 70 && <span className="truncate">{item.label}</span>}
                </motion.button>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-64">
                <p className="font-medium">{item.label}</p>
                <p className="text-[10px] opacity-80">{item.sub ?? formatDay(format(item.date, "yyyy-MM-dd"))}</p>
              </TooltipContent>
            </Tooltip>
          )
        })}
      </div>
    </div>
  )
}

export function TimelinePage() {
  const { data } = useData()
  const { t } = useSettings()
  const { openTaskDialog } = useOverlays()
  const navigate = useNavigate()
  const [pxPerDay, setPxPerDay] = useState(44)
  const scrollRef = useRef<HTMLDivElement>(null)

  const { rangeStart, rangeEnd, totalDays } = useMemo(() => {
    const dates: Date[] = [
      ...data.meetings.map((m) => parseISO(m.date)),
      ...data.tasks.filter((task) => task.dueDate).map((task) => parseISO(task.dueDate!)),
      ...data.decisions.map((d) => parseISO(d.date)),
      ...data.risks.map((r) => parseISO(r.createdAt)),
    ]
    const now = new Date()
    const min = dates.length ? new Date(Math.min(...dates.map((d) => d.getTime()))) : now
    const max = dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : now
    const start = startOfDay(subDays(min, 5))
    const end = startOfDay(addDays(max, 8))
    return { rangeStart: start, rangeEnd: end, totalDays: differenceInCalendarDays(end, start) + 1 }
  }, [data])

  const scrollToToday = useCallback(
    (smooth = true) => {
      const node = scrollRef.current
      if (!node) return
      const x = differenceInCalendarDays(new Date(), rangeStart) * pxPerDay
      node.scrollTo({ left: x - node.clientWidth / 2 + 144, behavior: smooth ? "smooth" : "auto" })
    },
    [rangeStart, pxPerDay],
  )

  useEffect(() => {
    scrollToToday(false)
    // Center on today only on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Ctrl/⌘ + wheel zoom, anchored on the cursor position.
  const onWheel = useCallback(
    (e: React.WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const node = scrollRef.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      const cursorX = e.clientX - rect.left - 144 + node.scrollLeft
      const dateAtCursor = cursorX / pxPerDay
      const next = Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, pxPerDay * (e.deltaY < 0 ? 1.15 : 0.87))))
      if (next === pxPerDay) return
      setPxPerDay(next)
      requestAnimationFrame(() => {
        node.scrollLeft = dateAtCursor * next - (e.clientX - rect.left - 144)
      })
    },
    [pxPerDay],
  )

  const months = eachMonthOfInterval({ start: rangeStart, end: rangeEnd })
  const days = pxPerDay >= 34 ? eachDayOfInterval({ start: rangeStart, end: rangeEnd }) : []
  const weeks =
    pxPerDay < 34 ? eachWeekOfInterval({ start: rangeStart, end: rangeEnd }, { weekStartsOn: 1 }) : []

  const todayX = differenceInCalendarDays(new Date(), rangeStart) * pxPerDay

  const lanes = useMemo(() => {
    const scoreColor = (score: number) =>
      score >= 15 ? "var(--status-critical)" : score >= 9 ? "var(--status-serious)" : "var(--status-warning)"
    return {
      meetings: data.meetings.map<LaneItem>((m) => ({
        id: m.id,
        label: m.title,
        date: parseISO(m.date),
        spanDays: Math.max(0.55, m.durationMin / 120),
        color: m.status === "scheduled" ? "color-mix(in oklab, var(--chart-1) 55%, var(--muted))" : "var(--chart-1)",
        sub: `${formatDay(m.date)} · ${m.durationMin}m`,
        onOpen: () => navigate(`/app/meetings/${m.id}`),
      })),
      decisions: data.decisions.map<LaneItem>((d) => ({
        id: d.id,
        label: d.title,
        date: parseISO(d.date),
        color: "var(--chart-5)",
        onOpen: () => navigate(`/app/decisions?decision=${d.id}`),
      })),
      tasks: data.tasks
        .filter((task) => task.dueDate)
        .map<LaneItem>((task) => ({
          id: task.id,
          label: task.title,
          date: parseISO(task.dueDate!),
          color: task.status === "done" ? "var(--chart-2)" : "color-mix(in oklab, var(--chart-2) 70%, var(--foreground))",
          sub: `Due ${formatDay(task.dueDate!)} · ${task.status.replace("-", " ")}`,
          onOpen: () => openTaskDialog({}, task.id),
        })),
      risks: data.risks.map<LaneItem>((r) => ({
        id: r.id,
        label: r.title,
        date: parseISO(r.createdAt),
        color: scoreColor(r.likelihood * r.impact),
        sub: `Flagged ${formatDay(format(parseISO(r.createdAt), "yyyy-MM-dd"))}`,
        onOpen: () => navigate(`/app/risks?risk=${r.id}`),
      })),
    }
  }, [data, navigate, openTaskDialog])

  return (
    <PageTransition className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col px-4 pt-6 sm:px-6">
        <PageHeader
          title={t("nav.timeline")}
          description={t("pageDesc.timeline")}
          actions={
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon-sm" aria-label="Zoom out" onClick={() => setPxPerDay((z) => Math.max(MIN_ZOOM, Math.round(z * 0.8)))}>
                <ZoomOut className="size-4" />
              </Button>
              <Slider
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={1}
                value={[pxPerDay]}
                onValueChange={([v]) => v !== undefined && setPxPerDay(v)}
                className="w-28"
                aria-label="Zoom level"
              />
              <Button variant="outline" size="icon-sm" aria-label="Zoom in" onClick={() => setPxPerDay((z) => Math.min(MAX_ZOOM, Math.round(z * 1.25)))}>
                <ZoomIn className="size-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => scrollToToday()}>
                <Crosshair /> {t("common.today")}
              </Button>
            </div>
          }
        />
        <p className="mb-3 -mt-2 text-[11px] text-muted-foreground">
          Tip: hold ⌘/Ctrl and scroll to zoom around the cursor.
        </p>

        <div
          ref={scrollRef}
          onWheel={onWheel}
          className="min-h-0 flex-1 overflow-auto rounded-xl border border-border/70 bg-card card-float"
        >
          <div style={{ width: 144 + totalDays * pxPerDay }} className="relative min-h-full">
            {/* Time header */}
            <div className="sticky top-0 z-20 border-b border-border/70 bg-card/95 backdrop-blur">
              <div className="relative ml-36 h-6">
                {months.map((m) => {
                  const left = Math.max(0, differenceInCalendarDays(m, rangeStart)) * pxPerDay
                  const width =
                    (differenceInCalendarDays(
                      endOfMonth(m) < rangeEnd ? endOfMonth(m) : rangeEnd,
                      m < rangeStart ? rangeStart : m,
                    ) +
                      1) *
                    pxPerDay
                  return (
                    <span
                      key={m.toISOString()}
                      className="absolute top-0 flex h-6 items-center border-r border-border/50 pl-2 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground"
                      style={{ left, width }}
                    >
                      {format(m, "MMMM yyyy")}
                    </span>
                  )
                })}
              </div>
              <div className="relative ml-36 h-6">
                {days.map((d) => {
                  const left = differenceInCalendarDays(d, rangeStart) * pxPerDay
                  const today = isToday(d)
                  return (
                    <span
                      key={d.toISOString()}
                      className={cn(
                        "absolute top-0 flex h-6 w-10 items-center pl-1 text-[10px] tabular-nums",
                        today ? "font-bold text-primary" : "text-muted-foreground/70",
                        isWeekend(d) && !today && "opacity-45",
                      )}
                      style={{ left }}
                    >
                      {format(d, "d")}
                    </span>
                  )
                })}
                {weeks.map((w) => {
                  const left = differenceInCalendarDays(w, rangeStart) * pxPerDay
                  return (
                    <span
                      key={w.toISOString()}
                      className="absolute top-0 flex h-6 items-center pl-1 text-[10px] tabular-nums text-muted-foreground/70"
                      style={{ left }}
                    >
                      {format(w, "MMM d")}
                    </span>
                  )
                })}
              </div>
            </div>

            {/* Full-height grid + today marker span everything below the header */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 top-12 z-0">
              <div className="absolute inset-y-0 left-36 right-0">
                {(pxPerDay >= 34 ? days : weeks).map((d) => (
                  <span
                    key={`grid-${d.toISOString()}`}
                    className="absolute inset-y-0 w-px bg-border/40"
                    style={{ left: differenceInCalendarDays(d, rangeStart) * pxPerDay }}
                  />
                ))}
                <div
                  className="absolute inset-y-0 z-[5] w-px bg-primary transition-[left] duration-300"
                  style={{ left: todayX }}
                >
                  <span className="absolute -left-[5px] top-0 size-[11px] animate-pulse-soft rounded-full bg-primary ring-4 ring-primary/20" />
                </div>
              </div>
            </div>

            {/* Lanes layered on top of the grid */}
            <div className="relative z-10">
              <Lane icon={AudioLines} title="Meetings" items={lanes.meetings} rangeStart={rangeStart} pxPerDay={pxPerDay} shape="bar" />
              <Lane icon={Scale} title="Decisions" items={lanes.decisions} rangeStart={rangeStart} pxPerDay={pxPerDay} shape="diamond" />
              <Lane icon={SquareKanban} title="Task due" items={lanes.tasks} rangeStart={rangeStart} pxPerDay={pxPerDay} shape="dot" />
              <Lane icon={ShieldAlert} title="Risks" items={lanes.risks} rangeStart={rangeStart} pxPerDay={pxPerDay} shape="flag" />
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
