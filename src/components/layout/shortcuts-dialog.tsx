import { Kbd, MOD_KEY } from "@/components/shared/kbd"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useOverlays } from "@/store/overlays-context"

const GROUPS: { title: string; items: { keys: string[]; label: string }[] }[] = [
  {
    title: "Global",
    items: [
      { keys: [MOD_KEY, "K"], label: "Command palette & search" },
      { keys: [MOD_KEY, "Z"], label: "Undo" },
      { keys: ["⇧", MOD_KEY, "Z"], label: "Redo" },
      { keys: ["?"], label: "This help sheet" },
      { keys: ["["], label: "Toggle sidebar" },
    ],
  },
  {
    title: "Go to",
    items: [
      { keys: ["G", "M"], label: "Meetings" },
      { keys: ["G", "T"], label: "Tasks" },
      { keys: ["G", "D"], label: "Decisions" },
      { keys: ["G", "R"], label: "Risks" },
      { keys: ["G", "L"], label: "Timeline" },
      { keys: ["G", "A"], label: "Analytics" },
      { keys: ["G", "C"], label: "Calendar" },
      { keys: ["G", "S"], label: "Settings" },
    ],
  },
  {
    title: "Create",
    items: [
      { keys: ["N", "M"], label: "New meeting" },
      { keys: ["N", "T"], label: "New task" },
      { keys: ["N", "E"], label: "New event" },
    ],
  },
  {
    title: "Meeting editor",
    items: [
      { keys: ["/"], label: "Search transcript" },
      { keys: ["↑", "↓"], label: "Select segment" },
      { keys: ["H"], label: "Highlight segment" },
      { keys: ["C"], label: "Comment on segment" },
      { keys: ["T"], label: "Create task from segment" },
      { keys: ["E"], label: "Edit segment" },
    ],
  },
]

export function ShortcutsDialog() {
  const { shortcutsOpen, setShortcutsOpen } = useOverlays()
  return (
    <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Move around the studio without touching the mouse.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 sm:grid-cols-2">
          {GROUPS.map((group) => (
            <section key={group.title}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </h3>
              <ul className="space-y-1.5">
                {group.items.map((item) => (
                  <li key={item.label} className="flex items-center justify-between gap-3 text-[13px]">
                    <span className="text-foreground/85">{item.label}</span>
                    <span className="flex shrink-0 items-center gap-1">
                      {item.keys.map((k, i) => (
                        <Kbd key={i}>{k}</Kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
