import { motion, useReducedMotion } from "framer-motion"

import { cn } from "@/lib/utils"

interface RingProgressProps {
  /** 0–100 */
  value: number
  size?: number
  strokeWidth?: number
  /** Fill color — the track is a lighter step of the same ramp. */
  color?: string
  children?: React.ReactNode
  className?: string
  label?: string
}

/** Animated SVG progress ring (meter): fill carries state, track is the same hue lightened. */
export function RingProgress({
  value,
  size = 96,
  strokeWidth = 8,
  color = "var(--chart-1)",
  children,
  className,
  label,
}: RingProgressProps) {
  const reduced = useReducedMotion()
  const r = (size - strokeWidth) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(100, value))
  const offset = c * (1 - clamped / 100)

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-label={label}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={strokeWidth}
          stroke={`color-mix(in oklab, ${color} 16%, var(--card))`}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={strokeWidth}
          stroke={color}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduced ? offset : c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  )
}
