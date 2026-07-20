import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { ChipPicker } from "@/components/dialogs/pickers"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { TASK_LABELS, TASK_PRIORITY_META, TASK_STATUS_META } from "@/lib/constants"
import { uid } from "@/lib/id"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import { TASK_PRIORITIES, TASK_STATUSES, type Task } from "@/types"

const taskSchema = z.object({
  title: z.string().trim().min(2, "Give the task a short name"),
  description: z.string(),
  status: z.enum(TASK_STATUSES),
  priority: z.enum(TASK_PRIORITIES),
  assigneeId: z.string().min(1, "Pick an assignee"),
  dueDate: z.string(),
  labels: z.array(z.string()),
  meetingId: z.string(),
})

type TaskFormValues = z.infer<typeof taskSchema>

const NONE = "__none__"

/** Create/edit task dialog, opened from anywhere via the overlays store. */
export function TaskDialog() {
  const { taskDraft, editingTaskId, closeTaskDialog } = useOverlays()
  const { data, addItem, updateItem, undo } = useData()

  const open = taskDraft !== null
  const editing = editingTaskId ? data.tasks.find((t) => t.id === editingTaskId) : undefined

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "todo",
      priority: "medium",
      assigneeId: data.people[0]?.id ?? "",
      dueDate: "",
      labels: [],
      meetingId: NONE,
    },
  })

  // Re-seed the form each time the dialog opens with a fresh draft/target.
  useEffect(() => {
    if (!open) return
    const source = editing ?? taskDraft ?? {}
    form.reset({
      title: source.title ?? "",
      description: source.description ?? "",
      status: source.status ?? "todo",
      priority: source.priority ?? "medium",
      assigneeId: source.assigneeId ?? data.people.find((p) => p.isSelf)?.id ?? "",
      dueDate: source.dueDate ?? "",
      labels: source.labels ?? [],
      meetingId: source.meetingId ?? NONE,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingTaskId])

  const onSubmit = (values: TaskFormValues) => {
    const normalized = {
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
      priority: values.priority,
      assigneeId: values.assigneeId,
      dueDate: values.dueDate || null,
      labels: values.labels,
      meetingId: values.meetingId === NONE ? null : values.meetingId,
    }
    if (editing) {
      updateItem(
        "tasks",
        editing.id,
        { ...normalized, completedAt: normalized.status === "done" ? (editing.completedAt ?? new Date().toISOString()) : null },
        `Edit task “${normalized.title}”`,
      )
      toast.success("Task updated", { description: normalized.title })
    } else {
      const siblings = data.tasks.filter((t) => t.status === normalized.status)
      const task: Task = {
        id: uid("t"),
        ...normalized,
        order: Math.max(0, ...siblings.map((t) => t.order)) + 1,
        createdAt: new Date().toISOString(),
        completedAt: normalized.status === "done" ? new Date().toISOString() : null,
      }
      addItem("tasks", task, `Create task “${task.title}”`)
      toast.success("Task created", {
        description: task.title,
        action: { label: "Undo", onClick: () => undo() },
      })
    }
    closeTaskDialog()
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && closeTaskDialog()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit task" : "New task"}</DialogTitle>
          <DialogDescription>
            {editing ? "Update the details — changes can be undone." : "Track a follow-up on the board."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Draft the pricing experiment brief" autoFocus {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea rows={2} placeholder="Optional context…" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TASK_STATUSES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {TASK_STATUS_META[s].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TASK_PRIORITIES.map((p) => (
                          <SelectItem key={p} value={p}>
                            {TASK_PRIORITY_META[p].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="assigneeId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assignee</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Pick a person" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {data.people.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="meetingId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Linked meeting</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={NONE}>No meeting</SelectItem>
                      {data.meetings.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="labels"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Labels</FormLabel>
                  <FormControl>
                    <ChipPicker
                      options={TASK_LABELS}
                      value={field.value}
                      onChange={field.onChange}
                      ariaLabel="Task labels"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={closeTaskDialog}>
                Cancel
              </Button>
              <Button type="submit">{editing ? "Save changes" : "Create task"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
