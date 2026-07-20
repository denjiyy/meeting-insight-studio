import { Suspense } from "react"
import { Outlet, useNavigate } from "react-router"
import { toast } from "sonner"

import { EventDialog } from "@/components/dialogs/event-dialog"
import { MeetingDialog } from "@/components/dialogs/meeting-dialog"
import { TaskDialog } from "@/components/dialogs/task-dialog"
import { CommandPalette } from "@/components/layout/command-palette"
import { DemoBanner } from "@/components/layout/demo-banner"
import { Fab } from "@/components/layout/fab"
import { NAV_ITEMS } from "@/components/layout/nav-config"
import { RouteFallback } from "@/components/layout/route-fallback"
import { ShortcutsDialog } from "@/components/layout/shortcuts-dialog"
import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { useShortcuts, type ShortcutDef } from "@/hooks/use-shortcuts"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import { useSettings } from "@/store/settings-context"

/** Workspace frame: sidebar + topbar + routed page, plus every global overlay. */
export function AppShell() {
  const navigate = useNavigate()
  const { undo, redo } = useData()
  const { settings, update, t } = useSettings()
  const { setPaletteOpen, setShortcutsOpen, openTaskDialog, setMeetingDialogOpen, openEventDialog } =
    useOverlays()

  const shortcuts: ShortcutDef[] = [
    { combo: "mod+k", allowInInput: true, handler: () => setPaletteOpen(true) },
    {
      combo: "mod+z",
      handler: () => {
        const label = undo()
        if (label) toast(t("common.undo"), { description: label })
      },
    },
    {
      combo: "mod+shift+z",
      handler: () => {
        const label = redo()
        if (label) toast(t("common.redo"), { description: label })
      },
    },
    { combo: "shift+?", handler: () => setShortcutsOpen(true) },
    { combo: "[", handler: () => update({ sidebarCollapsed: !settings.sidebarCollapsed }) },
    { combo: "n t", handler: () => openTaskDialog() },
    { combo: "n m", handler: () => setMeetingDialogOpen(true) },
    { combo: "n e", handler: () => openEventDialog() },
    ...NAV_ITEMS.map((item) => ({ combo: item.shortcut, handler: () => navigate(item.path) })),
  ]
  useShortcuts(shortcuts)

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground focus:not-sr-only focus:absolute focus:left-3 focus:top-3"
      >
        Skip to content
      </a>

      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <DemoBanner />
        <Topbar />
        <main id="main-content" className="relative min-h-0 flex-1 overflow-y-auto">
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <CommandPalette />
      <TaskDialog />
      <MeetingDialog />
      <EventDialog />
      <ShortcutsDialog />
      <Fab />
    </div>
  )
}
