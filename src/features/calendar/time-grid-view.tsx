import { useMemo, useRef, useState } from "react"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import { restrictToParentElement } from "@dnd-kit/modifiers"
import { eachDayOfInterval, endOfWeek, format, isSameDay, isToday, parseISO, startOfWeek } from "date-fns"

import { chartColor } from "@/lib/constants"
import { isoDay } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { minutesToTime, startMinutes, type CalItem } from "./calendar-types"

const START_HOUR = 7
const END_HOUR = 21
const HOUR_PX = 52
const SNAP_MIN = 15

const gridHeight = (END_HOUR - START_HOUR) * HOUR_PX
const topFor = (min: number) => ((min - START_HOUR * 60) / 60) * HOUR_PX
const heightFor = (durationMin: number) => Math.max(22, (durationMin / 60) * HOUR_PX)

function EventBlock({
  item,
  onOpen,
  overlay = false,
  compact = false,
}: {
  item: CalItem
  onOpen?: (item: CalItem) => void
  overlay?: boolean
  compact?: boolean
}) {
  const color = chartColor(item.colorSlot)
  return (
    <button
      type="button"
      tabIndex={overlay ? -1 : 0}
      onClick={(e) => {
        e.stopPropagation()
        onOpen?.(item)
      }}
      className={cn(
        "flex h-full w-full flex-col overflow-hidden rounded-lg px-2 py-1 text-left transition-shadow",
        overlay ? "shadow-lg ring-1 ring-black/5" : "hover:shadow-md",
      )}
      style={{
        background: `color-mix(in oklab, ${color} 16%, var(--card))`,
        boxShadow: `inset 3px 0 0 ${color}`,
      }}
    >
      <span
        className="truncate text-[11px] font-semibold leading-tight"
        style={{ color: `color-mix(in oklab, ${color} 76%, var(--foreground))` }}
      >
        {item.title}
      </span>
      {!compact && (
        <span className="truncate text-[10px] tabular-nums text-muted-foreground">
          {item.startTime} · {item.durationMin}m
        </span>
      )}
    </button>
  )
}

function DraggableEvent({
  item,
  style,
  onOpen,
}: {
  item: CalItem
  style: React.CSSProperties
  onOpen: (item: CalItem) => void
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: item.key, data: { item } })
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={style}
      className={cn("absolute z-10 touch-none", isDragging && "opacity-30")}
      aria-roledescription="Draggable event, drag to reschedule"
    >
      <EventBlock item={item} onOpen={onOpen} compact={heightFor(item.durationMin) < 34} />
    </div>
  )
}

function DayColumn({
  day,
  items,
  onOpen,
  onCreate,
}: {
  day: Date
  items: CalItem[]
  onOpen: (item: CalItem) => void
  onCreate: (date: string, minutes: number) => void
}) {
  const iso = isoDay(day)
  const { setNodeRef } = useDroppable({ id: `col:${iso}`, data: { date: iso } })

  // Simple overlap layout: greedily assign columns to concurrent events.
  const laidOut = useMemo(() => {
    const sorted = [...items].sort((a, b) => startMinutes(a) - startMinutes(b))
    const lanes: number[] = [] // lane -> end minute
    return sorted.map((item) => {
      const start = startMinutes(item)
      const end = start + item.durationMin
      let lane = lanes.findIndex((laneEnd) => start >= laneEnd)
      if (lane === -1) {
        lane = lanes.length
        lanes.push(end)
      } else {
        lanes[lane] = end
      }
      return { item, lane, start }
    })
  }, [items])

  const laneCount = Math.max(1, ...laidOut.map((l) => l.lane + 1))

  return (
    <div
      ref={setNodeRef}
      className="relative border-r border-border/50"
      style={{ height: gridHeight }}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const offsetY = e.clientY - rect.top
        const rawMin = START_HOUR * 60 + (offsetY / HOUR_PX) * 60
        const snapped = Math.round(rawMin / 30) * 30
        onCreate(iso, snapped)
      }}
    >
      {Array.from({ length: END_HOUR - START_HOUR }).map((_, i) => (
        <div key={i} className="border-b border-border/40" style={{ height: HOUR_PX }} aria-hidden />
      ))}
      {laidOut.map(({ item, lane }) => (
        <DraggableEvent
          key={item.key}
          item={item}
          onOpen={onOpen}
          style={{
            top: topFor(startMinutes(item)),
            height: heightFor(item.durationMin) - 3,
            left: `calc(${(lane / laneCount) * 100}% + 2px)`,
            width: `calc(${100 / laneCount}% - 4px)`,
          }}
        />
      ))}
    </div>
  )
}

