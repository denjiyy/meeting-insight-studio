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
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { RISK_STATUS_META } from "@/lib/constants"
import { uid } from "@/lib/id"
import { SELF_ID } from "@/data/people"
import { useData } from "@/store/data-context"
import { RISK_STATUSES, type Risk } from "@/types"

const riskSchema = z.object({
  title: z.string().trim().min(2, "Name the risk"),
  detail: z.string(),
  likelihood: z.number().min(1).max(5),
  impact: z.number().min(1).max(5),
  status: z.enum(RISK_STATUSES),
  ownerId: z.string().min(1),
  meetingId: z.string(),
})

type RiskFormValues = z.infer<typeof riskSchema>
const NONE = "__none__"

const SCALE_WORDS = ["Very low", "Low", "Medium", "High", "Very high"]

interface RiskSheetProps {
  target: string | null
  onClose: () => void
}

export function RiskSheet({ target, onClose }: RiskSheetProps) {
  const { data, addItem, updateItem, removeItem } = useData()
  const editing = target && target !== "new" ? data.risks.find((r) => r.id === target) : undefined
  const open = target !== null

  const form = useForm<RiskFormValues>({
    resolver: zodResolver(riskSchema),
    defaultValues: {
      title: "",
      detail: "",
      likelihood: 3,
      impact: 3,
      status: "open",
      ownerId: SELF_ID,
      meetingId: NONE,
    },
  })

  useEffect(() => {
    if (!open) return
    form.reset({
      title: editing?.title ?? "",
      detail: editing?.detail ?? "",
      likelihood: editing?.likelihood ?? 3,
      impact: editing?.impact ?? 3,
      status: editing?.status ?? "open",
      ownerId: editing?.ownerId ?? SELF_ID,
      meetingId: editing?.meetingId ?? NONE,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, target])

  const onSubmit = (values: RiskFormValues) => {
    const normalized = {
      ...values,
      title: values.title.trim(),
      detail: values.detail.trim(),
      meetingId: values.meetingId === NONE ? null : values.meetingId,
    }
    if (editing) {
      updateItem("risks", editing.id, normalized, `Edit risk “${normalized.title.slice(0, 40)}”`)
      toast.success("Risk updated")
    } else {
      const risk: Risk = { id: uid("r"), ...normalized, createdAt: new Date().toISOString() }
      addItem("risks", risk, `Flag risk “${risk.title.slice(0, 40)}”`)
      toast.success("Risk flagged", { description: risk.title })
    }
    onClose()
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{editing ? "Edit risk" : "Flag a risk"}</SheetTitle>
          <SheetDescription>Position it on the matrix and give it an owner.</SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 px-4 pb-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Risk</FormLabel>
                  <FormControl>
                    <Input placeholder="What could go wrong?" {...field} />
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
                  <FormLabel>Detail</FormLabel>
                  <FormControl>
                    <Textarea rows={3} placeholder="Trigger, blast radius, mitigation ideas…" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="likelihood"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex w-full items-center justify-between">
                    Likelihood
                    <span className="text-xs font-normal text-muted-foreground">
                      {SCALE_WORDS[field.value - 1]}
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Slider
                      min={1}
                      max={5}
                      step={1}
                      value={[field.value]}
                      onValueChange={([v]) => field.onChange(v)}
                      aria-label="Likelihood"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="impact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex w-full items-center justify-between">
                    Impact
                    <span className="text-xs font-normal text-muted-foreground">
                      {SCALE_WORDS[field.value - 1]}
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Slider
                      min={1}
                      max={5}
                      step={1}
                      value={[field.value]}
                      onValueChange={([v]) => field.onChange(v)}
                      aria-label="Impact"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <FormControl>
                    <ToggleGroup
                      type="single"
                      variant="outline"
                      value={field.value}
                      onValueChange={(v) => v && field.onChange(v)}
                      className="w-full"
                    >
                      {RISK_STATUSES.map((s) => (
                        <ToggleGroupItem key={s} value={s} className="flex-1 text-xs">
                          {RISK_STATUS_META[s].label}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </FormControl>
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-3">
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
            </div>
            <SheetFooter className="flex-row gap-2 px-0">
              {editing && (
                <Button
                  type="button"
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  onClick={() => {
                    removeItem("risks", editing.id, `Delete risk “${editing.title.slice(0, 40)}”`)
                    toast("Risk deleted", { description: "Press ⌘Z to undo." })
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
              <Button type="submit">{editing ? "Save" : "Flag risk"}</Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
