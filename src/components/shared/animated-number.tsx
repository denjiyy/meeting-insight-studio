import { useEffect, useRef } from "react"
import { animate, useReducedMotion } from "framer-motion"

interface AnimatedNumberProps {
  value: number
  /** Format the in-flight value (default: rounded, locale-grouped). */
  format?: (n: number) => string
  className?: string
}

/** Count-up number that re-animates from its previous value on change. */
export function AnimatedNumber({ value, format, className }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const prevRef = useRef(0)
  const formatRef = useRef(format)
  formatRef.current = format
  const reduced = useReducedMotion()

  useEffect(() => {
    const fmt = formatRef.current ?? ((n: number) => Math.round(n).toLocaleString())
    const from = prevRef.current
    prevRef.current = value
    const node = ref.current
    if (!node) return
    if (reduced) {
      node.textContent = fmt(value)
      return
    }
    const controls = animate(from, value, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        node.textContent = fmt(v)
      },
    })
    return () => controls.stop()
  }, [value, reduced])

  const fmt = format ?? ((n: number) => Math.round(n).toLocaleString())
  return (
    <span ref={ref} className={className}>
      {fmt(0)}
    </span>
  )
}
