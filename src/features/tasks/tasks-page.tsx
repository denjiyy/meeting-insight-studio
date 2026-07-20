import { useEffect, useMemo, useRef, useState } from "react"
import { Plus, Search, SquareKanban, X } from "lucide-react"
import { useSearchParams } from "react-router"

import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { PageTransition } from "@/components/shared/page-transition"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { TASK_LABELS, TASK_PRIORITY_META } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import { useSettings } from "@/store/settings-context"
import { TASK_PRIORITIES, type TaskPriority } from "@/types"
import { KanbanBoard } from "./kanban-board"

export function TasksPage() {
  const { data } = useData()
  const { t } = useSettings()
  const { openTaskDialog } = useOverlays()
  const [searchParams, setSearchParams] = useSearchParams()

  const [query, setQuery] = useState("")
  const [assignees, setAssignees] = useState<Set<string>>(new Set())
  const [priorities, setPriorities] = useState<TaskPriority[]>([])
  const [labels, setLabels] = useState<Set<string>>(new Set())

  // Deep link (?task=<id>) from global search opens the edit dialog once.
  const openedRef = useRef<string | null>(null)
  const linkedTask = searchParams.get("task")
  useEffect(() => {
    if (linkedTask && openedRef.current !== linkedTask && data.tasks.some((task) => task.id === linkedTask)) {
      openedRef.current = linkedTask
      openTaskDialog({}, linkedTask)
      setSearchParams({}, { replace: true })
    }
  }, [linkedTask, data.tasks, openTaskDialog, setSearchParams])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return data.tasks.filter(
      (task) =>
        (q ? `${task.title} ${task.description}`.toLowerCase().includes(q) : true) &&
        (assignees.size > 0 ? assignees.has(task.assigneeId) : true) &&
        (priorities.length > 0 ? priorities.includes(task.priority) : true) &&
        (labels.size > 0 ? task.labels.some((l) => labels.has(l)) : true),
    )
  }, [data.tasks, query, assignees, priorities, labels])

  const hasFilters = query !== "" || assignees.size > 0 || priorities.length > 0 || labels.size > 0

  const clearFilters = () => {
    setQuery("")
    setAssignees(new Set())
    setPriorities([])
    setLabels(new Set())
  }

  return (
    <PageTransition className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col px-4 pt-6 sm:px-6">
        <PageHeader
          title={t("nav.tasks")}
          description={t("pageDesc.tasks")}
          actions={
            <Button onClick={() => openTaskDialog()} className="glow-primary">
              <Plus className="size-4" /> {t("common.newTask")}
            </Button>
          }
        />

        {/* Filter row */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter tasks…"
              className="h-8 pl-8"
              aria-label="Filter tasks"
            />
          </div>

          <div className="flex items-center gap-1" role="group" aria-label="Filter by assignee">
            {data.people.map((person) => {
              const active = assignees.has(person.id)
              return (
                <Tooltip key={person.id}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-pressed={active}
                      aria-label={`Filter by ${person.name}`}
                      onClick={() =>
                        setAssignees((prev) => {
                          const next = new Set(prev)
                          if (next.has(person.id)) next.delete(person.id)
                          else next.add(person.id)
                          return next
                        })
                      }
                      className={cn(
                        "rounded-full transition-all",
                        active
                          ? "ring-2 ring-primary ring-offset-1 ring-offset-background"
                          : "opacity-70 hover:opacity-100",
                      )}
                    >
                      <UserAvatar person={person} size="sm" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>{person.name}</TooltipContent>
                </Tooltip>
              )
            })}
          </div>

          <ToggleGroup
            type="multiple"
            value={priorities}
            onValueChange={(v) => setPriorities(v as TaskPriority[])}
            variant="outline"
            size="sm"
            aria-label="Filter by priority"
          >
            {TASK_PRIORITIES.map((p) => (
              <ToggleGroupItem key={p} value={p} className="px-2 text-[11px]">
                {TASK_PRIORITY_META[p].label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by label">
            {TASK_LABELS.map((label) => {
              const active = labels.has(label)
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setLabels((prev) => {
                      const next = new Set(prev)
                      if (next.has(label)) next.delete(label)
                      else next.add(label)
                      return next
                    })
                  }
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                    active
                      ? "border-primary/50 bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:bg-accent",
                  )}
                >
                  {label}
                </button>
              )
            })}
          </div>

          {hasFilters && (
            <Button variant="ghost" size="xs" onClick={clearFilters} className="text-muted-foreground">
              <X /> Clear
            </Button>
          )}
        </div>

        {/* Board */}
        <div className="min-h-0 flex-1">
          {filtered.length === 0 && hasFilters ? (
            <EmptyState
              icon={SquareKanban}
              title="No tasks match the filters"
              description="Loosen the filters, or capture a new action item for the team."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          ) : (
            <KanbanBoard tasks={filtered} />
          )}
        </div>
      </div>
    </PageTransition>
  )
}
