import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EVENT_KIND_META } from "@/lib/constants"
import { isoDay } from "@/lib/dates"
import { uid } from "@/lib/id"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import { EVENT_KINDS, type CalendarEvent } from "@/types"

const eventSchema = z.object({
  title: z.string().trim().min(2, "Name the event"),
  date: z.string().min(1, "Pick a date"),
  startTime: z.string().min(1, "Pick a time"),
  durationMin: z.coerce.number<number>().min(15).max(480),
  kind: z.enum(EVENT_KINDS),
})

type EventFormValues = z.infer<typeof eventSchema>

const KIND_SLOTS: Record<(typeof EVENT_KINDS)[number], number> = {
  meeting: 1,
  focus: 2,
  external: 6,
}

/** Create/edit calendar event dialog (standalone events, not meetings). */
export function EventDialog() {
  const { eventDraft, editingEventId, closeEventDialog } = useOverlays()
  const { data, addItem, updateItem } = useData()

  const open = eventDraft !== null
  const editing = editingEventId ? data.events.find((e) => e.id === editingEventId) : undefined

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: { title: "", date: isoDay(new Date()), startTime: "09:00", durationMin: 60, kind: "focus" },
  })

  useEffect(() => {
    if (!open) return
    const source = editing ?? eventDraft ?? {}
    form.reset({
      title: source.title ?? "",
      date: source.date ?? isoDay(new Date()),
      startTime: source.startTime ?? "09:00",
      durationMin: source.durationMin ?? 60,
      kind: source.kind ?? "focus",
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingEventId])

  const onSubmit = (values: EventFormValues) => {
    if (editing) {
      updateItem("events", editing.id, { ...values, title: values.title.trim() }, `Edit event “${values.title}”`)
      toast.success("Event updated", { description: values.title })
    } else {
      const event: CalendarEvent = {
        id: uid("e"),
        title: values.title.trim(),
        date: values.date,
        startTime: values.startTime,
        durationMin: values.durationMin,
        kind: values.kind,
        colorSlot: KIND_SLOTS[values.kind],
        meetingId: null,
      }
      addItem("events", event, `Create event “${event.title}”`)
      toast.success("Event added to calendar", { description: event.title })
    }
    closeEventDialog()
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && closeEventDialog()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit event" : "New event"}</DialogTitle>
          <DialogDescription>Blocks and calls that live on your calendar.</DialogDescription>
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
                    <Input placeholder="e.g. Deep work — roadmap narrative" autoFocus {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-3 gap-3">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="durationMin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Minutes</FormLabel>
                    <FormControl>
                      <Input type="number" min={15} max={480} step={15} {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="kind"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {EVENT_KINDS.map((k) => (
                        <SelectItem key={k} value={k}>
                          {EVENT_KIND_META[k].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={closeEventDialog}>
                Cancel
              </Button>
              <Button type="submit">{editing ? "Save changes" : "Add event"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
