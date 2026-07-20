import { useId, useState } from "react"
import { Table2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

interface TooltipEntry {
  dataKey?: string | number
  name?: string | number
  value?: number | string
  color?: string
}

interface ChartTooltipContentProps {
  active?: boolean
  payload?: TooltipEntry[]
  label?: string | number
  valueFormat?: (v: number) => string
}

/**
 * Recharts tooltip: glass card, value leads (strong), series name follows,
 * keyed by a short stroke of the series color — per the dataviz interaction spec.
 */
export function ChartTooltipContent({
  active,
  payload,
  label,
  valueFormat = (v) => String(v),
}: ChartTooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null
  return (
    <div className="rounded-lg glass-strong card-float px-3 py-2 text-xs">
      {label !== undefined && <p className="mb-1 font-medium text-muted-foreground">{String(label)}</p>}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={String(entry.dataKey)} className="flex items-center gap-2">
            <span
              aria-hidden
              className="h-0.5 w-3 shrink-0 rounded-full"
              style={{ background: entry.color ?? "var(--chart-1)" }}
            />
            <span className="font-semibold tabular-nums">
              {typeof entry.value === "number" ? valueFormat(entry.value) : entry.value}
            </span>
            <span className="text-muted-foreground">{entry.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Legend swatch row (used when a chart has ≥ 2 series). */
export function ChartLegend({
  items,
  className,
}: {
  items: { label: string; color: string; kind?: "line" | "rect" }[]
  className?: string
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-1", className)}>
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
          {item.kind === "line" ? (
            <span aria-hidden className="h-0.5 w-3.5 rounded-full" style={{ background: item.color }} />
          ) : (
            <span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: item.color }} />
          )}
          {item.label}
        </span>
      ))}
    </div>
  )
}

export interface ChartTable {
  headers: string[]
  rows: (string | number)[][]
}

interface ChartCardProps {
  title: string
  subtitle?: string
  /** Accessible table twin — every chart ships one. */
  table: ChartTable
  legend?: { label: string; color: string; kind?: "line" | "rect" }[]
  children: React.ReactNode
  className?: string
}

/** Chart container with title, optional legend, and a chart ⇄ table toggle. */
export function ChartCard({ title, subtitle, table, legend, children, className }: ChartCardProps) {
  const [showTable, setShowTable] = useState(false)
  const captionId = useId()

  return (
    <section
      aria-labelledby={captionId}
      className={cn("flex flex-col rounded-xl border border-border/70 bg-card p-4 card-float", className)}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h3 id={captionId} className="text-sm font-semibold">
            {title}
          </h3>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-muted-foreground"
              aria-pressed={showTable}
              onClick={() => setShowTable((v) => !v)}
            >
              <Table2 className="size-3.5" />
              <span className="sr-only">Toggle table view</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">{showTable ? "Show chart" : "View as table"}</TooltipContent>
        </Tooltip>
      </div>
      {legend && legend.length > 1 && !showTable && <ChartLegend items={legend} className="mb-2" />}
      {showTable ? (
        <div className="max-h-64 overflow-auto rounded-lg border border-border/60">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-muted/80 backdrop-blur">
              <tr>
                {table.headers.map((h) => (
                  <th key={h} className="px-3 py-2 text-left font-medium text-muted-foreground">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i} className="border-t border-border/60">
                  {row.map((cell, j) => (
                    <td key={j} className={cn("px-3 py-1.5", j > 0 && "tabular-nums")}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </section>
  )
}

/** Shared axis props for recharts — hairline, recessive, solid. */
export const AXIS_PROPS = {
  stroke: "var(--chart-axis)",
  fontSize: 11,
  tickLine: false,
  axisLine: { stroke: "var(--chart-grid)" },
} as const

export const GRID_PROPS = {
  stroke: "var(--chart-grid)",
  vertical: false,
} as const
