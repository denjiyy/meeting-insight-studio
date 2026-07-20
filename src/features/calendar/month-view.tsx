import { useState } from "react"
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
import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns"

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { chartColor } from "@/lib/constants"
import { isoDay } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { startMinutes, type CalItem } from "./calendar-types"

function EventChip({ item, onOpen, overlay = false }: { item: CalItem; onOpen?: (item: CalItem) => void; overlay?: boolean }) {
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
        "flex w-full items-center gap-1.5 truncate rounded-md px-1.5 py-0.5 text-left text-[10.5px] font-medium leading-tight transition-transform",
        overlay ? "rotate-2 scale-105 shadow-lg" : "hover:scale-[1.02]",
      )}
      style={{
        background: `color-mix(in oklab, ${color} 14%, var(--card))`,
        color: `color-mix(in oklab, ${color} 72%, var(--foreground))`,
        boxShadow: `inset 2px 0 0 ${color}`,
      }}
    >
      <span className="shrink-0 tabular-nums opacity-75">{item.startTime}</span>
      <span className="truncate">{item.title}</span>
    </button>
  )
}

function DraggableChip({ item, onOpen }: { item: CalItem; onOpen: (item: CalItem) => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.key,
    data: { item },
  })
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={cn("touch-none", isDragging && "opacity-35")}
      aria-roledescription="Draggable calendar event"
    >
      <EventChip item={item} onOpen={onOpen} />
    </div>
  )
}

function DayCell({
  day,
  anchor,
  items,
  onOpen,
  onCreate,
}: {
  day: Date
  anchor: Date
  items: CalItem[]
  onOpen: (item: CalItem) => void
  onCreate: (date: string) => void
}) {
  const iso = isoDay(day)
  const { setNodeRef, isOver } = useDroppable({ id: `day:${iso}` })
  const inMonth = isSameMonth(day, anchor)
  const today = isToday(day)
  const shown = items.slice(0, 3)
  const more = items.length - shown.length

  return (
    <div
      ref={setNodeRef}
      role="gridcell"
      aria-label={`${format(day, "EEEE, MMMM d")}: ${items.length} events`}
      onClick={() => onCreate(iso)}
      className={cn(
        "group flex min-h-24 cursor-pointer flex-col gap-1 border-b border-r border-border/50 p-1.5 transition-colors",
        !inMonth && "bg-muted/30",
        isOver && "bg-primary/[0.07] ring-1 ring-inset ring-primary/40",
        "hover:bg-accent/40",
      )}
    >
      <span
        className={cn(
          "flex size-6 items-center justify-center rounded-full text-xs font-medium",
          today ? "bg-primary text-primary-foreground" : inMonth ? "text-foreground/80" : "text-muted-foreground/50",
        )}
      >
        {format(day, "d")}
      </span>
      {shown.map((item) => (
        <DraggableChip key={item.key} item={item} onOpen={onOpen} />
      ))}
      {more > 0 && (
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              onClick={(e) => e.stopPropagation()}
              className="self-start rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              +{more} more
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-64 space-y-1 p-2" onClick={(e) => e.stopPropagation()}>
            <p className="px-1 pb-1 text-xs font-semibold">{format(day, "EEEE, MMM d")}</p>
            {items.map((item) => (
              <EventChip key={item.key} item={item} onOpen={onOpen} />
            ))}
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}

interface MonthViewProps {
  anchor: Date
  items: CalItem[]
  onMove: (item: CalItem, date: string) => void
  onOpen: (item: CalItem) => void
  onCreate: (date: string) => void
}

export function MonthView({ anchor, items, onMove, onOpen, onCreate }: MonthViewProps) {
  const [active, setActive] = useState<CalItem | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(anchor), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(anchor), { weekStartsOn: 1 }),
  })
  // Always render 6 rows so the grid doesn't jump between months.
  while (days.length < 42) days.push(addDays(days[days.length - 1]!, 1))

  const onDragEnd = (event: DragEndEvent) => {
    setActive(null)
    const { active: dragged, over } = event
    const item = (dragged.data.current as { item?: CalItem } | undefined)?.item
    if (!item || !over) return
    const overId = String(over.id)
    if (!overId.startsWith("day:")) return
    const date = overId.slice(4)
    if (date !== item.date) onMove(item, date)
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e) => setActive((e.active.data.current as { item?: CalItem } | undefined)?.item ?? null)}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActive(null)}
    >
      <div role="grid" aria-label={format(anchor, "MMMM yyyy")} className="overflow-hidden rounded-xl border border-border/70 bg-card card-float">
        <div className="grid grid-cols-7 border-b border-border/70 bg-muted/40">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <span key={d} className="px-2 py-1.5 text-center text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day) => (
            <DayCell
              key={day.toISOString()}
              day={day}
              anchor={anchor}
              items={items
                .filter((item) => isSameDay(parseISO(item.date), day))
                .sort((a, b) => startMinutes(a) - startMinutes(b))}
              onOpen={onOpen}
              onCreate={onCreate}
            />
          ))}
        </div>
      </div>
      <DragOverlay dropAnimation={{ duration: 200, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }}>
        {active && (
          <div className="w-40">
            <EventChip item={active} overlay />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