interface TimeGridViewProps {
  anchor: Date
  mode: "week" | "day"
  items: CalItem[]
  onMove: (item: CalItem, date: string, startTime: string) => void
  onOpen: (item: CalItem) => void
  onCreate: (date: string, minutes: number) => void
}

export function TimeGridView({ anchor, mode, items, onMove, onOpen, onCreate }: TimeGridViewProps) {
  const [active, setActive] = useState<CalItem | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const days =
    mode === "day"
      ? [anchor]
      : eachDayOfInterval({
          start: startOfWeek(anchor, { weekStartsOn: 1 }),
          end: endOfWeek(anchor, { weekStartsOn: 1 }),
        })

  const onDragEnd = (event: DragEndEvent) => {
    setActive(null)
    const { active: dragged, over, delta } = event
    const item = (dragged.data.current as { item?: CalItem } | undefined)?.item
    if (!item) return

    // Vertical delta → time shift, snapped to 15 min.
    const minuteDelta = Math.round((delta.y / HOUR_PX) * 60)
    const rawStart = startMinutes(item) + minuteDelta
    const snapped = Math.max(START_HOUR * 60, Math.min(END_HOUR * 60 - SNAP_MIN, Math.round(rawStart / SNAP_MIN) * SNAP_MIN))
    const targetDate = over && String(over.id).startsWith("col:") ? String(over.id).slice(4) : item.date

    if (targetDate !== item.date || snapped !== startMinutes(item)) {
      onMove(item, targetDate, minutesToTime(snapped))
    }
  }

  return (
    <DndContext
      sensors={sensors}
      modifiers={[restrictToParentElement]}
      onDragStart={(e) => setActive((e.active.data.current as { item?: CalItem } | undefined)?.item ?? null)}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActive(null)}
    >
      <div className="overflow-hidden rounded-xl border border-border/70 bg-card card-float">
        {/* Day headers */}
        <div className="flex border-b border-border/70 bg-muted/40">
          <div className="w-14 shrink-0" />
          {days.map((day) => (
            <div key={day.toISOString()} className="flex-1 py-2 text-center">
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                {format(day, "EEE")}
              </p>
              <p
                className={cn(
                  "mx-auto mt-0.5 flex size-7 items-center justify-center rounded-full text-sm font-semibold",
                  isToday(day) ? "bg-primary text-primary-foreground" : "text-foreground/80",
                )}
              >
                {format(day, "d")}
              </p>
            </div>
          ))}
        </div>

        {/* Scrollable time grid */}
        <div ref={scrollRef} className="max-h-[calc(100dvh-15rem)] overflow-y-auto">
          <div className="flex">
            {/* Hour gutter */}
            <div className="w-14 shrink-0">
              {Array.from({ length: END_HOUR - START_HOUR }).map((_, i) => (
                <div
                  key={i}
                  className="relative border-b border-border/40 pr-2 text-right"
                  style={{ height: HOUR_PX }}
                >
                  <span className="absolute -top-1.5 right-2 text-[10px] tabular-nums text-muted-foreground/70">
                    {format(new Date(2000, 0, 1, START_HOUR + i), "h a")}
                  </span>
                </div>
              ))}
            </div>
            {/* Columns */}
            <div className={cn("grid flex-1", mode === "day" ? "grid-cols-1" : "grid-cols-7")}>
              {days.map((day) => (
                <DayColumn
                  key={day.toISOString()}
                  day={day}
                  items={items.filter((item) => isSameDay(parseISO(item.date), day))}
                  onOpen={onOpen}
                  onCreate={onCreate}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <DragOverlay dropAnimation={null}>
        {active && (
          <div style={{ height: heightFor(active.durationMin) - 3, width: 150 }}>
            <EventBlock item={active} overlay compact={heightFor(active.durationMin) < 34} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
