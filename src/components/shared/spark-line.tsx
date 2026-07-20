import { cn } from "@/lib/utils"

interface SparkLineProps {
  values: number[]
  width?: number
  height?: number
  /** Current-period emphasis color; the rest of the line is de-emphasised. */
  accent?: string
  className?: string
}

/**
 * 12-point sparkline per the stat-tile contract: the series in a muted hue,
 * the current period marked in the accent, no axes or chrome.
 */
export function SparkLine({ values, width = 88, height = 28, accent = "var(--chart-1)", className }: SparkLineProps) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pad = 3
  const step = (width - pad * 2) / (values.length - 1)
  const pts = values.map((v, i) => ({
    x: pad + i * step,
    y: pad + (height - pad * 2) * (1 - (v - min) / span),
  }))
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")
  const last = pts[pts.length - 1]!
  const prev = pts[pts.length - 2]!

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn("shrink-0", className)}
      role="img"
      aria-label="trend sparkline"
    >
      <path d={path} fill="none" stroke="var(--muted-foreground)" strokeOpacity={0.45} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <path
        d={`M${prev.x.toFixed(1)},${prev.y.toFixed(1)} L${last.x.toFixed(1)},${last.y.toFixed(1)}`}
        fill="none"
        stroke={accent}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      {/* End marker with a surface ring so it stays legible over the line. */}
      <circle cx={last.x} cy={last.y} r={3.4} fill="var(--card)" />
      <circle cx={last.x} cy={last.y} r={2.2} fill={accent} />
    </svg>
  )
}
