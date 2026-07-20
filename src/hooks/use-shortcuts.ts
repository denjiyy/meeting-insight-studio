import { useEffect, useRef } from "react"

export interface ShortcutDef {
  /** e.g. "mod+k", "shift+?", "g m" (two-key sequence), "escape", "j" */
  combo: string
  handler: (e: KeyboardEvent) => void
  /** Allow firing while an input/textarea has focus (default false). */
  allowInInput?: boolean
}

function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT" ||
    target.isContentEditable
  )
}

/**
 * Declarative keyboard shortcuts with support for modifier combos ("mod+k" =
 * ⌘K / Ctrl+K) and two-key sequences ("g m"). Sequences wait 850ms for the
 * second key, Linear-style.
 */
export function useShortcuts(defs: ShortcutDef[], enabled = true) {
  const defsRef = useRef(defs)
  defsRef.current = defs
  const pendingRef = useRef<{ first: string; at: number } | null>(null)

  useEffect(() => {
    if (!enabled) return

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      const inInput = isEditable(e.target)

      for (const def of defsRef.current) {
        const combo = def.combo.toLowerCase()

        // Two-key sequence ("g m")
        if (combo.includes(" ") && !combo.includes("+")) {
          if (inInput && !def.allowInInput) continue
          if (e.metaKey || e.ctrlKey || e.altKey) continue
          const [first, second] = combo.split(" ")
          const pending = pendingRef.current
          if (pending && pending.first === first && Date.now() - pending.at < 850 && key === second) {
            pendingRef.current = null
            e.preventDefault()
            def.handler(e)
            return
          }
          if (key === first) {
            pendingRef.current = { first: key, at: Date.now() }
            return
          }
          continue
        }

        // Modifier combo / single key
        const parts = combo.split("+")
        const wantMod = parts.includes("mod")
        const wantShift = parts.includes("shift")
        const wantAlt = parts.includes("alt")
        const mainKey = parts[parts.length - 1]!
        if (inInput && !def.allowInInput) continue
        if (wantMod !== (e.metaKey || e.ctrlKey)) continue
        if (wantShift !== e.shiftKey && mainKey !== "?") continue
        if (wantAlt !== e.altKey) continue
        if (key !== mainKey) continue
        e.preventDefault()
        def.handler(e)
        return
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [enabled])
}
