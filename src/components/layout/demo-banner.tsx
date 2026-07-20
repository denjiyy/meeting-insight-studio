import { AnimatePresence, motion } from "framer-motion"
import { Sparkles, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useSettings } from "@/store/settings-context"

/** Slim dismissible banner that keeps the demo honest about where data lives. */
export function DemoBanner() {
  const { settings, update } = useSettings()

  return (
    <AnimatePresence initial={false}>
      {!settings.bannerDismissed && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="overflow-hidden"
        >
          <div className="flex items-center gap-2 border-b border-primary/15 bg-gradient-to-r from-primary/10 via-grad-b/10 to-grad-c/10 px-4 py-1.5 text-xs">
            <Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden />
            <p className="min-w-0 flex-1 truncate text-foreground/80">
              <span className="font-semibold text-foreground">Demo mode</span> — everything runs in your
              browser; data persists to localStorage only. AI output is simulated.
            </p>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Dismiss demo banner"
              className="text-muted-foreground"
              onClick={() => update({ bannerDismissed: true })}
            >
              <X />
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
