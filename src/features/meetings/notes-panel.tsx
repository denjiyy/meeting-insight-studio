import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Check, NotebookPen } from "lucide-react"

import { Textarea } from "@/components/ui/textarea"
import { useData } from "@/store/data-context"
import type { Meeting } from "@/types"

/** Free-form notes with debounced autosave and a saved indicator. */
export function NotesPanel({ meeting }: { meeting: Meeting }) {
  const { updateItem } = useData()
  const [draft, setDraft] = useState(meeting.notes)
  const [savedTick, setSavedTick] = useState(0)
  const timer = useRef<number | undefined>(undefined)
  const meetingId = meeting.id

  // Re-sync when switching meetings (or after undo).
  useEffect(() => setDraft(meeting.notes), [meetingId, meeting.notes])

  const onChange = (value: string) => {
    setDraft(value)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      updateItem("meetings", meetingId, { notes: value }, "Edit notes")
      setSavedTick((t) => t + 1)
    }, 700)
  }

  const words = draft.trim() ? draft.trim().split(/\s+/).length : 0

  return (
    <div className="flex h-full min-h-0 flex-col p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <NotebookPen className="size-3.5 text-primary" aria-hidden /> Private notes
        </p>
        <span className="flex items-center gap-2 text-[10.5px] text-muted-foreground">
          {words} words
          <AnimatePresence>
            {savedTick > 0 && (
              <motion.span
                key={savedTick}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="inline-flex items-center gap-0.5 text-success"
              >
                <Check className="size-3" /> Saved
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </div>
      <Textarea
        value={draft}
        onChange={(e) => onChange(e.target.value)}
        placeholder={"Jot prep questions, context or follow-ups…\nNotes autosave locally and are yours alone."}
        className="min-h-0 flex-1 resize-none border-border/60 bg-card/60 text-[13px] leading-relaxed"
        aria-label="Meeting notes"
      />
    </div>
  )
}
