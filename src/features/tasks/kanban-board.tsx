import { useCallback, useEffect, useRef, useState } from "react"
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { AnimatePresence, motion } from "framer-motion"
import { Plus } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { TASK_STATUS_META } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import { TASK_STATUSES, type Task, type TaskStatus } from "@/types"
import { KanbanCard, TaskCardContent } from "./kanban-card"

type Board = Record<TaskStatus, Task[]>

function buildBoard(tasks: Task[]): Board {
  const board = Object.fromEntries(TASK_STATUSES.map((s) => [s, [] as Task[]])) as Board
  for (const task of [...tasks].sort((a, b) => a.order - b.order)) {
    board[task.status].push(task)
  }
  return board
}

function KanbanColumn({
  status,
  tasks,
  isDropTarget,
}: {
  status: TaskStatus
  tasks: Task[]
  isDropTarget: boolean
}) {
  const { openTaskDialog } = useOverlays()
  const { setNodeRef } = useDroppable({ id: `col:${status}`, data: { type: "column", status } })
  const meta = TASK_STATUS_META[status]

  return (
    <section
      aria-label={`${meta.label} column`}
      className={cn(
        "flex h-full w-72 shrink-0 snap-start flex-col rounded-xl border border-border/60 bg-secondary/45 transition-colors",
        isDropTarget && "border-primary/45 bg-primary/[0.05]",
      )}
    >
      <header className="flex items-center gap-2 px-3 pb-2 pt-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{meta.label}</h3>
        <span className="rounded-full bg-muted px-1.5 text-[10px] font-semibold tabular-nums text-muted-foreground">
          {tasks.length}
        </span>
        <span className="flex-1" />
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`Add task to ${meta.label}`}
          className="text-muted-foreground"
          onClick={() => openTaskDialog({ status })}
        >
          <Plus />
        </Button>
      </header>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="min-h-24 flex-1 space-y-2 overflow-y-auto px-2 pb-2">
          <AnimatePresence initial={false}>
            {tasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              >
                <KanbanCard task={task} />
              </motion.div>
            ))}
          </AnimatePresence>
          {tasks.length === 0 && (
            <p className="rounded-lg border border-dashed border-border/80 px-3 py-6 text-center text-[11px] text-muted-foreground/70">
              {meta.hint} — drop tasks here
            </p>
          )}
        </div>
      </SortableContext>
    </section>
  )
}

/**
 * Drag-and-drop board. During a drag the layout lives in local state for
 * buttery movement; the store is updated exactly once on drop (one undo step).
 */
export function KanbanBoard({ tasks }: { tasks: Task[] }) {
  const { data, updateItem } = useData()
  const [board, setBoard] = useState<Board>(() => buildBoard(tasks))
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null)
  const draggingRef = useRef(false)

  useEffect(() => {
    if (!draggingRef.current) setBoard(buildBoard(tasks))
  }, [tasks])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const findColumn = useCallback(
    (id: string): TaskStatus | null => {
      if (id.startsWith("col:")) return id.slice(4) as TaskStatus
      for (const status of TASK_STATUSES) {
        if (board[status].some((t) => t.id === id)) return status
      }
      return null
    },
    [board],
  )

  const onDragStart = (event: DragStartEvent) => {
    draggingRef.current = true
    const task = (event.active.data.current as { task?: Task } | undefined)?.task
    setActiveTask(task ?? null)
  }

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return
    const from = findColumn(String(active.id))
    const to = findColumn(String(over.id))
    setOverColumn(to)
    if (!from || !to || from === to) return

    setBoard((prev) => {
      const task = prev[from].find((t) => t.id === active.id)
      if (!task) return prev
      const fromList = prev[from].filter((t) => t.id !== active.id)
      const toList = [...prev[to]]
      const overIndex = toList.findIndex((t) => t.id === over.id)
      const insertAt = overIndex === -1 ? toList.length : overIndex
      toList.splice(insertAt, 0, { ...task, status: to })
      return { ...prev, [from]: fromList, [to]: toList }
    })
  }

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    draggingRef.current = false
    setOverColumn(null)
    setActiveTask(null)

    const taskId = String(active.id)
    const original = data.tasks.find((t) => t.id === taskId)
    if (!original) return

    // Determine final position from local board state.
    let finalStatus: TaskStatus | null = null
    let finalIndex = -1
    for (const status of TASK_STATUSES) {
      const idx = board[status].findIndex((t) => t.id === taskId)
      if (idx !== -1) {
        finalStatus = status
        finalIndex = idx
        break
      }
    }
    if (!finalStatus) return

    // In-column reorder relative to the drop target.
    let column = board[finalStatus]
    if (over && String(over.id) !== taskId && findColumn(String(over.id)) === finalStatus) {
      const overIndex = column.findIndex((t) => t.id === String(over.id))
      if (overIndex !== -1) {
        const next = column.filter((t) => t.id !== taskId)
        next.splice(overIndex, 0, column[finalIndex]!)
        column = next
        finalIndex = overIndex
        setBoard((prev) => ({ ...prev, [finalStatus]: next }))
      }
    }

    const prevNeighbor = column[finalIndex - 1]
    const nextNeighbor = column[finalIndex + 1]
    const order =
      prevNeighbor && nextNeighbor
        ? (prevNeighbor.order + nextNeighbor.order) / 2
        : prevNeighbor
          ? prevNeighbor.order + 1
          : nextNeighbor
            ? nextNeighbor.order - 1
            : 1

    const statusChanged = original.status !== finalStatus
    const orderChanged = original.order !== order
    if (!statusChanged && !orderChanged) return

    updateItem(
      "tasks",
      taskId,
      {
        status: finalStatus,
        order,
        completedAt: finalStatus === "done" ? (original.completedAt ?? new Date().toISOString()) : null,
      },
      statusChanged ? `Move to ${TASK_STATUS_META[finalStatus].label}` : "Reorder task",
    )
    if (statusChanged) {
      toast(`Moved to ${TASK_STATUS_META[finalStatus].label}`, { description: original.title })
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        draggingRef.current = false
        setActiveTask(null)
        setOverColumn(null)
        setBoard(buildBoard(tasks))
      }}
    >
      <div className="flex h-full snap-x snap-mandatory gap-3 overflow-x-auto pb-3">
        {TASK_STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={board[status]}
            isDropTarget={overColumn === status && activeTask !== null}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 220, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }}>
        {activeTask && <TaskCardContent task={activeTask} overlay />}
      </DragOverlay>
    </DndContext>
  )
}
