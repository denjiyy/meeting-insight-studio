import { useMemo, useState } from "react"
import {
  AudioLines,
  CalendarDays,
  CalendarPlus,
  ListPlus,
  Moon,
  Palette,
  RefreshCw,
  Redo2,
  Scale,
  ShieldAlert,
  SquareKanban,
  Sun,
  SunMoon,
  Undo2,
} from "lucide-react"
import { useNavigate } from "react-router"
import { toast } from "sonner"

import { NAV_ITEMS } from "@/components/layout/nav-config"
import { Kbd } from "@/components/shared/kbd"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ACCENT_META } from "@/lib/constants"
import { buildSearchIndex, createSearcher, type SearchEntry, type SearchEntryType } from "@/lib/search"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import { useSettings } from "@/store/settings-context"
import { ACCENTS } from "@/types"

const TYPE_META: Record<SearchEntryType, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  meeting: { label: "Meetings", icon: AudioLines },
  transcript: { label: "Transcript lines", icon: AudioLines },
  task: { label: "Tasks", icon: SquareKanban },
  decision: { label: "Decisions", icon: Scale },
  risk: { label: "Risks", icon: ShieldAlert },
  event: { label: "Events", icon: CalendarDays },
}

const RESULT_ORDER: SearchEntryType[] = ["meeting", "task", "decision", "risk", "event", "transcript"]

