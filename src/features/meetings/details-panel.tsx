import { useState } from "react"
import { ArrowRight, Trash2 } from "lucide-react"
import { useNavigate } from "react-router"
import { toast } from "sonner"

import { ChipPicker, PeoplePicker } from "@/components/dialogs/pickers"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { PriorityBadge, RiskStatusBadge, TaskStatusIcon } from "@/components/shared/badges"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { MEETING_TAGS } from "@/lib/constants"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import type { Meeting } from "@/types"

/** Editable meeting metadata + linked tasks/decisions/risks. */
export function DetailsPanel({ meeting }: { meeting: Meeting }) {
  const { data, updateItem, removeItem } = useData()
  const { openTaskDialog } = useOverlays()
  const navigate = useNavigate()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const patch = (values: Partial<Meeting>, label: string) =>
    updateItem("meetings", meeting.id, values, label)

  const linkedTasks = data.tasks.filter((t) => t.meetingId === meeting.id)
  const linkedDecisions = data.decisions.filter((d) => d.meetingId === meeting.id)
  const linkedRisks = data.risks.filter((r) => r.meetingId === meeting.id)

  return (
    <div className="h-full space-y-5 overflow-y-auto p-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="m-date" className="text-xs">
            Date
          </Label>
          <Input
            id="m-date"
            type="date"
            value={meeting.date}
            onChange={(e) => e.target.value && patch({ date: e.target.value }, "Reschedule meeting")}
            className="h-8"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-time" className="text-xs">
            Start
          </Label>
          <Input
            id="m-time"
            type="time"
            value={meeting.startTime}
            onChange={(e) => e.target.value && patch({ startTime: e.target.value }, "Reschedule meeting")}
            className="h-8"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-duration" className="text-xs">
            Duration (min)
          </Label>
          <Input
            id="m-duration"
            type="number"
            min={15}
            max={240}
            step={15}
            value={meeting.durationMin}
            onChange={(e) => {
              const v = Number(e.target.value)
              if (v >= 15 && v <= 240) patch({ durationMin: v }, "Change duration")
            }}
            className="h-8"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="m-location" className="text-xs">
            Location
          </Label>
          <Input
            id="m-location"
            value={meeting.location}
            onChange={(e) => patch({ location: e.target.value }, "Change location")}
            className="h-8"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Attendees</Label>
        <PeoplePicker
          people={data.people}
          value={meeting.attendeeIds}
          onChange={(ids) => ids.length > 0 && patch({ attendeeIds: ids }, "Change attendees")}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Tags</Label>
        <ChipPicker
          options={MEETING_TAGS}
          value={meeting.tags}
          onChange={(tags) => patch({ tags }, "Change tags")}
          ariaLabel="Meeting tags"
        />
      </div>

      {(linkedTasks.length > 0 || linkedDecisions.length > 0 || linkedRisks.length > 0) && (
        <>
          <Separator />
          <div className="space-y-4">
            {linkedTasks.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Linked tasks · {linkedTasks.length}
                </p>
                <ul className="space-y-1">
                  {linkedTasks.map((task) => (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() => openTaskDialog({}, task.id)}
                        className="flex w-full items-center gap-2 rounded-lg border border-border/60 bg-card/60 px-2.5 py-1.5 text-left text-xs transition-colors hover:border-primary/40"
                      >
                        <TaskStatusIcon status={task.status} />
                        <span className="min-w-0 flex-1 truncate">{task.title}</span>
                        <PriorityBadge priority={task.priority} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {linkedDecisions.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Decisions · {linkedDecisions.length}
                </p>
                <ul className="space-y-1">
                  {linkedDecisions.map((d) => (
                    <li key={d.id}>
                      <button
                        type="button"
                        onClick={() => navigate(`/app/decisions?decision=${d.id}`)}
                        className="flex w-full items-center gap-2 rounded-lg border border-border/60 bg-card/60 px-2.5 py-1.5 text-left text-xs transition-colors hover:border-primary/40"
                      >
                        <span className="min-w-0 flex-1 truncate">{d.title}</span>
                        <ArrowRight className="size-3 shrink-0 text-muted-foreground" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {linkedRisks.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Risks · {linkedRisks.length}
                </p>
                <ul className="space-y-1">
                  {linkedRisks.map((r) => (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => navigate(`/app/risks?risk=${r.id}`)}
                        className="flex w-full items-center gap-2 rounded-lg border border-border/60 bg-card/60 px-2.5 py-1.5 text-left text-xs transition-colors hover:border-primary/40"
                      >
                        <span className="min-w-0 flex-1 truncate">{r.title}</span>
                        <RiskStatusBadge status={r.status} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </>
      )}

      <Separator />
      <Button variant="outline" size="sm" onClick={() => setConfirmDelete(true)} className="text-destructive hover:text-destructive">
        <Trash2 /> Delete meeting
      </Button>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete “${meeting.title}”?`}
        description="The meeting and its transcript are removed. You can undo afterwards with ⌘Z."
        confirmLabel="Delete meeting"
        destructive
        onConfirm={() => {
          removeItem("meetings", meeting.id, `Delete “${meeting.title}”`)
          toast.success("Meeting deleted")
          navigate("/app/meetings")
        }}
      />
    </div>
  )
}
