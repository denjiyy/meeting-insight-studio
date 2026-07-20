import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { AudioLines, CalendarPlus, Command, ListPlus, Plus } from "lucide-react"

import { useOverlays } from "@/store/overlays-context"
import { useSettings } from "@/store/settings-context"
import { cn } from "@/lib/utils"

/** Floating action button with a springy speed-dial of quick actions. */
export function Fab() {
  const [open, setOpen] = useState(false)
  const { openTaskDialog, setMeetingDialogOpen, openEventDialog, setPaletteOpen } = useOverlays()
  const { t } = useSettings()

  const actions = [
    { label: t("common.newMeeting"), icon: AudioLines, run: () => setMeetingDialogOpen(true) },
    { label: t("common.newTask"), icon: ListPlus, run: () => openTaskDialog() },
    { label: t("common.newEvent"), icon: CalendarPlus, run: () => openEventDialog() },
    { label: "Command palette", icon: Command, run: () => setPaletteOpen(true) },
  ]

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      <AnimatePresence>
        {open &&
          actions.map((action, i) => (
            <motion.button
              key={action.label}
              type="button"
              initial={{ opacity: 0, y: 14, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.85 }}
              transition={{
                type: "spring",
                stiffness: 500,
                damping: 32,
                delay: (actions.length - 1 - i) * 0.035,
              }}
              onClick={() => {
                setOpen(false)
                action.run()
              }}
              className="flex items-center gap-2 rounded-full border border-border/80 glass-strong py-2 pl-3.5 pr-4 text-[13px] font-medium card-float transition-colors hover:border-primary/40 hover:text-primary"
            >
              <action.icon className="size-4 text-primary" aria-hidden />
              {action.label}
            </motion.button>
          ))}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-label={open ? "Close quick actions" : "Open quick actions"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        className={cn(
          "flex size-13 items-center justify-center rounded-full bg-primary text-primary-foreground glow-primary outline-none",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        )}
      >
        <motion.span animate={{ rotate: open ? 45 : 0 }} transition={{ type: "spring", stiffness: 400, damping: 26 }}>
          <Plus className="size-6" strokeWidth={2.2} />
        </motion.span>
      </motion.button>
    </div>
  )
}