export function CommandPalette() {
  const { paletteOpen, setPaletteOpen, openTaskDialog, setMeetingDialogOpen, openEventDialog } = useOverlays()
  const { data, undo, redo, canUndo, canRedo, resetData } = useData()
  const { settings, update, t } = useSettings()
  const navigate = useNavigate()
  const [query, setQuery] = useState("")

  const searcher = useMemo(() => createSearcher(buildSearchIndex(data)), [data])

  const results = useMemo(() => {
    if (query.trim().length < 2) return new Map<SearchEntryType, SearchEntry[]>()
    const hits = searcher.search(query.trim(), { limit: 30 })
    const grouped = new Map<SearchEntryType, SearchEntry[]>()
    for (const { item } of hits) {
      const list = grouped.get(item.type) ?? []
      if (list.length < 5) grouped.set(item.type, [...list, item])
    }
    return grouped
  }, [query, searcher])

  const close = () => {
    setPaletteOpen(false)
    setQuery("")
  }

  const run = (fn: () => void) => {
    close()
    fn()
  }

  const q = query.trim().toLowerCase()
  const matchesCommand = (label: string) => q.length < 2 || label.toLowerCase().includes(q)
  const hasResults = results.size > 0

  return (
    <Dialog open={paletteOpen} onOpenChange={(open) => (open ? setPaletteOpen(true) : close())}>
      <DialogContent className="top-[12%] max-w-xl translate-y-0 overflow-hidden p-0" showCloseButton={false}>
        <DialogHeader className="sr-only">
          <DialogTitle>Command palette</DialogTitle>
          <DialogDescription>Search the workspace or run a command</DialogDescription>
        </DialogHeader>
        <Command shouldFilter={false} className="**:data-[slot=command-input-wrapper]:h-12">
          <CommandInput
            placeholder="Search meetings, tasks, transcripts… or type a command"
            value={query}
            onValueChange={setQuery}
          />
          <CommandList className="max-h-[420px]">
            <CommandEmpty>Nothing found — try a different search.</CommandEmpty>

            {RESULT_ORDER.map((type) => {
              const items = results.get(type)
              if (!items || items.length === 0) return null
              const Meta = TYPE_META[type]
              return (
                <CommandGroup key={type} heading={Meta.label}>
                  {items.map((item) => (
                    <CommandItem
                      key={`${item.type}-${item.id}`}
                      value={`${item.type}-${item.id}`}
                      onSelect={() => run(() => navigate(item.route))}
                    >
                      <Meta.icon className="!size-4 text-muted-foreground" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{item.title}</span>
                        <span className="block truncate text-xs text-muted-foreground">{item.subtitle}</span>
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )
            })}
            {hasResults && <CommandSeparator />}

            <CommandGroup heading="Navigate">
              {NAV_ITEMS.filter((item) => matchesCommand(t(item.labelKey))).map((item) => (
                <CommandItem key={item.key} value={`nav-${item.key}`} onSelect={() => run(() => navigate(item.path))}>
                  <item.icon className="!size-4 text-muted-foreground" />
                  {t(item.labelKey)}
                  <span className="ml-auto flex gap-0.5">
                    {item.shortcut.split(" ").map((k) => (
                      <Kbd key={k}>{k.toUpperCase()}</Kbd>
                    ))}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandGroup heading="Create">
              {matchesCommand(t("common.newMeeting")) && (
                <CommandItem value="create-meeting" onSelect={() => run(() => setMeetingDialogOpen(true))}>
                  <AudioLines className="!size-4 text-muted-foreground" /> {t("common.newMeeting")}
                </CommandItem>
              )}
              {matchesCommand(t("common.newTask")) && (
                <CommandItem value="create-task" onSelect={() => run(() => openTaskDialog())}>
                  <ListPlus className="!size-4 text-muted-foreground" /> {t("common.newTask")}
                </CommandItem>
              )}
              {matchesCommand(t("common.newEvent")) && (
                <CommandItem value="create-event" onSelect={() => run(() => openEventDialog())}>
                  <CalendarPlus className="!size-4 text-muted-foreground" /> {t("common.newEvent")}
                </CommandItem>
              )}
            </CommandGroup>

            <CommandGroup heading="Preferences">
              {matchesCommand("theme light") && (
                <CommandItem value="theme-light" onSelect={() => run(() => update({ theme: "light" }))}>
                  <Sun className="!size-4 text-muted-foreground" /> Theme: Light
                </CommandItem>
              )}
              {matchesCommand("theme dark") && (
                <CommandItem value="theme-dark" onSelect={() => run(() => update({ theme: "dark" }))}>
                  <Moon className="!size-4 text-muted-foreground" /> Theme: Dark
                </CommandItem>
              )}
              {matchesCommand("theme system") && (
                <CommandItem value="theme-system" onSelect={() => run(() => update({ theme: "system" }))}>
                  <SunMoon className="!size-4 text-muted-foreground" /> Theme: System
                </CommandItem>
              )}
              {ACCENTS.filter((a) => matchesCommand(`accent ${ACCENT_META[a].label}`)).map((accent) => (
                <CommandItem
                  key={accent}
                  value={`accent-${accent}`}
                  onSelect={() =>
                    run(() => {
                      update({ accent })
                      toast(`Accent set to ${ACCENT_META[accent].label}`)
                    })
                  }
                >
                  <Palette className="!size-4 text-muted-foreground" />
                  Accent: {ACCENT_META[accent].label}
                  <span
                    aria-hidden
                    className="ml-auto size-3 rounded-full"
                    style={{ background: ACCENT_META[accent].swatch }}
                  />
                  {settings.accent === accent && <span className="text-xs text-muted-foreground">current</span>}
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandGroup heading="Data">
              {canUndo && matchesCommand("undo") && (
                <CommandItem
                  value="data-undo"
                  onSelect={() =>
                    run(() => {
                      const label = undo()
                      if (label) toast(t("common.undo"), { description: label })
                    })
                  }
                >
                  <Undo2 className="!size-4 text-muted-foreground" /> {t("common.undo")}
                </CommandItem>
              )}
              {canRedo && matchesCommand("redo") && (
                <CommandItem
                  value="data-redo"
                  onSelect={() =>
                    run(() => {
                      const label = redo()
                      if (label) toast(t("common.redo"), { description: label })
                    })
                  }
                >
                  <Redo2 className="!size-4 text-muted-foreground" /> {t("common.redo")}
                </CommandItem>
              )}
              {matchesCommand("reset demo data") && (
                <CommandItem
                  value="data-reset"
                  onSelect={() =>
                    run(() => {
                      resetData()
                      toast.success("Demo data reset")
                    })
                  }
                >
                  <RefreshCw className="!size-4 text-muted-foreground" /> Reset demo data
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
