import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"

import { buildSeedNotifications } from "@/data/seed"
import { firstName } from "@/data/people"
import { uid } from "@/lib/id"
import { loadJSON, saveJSON, STORAGE_KEYS } from "@/lib/storage"
import { useData } from "@/store/data-context"
import { useSettings } from "@/store/settings-context"
import type { AppNotification, NotificationKind } from "@/types"

interface NotificationsContextValue {
  items: AppNotification[]
  unreadCount: number
  push: (n: Omit<AppNotification, "id" | "createdAt" | "read">) => void
  markRead: (id: string) => void
  markAllRead: () => void
  clearAll: () => void
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null)

/** Short, subtle chime via WebAudio — only when the user opted in. */
function playChime() {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    const ctx = new Ctor()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.4)
    osc.onended = () => void ctx.close()
  } catch {
    /* audio unavailable */
  }
}

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings()
  const { data } = useData()
  const [items, setItems] = useState<AppNotification[]>(
    () => loadJSON<AppNotification[]>(STORAGE_KEYS.notifications) ?? buildSeedNotifications(),
  )

  useEffect(() => {
    saveJSON(STORAGE_KEYS.notifications, items.slice(0, 50))
  }, [items])

  const prefsRef = useRef(settings.notifications)
  prefsRef.current = settings.notifications

  const push = useCallback((n: Omit<AppNotification, "id" | "createdAt" | "read">) => {
    const full: AppNotification = { ...n, id: uid("n"), createdAt: new Date().toISOString(), read: false }
    setItems((prev) => [full, ...prev].slice(0, 50))
    toast(n.title, { description: n.body })
    if (prefsRef.current.sound) playChime()
  }, [])

  // Ambient demo feed: an occasional fake notification while the tab is visible.
  const dataRef = useRef(data)
  dataRef.current = data
  useEffect(() => {
    if (!settings.notifications.demoFeed) return
    let timer: number

    const schedule = (delayMs: number) => {
      timer = window.setTimeout(() => {
        if (document.visibilityState === "visible") {
          const d = dataRef.current
          const prefs = prefsRef.current
          const people = d.people.filter((p) => !p.isSelf)
          const person = people[Math.floor(Math.random() * people.length)]
          const meeting = d.meetings[Math.floor(Math.random() * d.meetings.length)]
          const openTasks = d.tasks.filter((t) => t.status !== "done")
          const task = openTasks[Math.floor(Math.random() * openTasks.length)]
          const pool: { kind: NotificationKind; title: string; body: string; enabled: boolean }[] = [
            {
              kind: "mention",
              title: `${person ? firstName(person) : "A teammate"} mentioned you`,
              body: meeting ? `In “${meeting.title}” — tap to catch up on the thread.` : "Tap to catch up on the thread.",
              enabled: prefs.mentions,
            },
            {
              kind: "task",
              title: "Task nudge",
              body: task ? `“${task.title}” is waiting on you.` : "A task is waiting on you.",
              enabled: true,
            },
            {
              kind: "meeting",
              title: "Summary refreshed",
              body: meeting ? `Insights for “${meeting.title}” were re-generated.` : "Meeting insights were re-generated.",
              enabled: true,
            },
          ]
          const options = pool.filter((p) => p.enabled)
          const chosen = options[Math.floor(Math.random() * options.length)]
          if (chosen) push({ kind: chosen.kind, title: chosen.title, body: chosen.body })
        }
        schedule(45_000 + Math.random() * 50_000)
      }, delayMs)
    }

    schedule(25_000)
    return () => window.clearTimeout(timer)
  }, [settings.notifications.demoFeed, push])

  const markRead = useCallback((id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }, [])

  const markAllRead = useCallback(() => {
    setItems((prev) => prev.map((n) => (n.read ? n : { ...n, read: true })))
  }, [])

  const clearAll = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({
      items,
      unreadCount: items.filter((n) => !n.read).length,
      push,
      markRead,
      markAllRead,
      clearAll,
    }),
    [items, push, markRead, markAllRead, clearAll],
  )

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext)
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider")
  return ctx
}
