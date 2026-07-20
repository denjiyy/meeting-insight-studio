import { motion } from "framer-motion"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { AnimatedNumber } from "@/components/shared/animated-number"
import { SparkLine } from "@/components/shared/spark-line"
import { cn } from "@/lib/utils"

interface StatCardProps {
  label: string
  value: number
  format?: (n: number) => string
  /** Signed % change vs the named period. */
  delta?: number
  deltaPeriod?: string
  /** Whether an increase is good (colors the delta). Default true. */
  upIsGood?: boolean
  trend?: number[]
  icon?: LucideIcon
  accent?: string
  className?: string
}

/**
 * Stat tile per the dataviz contract: sentence-case label, semibold
 * proportional value, signed delta colored by direction × goodness, optional
 * 12-point sparkline with the current period in the accent hue.
 */
export function StatCard({
  label,
  value,
  format,
  delta,
  deltaPeriod = "vs last month",
  upIsGood = true,
  trend,
  icon: Icon,
  accent = "var(--chart-1)",
  className,
}: StatCardProps) {
  const good = delta !== undefined && (delta >= 0) === upIsGood
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={cn(
        "group relative overflow-hidden rounded-xl border border-border/70 bg-card p-4 card-float",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            {Icon && <Icon className="size-3.5" aria-hidden />}
            {label}
          </p>
          <p className="mt-1.5 text-[26px] font-semibold leading-none tracking-tight">
            <AnimatedNumber value={value} format={format} />
          </p>
          {delta !== undefined && (
            <p className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 font-semibold",
                  good ? "text-success" : "text-status-critical dark:text-[oklch(0.72_0.16_25)]",
                )}
              >
                {delta >= 0 ? (
                  <ArrowUpRight className="size-3" aria-hidden />
                ) : (
                  <ArrowDownRight className="size-3" aria-hidden />
                )}
                {delta >= 0 ? "+" : ""}
                {delta}%
              </span>
              {deltaPeriod}
            </p>
          )}
        </div>
        {trend && trend.length > 1 && <SparkLine values={trend} accent={accent} className="mt-1" />}
      </div>
    </motion.div>
  )
}
