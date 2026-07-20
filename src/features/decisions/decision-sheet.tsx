import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Trash2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { DECISION_STATUS_META, IMPACT_META } from "@/lib/constants"
import { isoDay } from "@/lib/dates"
import { uid } from "@/lib/id"
import { SELF_ID } from "@/data/people"
import { useData } from "@/store/data-context"
import { DECISION_STATUSES, IMPACT_LEVELS, type Decision } from "@/types"

const decisionSchema = z.object({
  title: z.string().trim().min(2, "Summarise the decision"),
  detail: z.string(),
  status: z.enum(DECISION_STATUSES),
  impact: z.enum(IMPACT_LEVELS),
  ownerId: z.string().min(1),
  meetingId: z.string(),
  date: z.string().min(1),
})

type DecisionFormValues = z.infer<typeof decisionSchema>
const NONE = "__none__"

interface DecisionSheetProps {
  /** null → closed; "new" → create; otherwise decision id. */
  target: string | null
  onClose: () => void
}

export function DecisionSheet({ target, onClose }: DecisionSheetProps) {
  const { data, addItem, updateItem, removeItem } = useData()
  const editing = target && target !== "new" ? data.decisions.find((d) => d.id === target) : undefined
  const open = target !== null

  const form = useForm<DecisionFormValues>({
    resolver: zodResolver(decisionSchema),
    defaultValues: {
      title: "",
      detail: "",
      status: "adopted",
      impact: "medium",
      ownerId: SELF_ID,
      meetingId: NONE,
      date: isoDay(new Date()),
    },
  })

  useEffect(() => {
    if (!open) return
    form.reset({
      title: editing?.title ?? "",
      detail: editing?.detail ?? "",
      status: editing?.status ?? "adopted",
      impact: editing?.impact ?? "medium",
      ownerId: editing?.ownerId ?? SELF_ID,
      meetingId: editing?.meetingId ?? NONE,
      date: editing?.date ?? isoDay(new Date()),
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, target])

  const onSubmit = (values: DecisionFormValues) => {
    const normalized = {
      ...values,
      title: values.title.trim(),
      detail: values.detail.trim(),
      meetingId: values.meetingId === NONE ? null : values.meetingId,
    }
    if (editing) {
      updateItem("decisions", editing.id, normalized, `Edit decision “${normalized.title.slice(0, 40)}”`)
      toast.success("Decision updated")
    } else {
      const decision: Decision = { id: uid("d"), ...normalized }
      addItem("decisions", decision, `Log decision “${decision.title.slice(0, 40)}”`)
      toast.success("Decision logged", { description: decision.title })
    }
    onClose()
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{editing ? "Edit decision" : "Log a decision"}</SheetTitle>
          <SheetDescription>
            Decisions stay attached to the meeting where they happened.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 px-4 pb-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Decision</FormLabel>
                  <FormControl>
                    <Input placeholder="What was decided?" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="detail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Context</FormLabel>
                  <FormControl>
                    <Textarea rows={3} placeholder="Why, and what it unlocks…" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-3">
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
                        {DECISION_STATUSES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {DECISION_STATUS_META[s].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="impact"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Impact</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {IMPACT_LEVELS.map((level) => (
                          <SelectItem key={level} value={level}>
                            {IMPACT_META[level].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ownerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Owner</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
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
                  </FormItem>
                )}
              />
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
            </div>
            <FormField
              control={form.control}
              name="meetingId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Source meeting</FormLabel>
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
            <SheetFooter className="flex-row gap-2 px-0">
              {editing && (
                <Button
                  type="button"
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  onClick={() => {
                    removeItem("decisions", editing.id, `Delete decision “${editing.title.slice(0, 40)}”`)
                    toast("Decision deleted", { description: "Press ⌘Z to undo." })
                    onClose()
                  }}
                >
                  <Trash2 /> Delete
                </Button>
              )}
              <div className="flex-1" />
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">{editing ? "Save" : "Log decision"}</Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
