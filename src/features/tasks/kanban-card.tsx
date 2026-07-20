import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { differenceInCalendarDays, parseISO } from "date-fns"
import { AudioLines, CalendarClock, Pencil, Trash2 } from "lucide-react"
import { useNavigate } from "react-router"
import { toast } from "sonner"

import { PriorityBadge, TagChip } from "@/components/shared/badges"
import { UserAvatar } from "@/components/shared/user-avatar"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { TASK_PRIORITY_META, TASK_STATUS_META } from "@/lib/constants"
import { formatDay } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import { TASK_PRIORITIES, TASK_STATUSES, type Task, type TaskPriority, type TaskStatus } from "@/types"

function DueChip({ dueDate, done }: { dueDate: string; done: boolean }) {
  const days = differenceInCalendarDays(parseISO(dueDate), new Date())
  const overdue = days < 0 && !done
  const soon = days >= 0 && days <= 2 && !done
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[10.5px] font-medium",
        overdue
          ? "text-status-critical dark:text-[oklch(0.72_0.16_25)]"
          : soon
            ? "text-[oklch(0.52_0.11_75)] dark:text-status-warning"
            : "text-muted-foreground",
      )}
    >
      <CalendarClock className="size-3" aria-hidden />
      {formatDay(dueDate)}
    </span>
  )
}

/** Card body shared between the sortable card and the drag overlay. */
export function TaskCardContent({ task, overlay = false }: { task: Task; overlay?: boolean }) {
  const { peopleById } = useData()
  const assignee = peopleById.get(task.assigneeId)
  return (
    <div
      className={cn(
        "rounded-lg border border-border/70 bg-card p-3 transition-shadow",
        overlay ? "rotate-2 scale-[1.03] card-float-lg" : "card-float group-hover:card-float-lg",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 flex-1 text-[13px] font-medium leading-snug">{task.title}</p>
        {assignee && <UserAvatar person={assignee} size="xs" withTooltip={!overlay} />}
      </div>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">
          {task.description}
        </p>
      )}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={task.priority} />
        {task.labels.slice(0, 2).map((label) => (
          <TagChip key={label} label={label} />
        ))}
        <span className="flex-1" />
        {task.dueDate && <DueChip dueDate={task.dueDate} done={task.status === "done"} />}
        {task.meetingId && (
          <Tooltip>
            <TooltipTrigger asChild>
              <AudioLines className="size-3 text-muted-foreground/70" aria-label="Linked to a meeting" />
            </TooltipTrigger>
            <TooltipContent>Created from a meeting</TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  )
}

interface KanbanCardProps {
  task: Task
}

export function KanbanCard({ task }: KanbanCardProps) {
  const { openTaskDialog } = useOverlays()
  const { updateItem, removeItem } = useData()
  const navigate = useNavigate()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: "task", task },
  })

  const moveTo = (status: TaskStatus) => {
    updateItem(
      "tasks",
      task.id,
      {
        status,
        completedAt: status === "done" ? new Date().toISOString() : null,
      },
      `Move to ${TASK_STATUS_META[status].label}`,
    )
    toast(`Moved to ${TASK_STATUS_META[status].label}`, { description: task.title })
  }

  const setPriority = (priority: TaskPriority) => {
    updateItem("tasks", task.id, { priority }, `Set priority ${TASK_PRIORITY_META[priority].label}`)
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div
          ref={setNodeRef}
          style={{ transform: CSS.Transform.toString(transform), transition }}
          {...attributes}
          {...listeners}
          role="button"
          aria-roledescription="Draggable task card"
          onClick={() => openTaskDialog({}, task.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter") openTaskDialog({}, task.id)
          }}
          className={cn(
            "group cursor-grab touch-none outline-none focus-visible:rounded-lg focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing",
            isDragging && "opacity-40",
          )}
        >
          <TaskCardContent task={task} />
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem onClick={() => openTaskDialog({}, task.id)}>
          <Pencil className="size-4" /> Edit task
        </ContextMenuItem>
        {task.meetingId && (
          <ContextMenuItem onClick={() => navigate(`/app/meetings/${task.meetingId}`)}>
            <AudioLines className="size-4" /> Open source meeting
          </ContextMenuItem>
        )}
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger>Move to…</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            {TASK_STATUSES.filter((s) => s !== task.status).map((status) => (
              <ContextMenuItem key={status} onClick={() => moveTo(status)}>
                {TASK_STATUS_META[status].label}
              </ContextMenuItem>
            ))}
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Priority</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup value={task.priority} onValueChange={(v) => setPriority(v as TaskPriority)}>
              {TASK_PRIORITIES.map((p) => (
                <ContextMenuRadioItem key={p} value={p}>
                  {TASK_PRIORITY_META[p].label}
                </ContextMenuRadioItem>
              ))}
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem
          variant="destructive"
          onClick={() => {
            removeItem("tasks", task.id, `Delete task “${task.title}”`)
            toast("Task deleted", { description: "Press ⌘Z to undo." })
          }}
        >
          <Trash2 className="size-4" /> Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
