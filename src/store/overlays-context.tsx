import { createContext, useCallback, useContext, useMemo, useState } from "react"

import type { CalendarEvent, Task } from "@/types"

/**
 * Global overlay state: command palette, quick-create dialogs and the shortcut
 * help sheet can be opened from anywhere (palette, FAB, keyboard, pages).
 */

export interface TaskDraft extends Partial<Omit<Task, "id" | "createdAt" | "order">> {}
export interface EventDraft extends Partial<Omit<CalendarEvent, "id">> {}

interface OverlaysContextValue {
  paletteOpen: boolean
  setPaletteOpen: (open: boolean) => void
  taskDraft: TaskDraft | null
  editingTaskId: string | null
  openTaskDialog: (draft?: TaskDraft, editingTaskId?: string) => void
  closeTaskDialog: () => void
  meetingDialogOpen: boolean
  setMeetingDialogOpen: (open: boolean) => void
  eventDraft: EventDraft | null
  editingEventId: string | null
  openEventDialog: (draft?: EventDraft, editingEventId?: string) => void
  closeEventDialog: () => void
  shortcutsOpen: boolean
  setShortcutsOpen: (open: boolean) => void
}

const OverlaysContext = createContext<OverlaysContextValue | null>(null)

export function OverlaysProvider({ children }: { children: React.ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [taskDraft, setTaskDraft] = useState<TaskDraft | null>(null)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [meetingDialogOpen, setMeetingDialogOpen] = useState(false)
  const [eventDraft, setEventDraft] = useState<EventDraft | null>(null)
  const [editingEventId, setEditingEventId] = useState<string | null>(null)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)

  const openTaskDialog = useCallback((draft: TaskDraft = {}, taskId?: string) => {
    setTaskDraft(draft)
    setEditingTaskId(taskId ?? null)
  }, [])
  const closeTaskDialog = useCallback(() => {
    setTaskDraft(null)
    setEditingTaskId(null)
  }, [])

  const openEventDialog = useCallback((draft: EventDraft = {}, eventId?: string) => {
    setEventDraft(draft)
    setEditingEventId(eventId ?? null)
  }, [])
  const closeEventDialog = useCallback(() => {
    setEventDraft(null)
    setEditingEventId(null)
  }, [])

  const value = useMemo(
    () => ({
      paletteOpen,
      setPaletteOpen,
      taskDraft,
      editingTaskId,
      openTaskDialog,
      closeTaskDialog,
      meetingDialogOpen,
      setMeetingDialogOpen,
      eventDraft,
      editingEventId,
      openEventDialog,
      closeEventDialog,
      shortcutsOpen,
      setShortcutsOpen,
    }),
    [
      paletteOpen,
      taskDraft,
      editingTaskId,
      openTaskDialog,
      closeTaskDialog,
      meetingDialogOpen,
      eventDraft,
      editingEventId,
      openEventDialog,
      closeEventDialog,
      shortcutsOpen,
    ],
  )

  return <OverlaysContext.Provider value={value}>{children}</OverlaysContext.Provider>
}

export function useOverlays(): OverlaysContextValue {
  const ctx = useContext(OverlaysContext)
  if (!ctx) throw new Error("useOverlays must be used within OverlaysProvider")
  return ctx
}
