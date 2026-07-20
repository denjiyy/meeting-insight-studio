import { useMemo, useState } from "react"
import { motion } from "framer-motion"
import { CalendarClock, Copy, ExternalLink, ListChecks, MapPin, Scale, Trash2 } from "lucide-react"
import { useNavigate } from "react-router"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { staggerItem } from "@/components/shared/page-transition"
import { TagChip } from "@/components/shared/badges"
import { AvatarStack } from "@/components/shared/user-avatar"
import { Badge } from "@/components/ui/badge"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { chartColor } from "@/lib/constants"
import { formatDay, formatDuration, formatTimeRange } from "@/lib/dates"
import { deriveInsights } from "@/lib/fake-ai"
import { uid } from "@/lib/id"
import { useData } from "@/store/data-context"
import type { Meeting } from "@/types"

export function MeetingCard({ meeting }: { meeting: Meeting }) {
  const navigate = useNavigate()
  const { data, addItem, removeItem } = useData()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const attendees = data.people.filter((p) => meeting.attendeeIds.includes(p.id))
  const insights = useMemo(() => deriveInsights(meeting), [meeting])
  const scheduled = meeting.status === "scheduled"

  const duplicate = () => {
    const id = uid("m")
    const copy: Meeting = {
      ...meeting,
      id,
      title: `${meeting.title} (copy)`,
      createdAt: new Date().toISOString(),
      sections: meeting.sections.map((sec, sIdx) => ({
        ...sec,
        id: `${id}-sec-${sIdx}`,
        segments: sec.segments.map((seg, gIdx) => ({
          ...seg,
          id: `${id}-seg-${sIdx}-${gIdx}`,
          comments: [],
        })),
      })),
    }
    addItem("meetings", copy, `Duplicate “${meeting.title}”`)
    toast.success("Meeting duplicated", { description: copy.title })
  }

  const open = () => navigate(`/app/meetings/${meeting.id}`)

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <motion.article
            variants={staggerItem}
            whileHover={{ y: -3 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="group relative cursor-pointer overflow-hidden rounded-xl border border-border/70 bg-card p-4 card-float transition-shadow hover:card-float-lg"
            onClick={open}
            onKeyDown={(e) => {
              if (e.key === "Enter") open()
            }}
            tabIndex={0}
            role="link"
            aria-label={`Open meeting ${meeting.title}`}
          >
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-0.5 opacity-80"
              style={{ background: chartColor(meeting.colorSlot) }}
            />
            <div className="flex items-start justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
                <CalendarClock className="size-3.5" aria-hidden />
                {formatDay(meeting.date)} · {formatTimeRange(meeting.date, meeting.startTime, meeting.durationMin)}
              </p>
              {scheduled ? (
                <Badge variant="secondary" className="text-[10px]">
                  Scheduled
                </Badge>
              ) : (
                <span className="text-[10.5px] font-medium text-muted-foreground/70">
                  {formatDuration(meeting.durationMin)}
                </span>
              )}
            </div>

            <h3 className="mt-2 line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight group-hover:text-primary">
              {meeting.title}
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3" aria-hidden /> {meeting.location}
            </p>

            {!scheduled && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1 rounded-md bg-secondary/80 px-1.5 py-0.5">
                  <Scale className="size-3 text-chart-5" aria-hidden /> {insights.decisions.length} decisions
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-secondary/80 px-1.5 py-0.5">
                  <ListChecks className="size-3 text-chart-2" aria-hidden /> {insights.actions.length} actions
                </span>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between gap-2">
              <AvatarStack people={attendees} max={4} />
              <div className="flex gap-1">
                {meeting.tags.slice(0, 2).map((tag) => (
                  <TagChip key={tag} label={tag} />
                ))}
              </div>
            </div>
          </motion.article>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={open}>
            <ExternalLink className="size-4" /> Open
          </ContextMenuItem>
          <ContextMenuItem onClick={duplicate}>
            <Copy className="size-4" /> Duplicate
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="size-4" /> Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete “${meeting.title}”?`}
        description="The meeting and its transcript are removed from the workspace. You can undo this afterwards."
        confirmLabel="Delete meeting"
        destructive
        onConfirm={() => {
          removeItem("meetings", meeting.id, `Delete “${meeting.title}”`)
          toast.success("Meeting deleted", { description: meeting.title })
        }}
      />
    </>
  )
}
