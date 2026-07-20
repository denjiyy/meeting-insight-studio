import { useEffect, useRef, useState } from "react"
import { formatDistanceToNow } from "date-fns"
import { Check, Highlighter, ListPlus, MessageSquare, Pencil, Trash2, X } from "lucide-react"
import { toast } from "sonner"

import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { chartColor } from "@/lib/constants"
import { formatClock } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import type { Meeting, TranscriptSection, TranscriptSegment as Segment } from "@/types"

function HighlightedText({ text, term }: { text: string; term: string }) {
  if (!term) return <>{text}</>
  const parts = text.split(new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"))
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === term.toLowerCase() ? (
          <mark key={i} className="rounded-sm bg-chart-3/35 px-0.5 text-foreground">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}

interface TranscriptSegmentRowProps {
  meeting: Meeting
  section: TranscriptSection
  segment: Segment
  selected: boolean
  editing: boolean
  commentOpen: boolean
  flashed: boolean
  searchTerm: string
  isActiveMatch: boolean
  onSelect: () => void
  onStartEdit: () => void
  onStopEdit: () => void
  onCommentOpenChange: (open: boolean) => void
  registerNode: (el: HTMLDivElement | null) => void
}

export function TranscriptSegmentRow({
  meeting,
  section,
  segment,
  selected,
  editing,
  commentOpen,
  flashed,
  searchTerm,
  isActiveMatch,
  onSelect,
  onStartEdit,
  onStopEdit,
  onCommentOpenChange,
  registerNode,
}: TranscriptSegmentRowProps) {
  const { peopleById, updateSegment, addComment, removeComment, apply } = useData()
  const { openTaskDialog } = useOverlays()
  const speaker = peopleById.get(segment.speakerId)
  const [draft, setDraft] = useState(segment.text)
  const [commentDraft, setCommentDraft] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (editing) {
      setDraft(segment.text)
      requestAnimationFrame(() => {
        textareaRef.current?.focus()
        textareaRef.current?.setSelectionRange(segment.text.length, segment.text.length)
      })
    }
  }, [editing, segment.text])

  const saveEdit = () => {
    const text = draft.trim()
    if (text && text !== segment.text) {
      updateSegment(meeting.id, section.id, segment.id, { text }, "Edit transcript line")
    }
    onStopEdit()
  }

  const toggleHighlight = () => {
    updateSegment(
      meeting.id,
      section.id,
      segment.id,
      { highlighted: !segment.highlighted },
      segment.highlighted ? "Remove highlight" : "Highlight line",
    )
  }

  const createTask = () => {
    openTaskDialog({
      title: segment.text.length > 90 ? `${segment.text.slice(0, 87)}…` : segment.text,
      description: `From “${meeting.title}” at ${formatClock(segment.atSec)}.`,
      meetingId: meeting.id,
      assigneeId: segment.speakerId,
      status: "todo",
    })
  }

  const deleteSegment = () => {
    apply("Delete transcript line", (d) => ({
      ...d,
      meetings: d.meetings.map((m) =>
        m.id === meeting.id
          ? {
              ...m,
              sections: m.sections.map((sec) =>
                sec.id === section.id
                  ? { ...sec, segments: sec.segments.filter((s) => s.id !== segment.id) }
                  : sec,
              ),
            }
          : m,
      ),
    }))
    toast("Transcript line deleted", { description: "Press ⌘Z to undo." })
  }

  const submitComment = () => {
    const text = commentDraft.trim()
    if (!text) return
    addComment(meeting.id, section.id, segment.id, text)
    setCommentDraft("")
  }

  return (
    <div
      ref={registerNode}
      data-segment-id={segment.id}
      onClick={onSelect}
      onDoubleClick={onStartEdit}
      className={cn(
        "group relative rounded-lg px-3 py-2 transition-colors duration-200",
        selected ? "bg-primary/[0.06] ring-1 ring-primary/35" : "hover:bg-accent/50",
        isActiveMatch && "ring-2 ring-chart-3/70",
        flashed && "bg-primary/12",
      )}
    >
      <div className="flex items-start gap-2.5">
        <UserAvatar person={speaker ?? { id: "?", name: "Unknown", role: "", initials: "?", colorSlot: 1 }} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span
              className="text-xs font-semibold"
              style={{ color: speaker ? `color-mix(in oklab, ${chartColor(speaker.colorSlot)} 70%, var(--foreground))` : undefined }}
            >
              {speaker?.name ?? "Unknown"}
            </span>
            <span className="font-mono text-[10px] tabular-nums text-muted-foreground/70">
              {formatClock(segment.atSec)}
            </span>
            {segment.comments.length > 0 && !commentOpen && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onCommentOpenChange(true)
                }}
                className="inline-flex items-center gap-0.5 text-[10px] font-medium text-primary hover:underline"
              >
                <MessageSquare className="size-2.5" /> {segment.comments.length}
              </button>
            )}
          </div>

          {editing ? (
            <div className="mt-1.5" onClick={(e) => e.stopPropagation()}>
              <Textarea
                ref={textareaRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) saveEdit()
                  if (e.key === "Escape") onStopEdit()
                }}
                rows={3}
                className="text-[13px] leading-relaxed"
                aria-label="Edit transcript line"
              />
              <div className="mt-1.5 flex items-center gap-1.5">
                <Button size="xs" onClick={saveEdit}>
                  <Check /> Save
                </Button>
                <Button size="xs" variant="ghost" onClick={onStopEdit}>
                  <X /> Cancel
                </Button>
                <span className="text-[10.5px] text-muted-foreground">⌘⏎ to save · Esc to cancel</span>
              </div>
            </div>
          ) : (
            <p className="mt-0.5 text-[13px] leading-relaxed text-foreground/90">
              <span className={cn(segment.highlighted && "highlight-mark")}>
                <HighlightedText text={segment.text} term={searchTerm} />
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Hover / selection toolbar */}
      {!editing && (
        <div
          className={cn(
            "absolute -top-2.5 right-2 flex items-center gap-0.5 rounded-lg border border-border/80 glass-strong p-0.5 opacity-0 shadow-sm transition-opacity",
            "group-hover:opacity-100 focus-within:opacity-100",
            (selected || commentOpen) && "opacity-100",
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={segment.highlighted ? "Remove highlight" : "Highlight"}
                aria-pressed={segment.highlighted}
                onClick={toggleHighlight}
                className={cn(segment.highlighted && "text-chart-3")}
              >
                <Highlighter />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Highlight · H</TooltipContent>
          </Tooltip>

          <Popover open={commentOpen} onOpenChange={onCommentOpenChange}>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon-xs" aria-label="Comments">
                    <MessageSquare />
                  </Button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent>Comment · C</TooltipContent>
            </Tooltip>
            <PopoverContent align="end" sideOffset={8} className="w-80 p-3">
              <p className="mb-2 text-xs font-semibold">Comments</p>
              {segment.comments.length > 0 && (
                <ul className="mb-2 max-h-44 space-y-2 overflow-y-auto pr-1">
                  {segment.comments.map((c) => {
                    const author = peopleById.get(c.authorId)
                    return (
                      <li key={c.id} className="group/comment flex items-start gap-2">
                        {author && <UserAvatar person={author} size="xs" />}
                        <div className="min-w-0 flex-1 rounded-lg bg-muted/70 px-2.5 py-1.5">
                          <p className="flex items-center justify-between gap-2 text-[10.5px] text-muted-foreground">
                            <span className="font-medium text-foreground/80">{author?.name}</span>
                            {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed">{c.text}</p>
                        </div>
                        <button
                          type="button"
                          aria-label="Delete comment"
                          onClick={() => removeComment(meeting.id, section.id, segment.id, c.id)}
                          className="mt-1 text-muted-foreground/50 opacity-0 transition-opacity hover:text-destructive group-hover/comment:opacity-100"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
              <div className="flex gap-1.5">
                <Textarea
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      submitComment()
                    }
                  }}
                  placeholder="Add a comment…"
                  rows={1}
                  className="min-h-8 flex-1 resize-none text-xs"
                  aria-label="New comment"
                />
                <Button size="sm" onClick={submitComment} disabled={!commentDraft.trim()}>
                  Post
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-xs" aria-label="Create task from line" onClick={createTask}>
                <ListPlus />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Create task · T</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-xs" aria-label="Edit line" onClick={onStartEdit}>
                <Pencil />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Edit · E</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Delete line"
                onClick={deleteSegment}
                className="hover:text-destructive"
              >
                <Trash2 />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete line</TooltipContent>
          </Tooltip>
        </div>
      )}
    </div>
  )
}
