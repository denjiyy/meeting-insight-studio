import { useMemo, useState } from "react"
import {
  differenceInCalendarDays,
  format,
  isWithinInterval,
  parseISO,
  startOfWeek,
  subWeeks,
} from "date-fns"
import { AudioLines, Clock, ListChecks, Scale } from "lucide-react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts"

import { PageHeader } from "@/components/layout/page-header"
import { AXIS_PROPS, ChartCard, ChartTooltipContent, GRID_PROPS } from "@/components/shared/chart-bits"
import { PageTransition } from "@/components/shared/page-transition"
import { RingProgress } from "@/components/shared/ring-progress"
import { StatCard } from "@/components/shared/stat-card"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useFakeLoading } from "@/hooks/use-fake-loading"
import { chartColor } from "@/lib/constants"
import { toDate } from "@/lib/dates"
import { deriveInsights } from "@/lib/fake-ai"
import { useData } from "@/store/data-context"
import { useSettings } from "@/store/settings-context"

type RangeKey = "4w" | "8w" | "12w"
const RANGE_WEEKS: Record<RangeKey, number> = { "4w": 4, "8w": 8, "12w": 12 }

/** Ordinal blue ramp for the ordered task stages (see dataviz sequential spec). */
const STAGE_COLORS = { todo: "#86b6ef", "in-progress": "#3987e5", review: "#1c5cab" } as const

export function AnalyticsPage() {
  const { data, peopleById } = useData()
  const { t } = useSettings()
  const [range, setRange] = useState<RangeKey>("8w")
  const loading = useFakeLoading("analytics", 750)

  const model = useMemo(() => {
    const weeksCount = RANGE_WEEKS[range]
    const now = new Date()
    const windowStart = startOfWeek(subWeeks(now, weeksCount - 1), { weekStartsOn: 1 })
    const prevWindowStart = subWeeks(windowStart, weeksCount)

    const weeks = Array.from({ length: weeksCount }, (_, i) => {
      const start = subWeeks(startOfWeek(now, { weekStartsOn: 1 }), weeksCount - 1 - i)
      return { start, label: format(start, "MMM d") }
    })
    const weekIndex = (d: Date) => {
      const idx = Math.floor(differenceInCalendarDays(d, weeks[0]!.start) / 7)
      return idx >= 0 && idx < weeksCount ? idx : -1
    }

    const inWindow = (d: Date) => isWithinInterval(d, { start: windowStart, end: now })
    const inPrevWindow = (d: Date) =>
      isWithinInterval(d, { start: prevWindowStart, end: windowStart })

    const processed = data.meetings.filter((m) => m.status === "processed")
    const windowMeetings = processed.filter((m) => inWindow(toDate(m.date, m.startTime)))
    const prevMeetings = processed.filter((m) => inPrevWindow(toDate(m.date, m.startTime)))

    // Weekly meeting volume + hours
    const meetingsPerWeek = weeks.map((w) => ({ week: w.label, meetings: 0, hours: 0 }))
    for (const m of windowMeetings) {
      const idx = weekIndex(toDate(m.date, m.startTime))
      if (idx >= 0) {
        meetingsPerWeek[idx]!.meetings += 1
        meetingsPerWeek[idx]!.hours = Math.round((meetingsPerWeek[idx]!.hours + m.durationMin / 60) * 10) / 10
      }
    }

    // Task flow: created vs completed
    const taskFlow = weeks.map((w) => ({ week: w.label, created: 0, completed: 0 }))
    for (const task of data.tasks) {
      const cIdx = weekIndex(parseISO(task.createdAt))
      if (cIdx >= 0) taskFlow[cIdx]!.created += 1
      if (task.completedAt) {
        const dIdx = weekIndex(parseISO(task.completedAt))
        if (dIdx >= 0) taskFlow[dIdx]!.completed += 1
      }
    }

    // Hours by tag (primary tag)
    const tagHours = new Map<string, number>()
    for (const m of windowMeetings) {
      const tag = m.tags[0] ?? "untagged"
      tagHours.set(tag, (tagHours.get(tag) ?? 0) + m.durationMin / 60)
    }
    const hoursByTag = [...tagHours.entries()]
      .map(([tag, hours]) => ({ tag, hours: Math.round(hours * 10) / 10 }))
      .sort((a, b) => b.hours - a.hours)

    // Speaker share from transcript word counts (real derived data)
    const wordTotals = new Map<string, number>()
    let allWords = 0
    for (const m of windowMeetings) {
      const insights = deriveInsights(m)
      for (const [pid, words] of Object.entries(insights.wordsBySpeaker)) {
        wordTotals.set(pid, (wordTotals.get(pid) ?? 0) + words)
        allWords += words
      }
    }
    const speakerShare = [...wordTotals.entries()]
      .map(([personId, words]) => ({
        personId,
        words,
        pct: allWords > 0 ? Math.round((words / allWords) * 100) : 0,
      }))
      .sort((a, b) => b.words - a.words)

    // Workload: open tasks per assignee, stacked by stage
    const workload = data.people.map((p) => ({
      person: p.name.split(" ")[0]!,
      personId: p.id,
      todo: data.tasks.filter((task) => task.assigneeId === p.id && (task.status === "todo" || task.status === "backlog")).length,
      "in-progress": data.tasks.filter((task) => task.assigneeId === p.id && task.status === "in-progress").length,
      review: data.tasks.filter((task) => task.assigneeId === p.id && task.status === "review").length,
    }))

    // Headline stats + deltas vs previous window
    const hours = windowMeetings.reduce((acc, m) => acc + m.durationMin / 60, 0)
    const prevHours = prevMeetings.reduce((acc, m) => acc + m.durationMin / 60, 0)
    const pctDelta = (cur: number, prev: number) =>
      prev === 0 ? (cur > 0 ? 100 : 0) : Math.round(((cur - prev) / prev) * 100)

    const actionsCaptured = data.tasks.filter(
      (task) => task.meetingId && inWindow(parseISO(task.createdAt)),
    ).length
    const prevActions = data.tasks.filter(
      (task) => task.meetingId && inPrevWindow(parseISO(task.createdAt)),
    ).length
    const decisionsLogged = data.decisions.filter((d) => inWindow(parseISO(d.date))).length
    const prevDecisions = data.decisions.filter((d) => inPrevWindow(parseISO(d.date))).length

    const doneTasks = data.tasks.filter((task) => task.status === "done").length
    const completion = data.tasks.length > 0 ? Math.round((doneTasks / data.tasks.length) * 100) : 0

    const activeRisks = data.risks.filter((r) => r.status !== "resolved")
    const riskScore =
      activeRisks.length === 0
        ? 0
        : Math.round(
            (activeRisks.reduce((acc, r) => acc + r.likelihood * r.impact, 0) / activeRisks.length / 25) * 100,
          )

    return {
      weeks,
      meetingsPerWeek,
      taskFlow,
      hoursByTag,
      speakerShare,
      workload,
      stats: {
        meetings: { value: windowMeetings.length, delta: pctDelta(windowMeetings.length, prevMeetings.length) },
        hours: { value: Math.round(hours * 10) / 10, delta: pctDelta(hours, prevHours) },
        actions: { value: actionsCaptured, delta: pctDelta(actionsCaptured, prevActions) },
        decisions: { value: decisionsLogged, delta: pctDelta(decisionsLogged, prevDecisions) },
      },
      completion,
      doneTasks,
      riskScore,
      activeRiskCount: activeRisks.length,
    }
  }, [data, range])

  const rangeLabel = `vs previous ${RANGE_WEEKS[range]} weeks`
  const meetingsTrend = model.meetingsPerWeek.map((w) => w.meetings)
  const hoursTrend = model.meetingsPerWeek.map((w) => w.hours)
  const actionsTrend = model.taskFlow.map((w) => w.created)
  const completedTrend = model.taskFlow.map((w) => w.completed)

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Skeleton className="h-8 w-44" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl skeleton-shimmer" />
          ))}
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-xl skeleton-shimmer" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <PageHeader
          title={t("nav.analytics")}
          description={t("pageDesc.analytics")}
          actions={
            <Tabs value={range} onValueChange={(v) => setRange(v as RangeKey)}>
              <TabsList className="h-8">
                <TabsTrigger value="4w" className="text-xs">
                  4 weeks
                </TabsTrigger>
                <TabsTrigger value="8w" className="text-xs">
                  8 weeks
                </TabsTrigger>
                <TabsTrigger value="12w" className="text-xs">
                  12 weeks
                </TabsTrigger>
              </TabsList>
            </Tabs>
          }
        />

        {/* Headline stats */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Meetings held" value={model.stats.meetings.value} delta={model.stats.meetings.delta} deltaPeriod={rangeLabel} icon={AudioLines} trend={meetingsTrend} upIsGood={false} />
          <StatCard label="Hours in meetings" value={model.stats.hours.value} format={(n) => `${(Math.round(n * 10) / 10).toLocaleString()}h`} delta={model.stats.hours.delta} deltaPeriod={rangeLabel} icon={Clock} trend={hoursTrend} upIsGood={false} />
          <StatCard label="Action items captured" value={model.stats.actions.value} delta={model.stats.actions.delta} deltaPeriod={rangeLabel} icon={ListChecks} trend={actionsTrend} />
          <StatCard label="Decisions logged" value={model.stats.decisions.value} delta={model.stats.decisions.delta} deltaPeriod={rangeLabel} icon={Scale} />
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {/* Meetings per week — single series, no legend */}
          <ChartCard
            title="Meetings per week"
            subtitle="Volume of processed conversations"
            table={{
              headers: ["Week", "Meetings", "Hours"],
              rows: model.meetingsPerWeek.map((w) => [w.week, w.meetings, w.hours]),
            }}
          >
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={model.meetingsPerWeek} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                  <defs>
                    <linearGradient id="fillMeetings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid {...GRID_PROPS} />
                  <XAxis dataKey="week" {...AXIS_PROPS} />
                  <YAxis {...AXIS_PROPS} allowDecimals={false} />
                  <RechartsTooltip
                    content={<ChartTooltipContent />}
                    cursor={{ stroke: "var(--chart-axis)", strokeWidth: 1 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="meetings"
                    name="Meetings"
                    stroke="var(--chart-1)"
                    strokeWidth={2}
                    fill="url(#fillMeetings)"
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
                    animationDuration={600}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* Task flow — two series, legend present */}
          <ChartCard
            title="Task throughput"
            subtitle="Created vs completed per week"
            legend={[
              { label: "Created", color: "var(--chart-1)", kind: "line" },
              { label: "Completed", color: "var(--chart-2)", kind: "line" },
            ]}
            table={{
              headers: ["Week", "Created", "Completed"],
              rows: model.taskFlow.map((w) => [w.week, w.created, w.completed]),
            }}
          >
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={model.taskFlow} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                  <CartesianGrid {...GRID_PROPS} />
                  <XAxis dataKey="week" {...AXIS_PROPS} />
                  <YAxis {...AXIS_PROPS} allowDecimals={false} />
                  <RechartsTooltip
                    content={<ChartTooltipContent />}
                    cursor={{ stroke: "var(--chart-axis)", strokeWidth: 1 }}
                  />
                  <Line type="monotone" dataKey="created" name="Created" stroke="var(--chart-1)" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} animationDuration={600} />
                  <Line type="monotone" dataKey="completed" name="Completed" stroke="var(--chart-2)" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} animationDuration={600} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* Hours by tag — single series bars */}
          <ChartCard
            title="Meeting hours by focus"
            subtitle="Where the time actually goes"
            table={{
              headers: ["Focus", "Hours"],
              rows: model.hoursByTag.map((r) => [r.tag, r.hours]),
            }}
          >
            <div style={{ height: Math.max(160, model.hoursByTag.length * 40 + 40) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={model.hoursByTag} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 8 }}>
                  <CartesianGrid stroke="var(--chart-grid)" horizontal={false} />
                  <XAxis type="number" {...AXIS_PROPS} unit="h" />
                  <YAxis type="category" dataKey="tag" {...AXIS_PROPS} width={86} />
                  <RechartsTooltip
                    content={<ChartTooltipContent valueFormat={(v) => `${v}h`} />}
                    cursor={{ fill: "color-mix(in oklab, var(--foreground) 4%, transparent)" }}
                  />
                  <Bar dataKey="hours" name="Hours" fill="var(--chart-1)" barSize={18} radius={[0, 4, 4, 0]} animationDuration={600} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* Workload — stacked stages, ordinal ramp */}
          <ChartCard
            title="Open workload by teammate"
            subtitle="Backlog + active + review, stacked"
            legend={[
              { label: "To do", color: STAGE_COLORS.todo },
              { label: "In progress", color: STAGE_COLORS["in-progress"] },
              { label: "In review", color: STAGE_COLORS.review },
            ]}
            table={{
              headers: ["Teammate", "To do", "In progress", "In review"],
              rows: model.workload.map((w) => [w.person, w.todo, w["in-progress"], w.review]),
            }}
          >
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={model.workload} margin={{ top: 8, right: 12, bottom: 0, left: -22 }}>
                  <CartesianGrid {...GRID_PROPS} />
                  <XAxis dataKey="person" {...AXIS_PROPS} />
                  <YAxis {...AXIS_PROPS} allowDecimals={false} />
                  <RechartsTooltip
                    content={<ChartTooltipContent />}
                    cursor={{ fill: "color-mix(in oklab, var(--foreground) 4%, transparent)" }}
                  />
                  {/* 2px card-colored stroke = the surface gap between stacked segments */}
                  <Bar dataKey="todo" name="To do" stackId="w" fill={STAGE_COLORS.todo} barSize={20} stroke="var(--card)" strokeWidth={1} animationDuration={600} />
                  <Bar dataKey="in-progress" name="In progress" stackId="w" fill={STAGE_COLORS["in-progress"]} barSize={20} stroke="var(--card)" strokeWidth={1} animationDuration={600} />
                  <Bar dataKey="review" name="In review" stackId="w" fill={STAGE_COLORS.review} barSize={20} stroke="var(--card)" strokeWidth={1} radius={[4, 4, 0, 0]} animationDuration={600} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* Speaker participation — meter list keyed by entity colors */}
          <ChartCard
            title="Speaker participation"
            subtitle="Share of words across processed meetings"
            table={{
              headers: ["Speaker", "Words", "Share"],
              rows: model.speakerShare.map((s) => [
                peopleById.get(s.personId)?.name ?? s.personId,
                s.words.toLocaleString(),
                `${s.pct}%`,
              ]),
            }}
          >
            <ul className="space-y-2.5 py-1">
              {model.speakerShare.map((row) => {
                const person = peopleById.get(row.personId)
                if (!person) return null
                const color = chartColor(person.colorSlot)
                return (
                  <li key={row.personId} className="flex items-center gap-2.5">
                    <UserAvatar person={person} size="sm" withTooltip />
                    <span className="w-16 truncate text-xs">{person.name.split(" ")[0]}</span>
                    <span
                      className="h-5 flex-1 overflow-hidden rounded-[4px]"
                      style={{ background: `color-mix(in oklab, ${color} 14%, var(--card))` }}
                      role="img"
                      aria-label={`${person.name}: ${row.pct}% of words`}
                    >
                      <span
                        className="block h-full rounded-[4px] transition-[width] duration-700 ease-out"
                        style={{ width: `${row.pct}%`, background: color }}
                      />
                    </span>
                    <span className="w-9 text-right text-xs font-semibold tabular-nums">{row.pct}%</span>
                  </li>
                )
              })}
              {model.speakerShare.length === 0 && (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  No processed meetings in this range.
                </p>
              )}
            </ul>
          </ChartCard>

          {/* Delivery health — meters */}
          <ChartCard
            title="Delivery health"
            subtitle="Risk pressure vs follow-through"
            table={{
              headers: ["Metric", "Value"],
              rows: [
                ["Portfolio risk score", `${model.riskScore} / 100`],
                ["Active risks", model.activeRiskCount],
                ["Action completion", `${model.completion}%`],
                ["Tasks done", model.doneTasks],
              ],
            }}
          >
            <div className="flex flex-wrap items-center justify-around gap-4 py-3">
              <div className="flex flex-col items-center gap-2">
                <RingProgress
                  value={model.riskScore}
                  size={104}
                  strokeWidth={9}
                  label="Portfolio risk score"
                  color={
                    model.riskScore >= 55
                      ? "var(--status-critical)"
                      : model.riskScore >= 30
                        ? "var(--status-warning)"
                        : "var(--status-good)"
                  }
                >
                  <span className="text-center">
                    <span className="block text-xl font-semibold">{model.riskScore}</span>
                    <span className="block text-[9.5px] text-muted-foreground">risk</span>
                  </span>
                </RingProgress>
                <p className="text-[11px] text-muted-foreground">{model.activeRiskCount} active risks</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <RingProgress value={model.completion} size={104} strokeWidth={9} color="var(--chart-2)" label="Action completion">
                  <span className="text-center">
                    <span className="block text-xl font-semibold">{model.completion}%</span>
                    <span className="block text-[9.5px] text-muted-foreground">done</span>
                  </span>
                </RingProgress>
                <p className="text-[11px] text-muted-foreground">{model.doneTasks} tasks completed</p>
              </div>
              <div className="max-w-44">
                <p className="text-xs font-medium">Completed per week</p>
                <div className="mt-1 flex items-end gap-1" aria-hidden>
                  {completedTrend.map((v, i) => (
                    <span
                      key={i}
                      className="w-3 rounded-t-[3px] bg-chart-2 transition-all duration-500"
                      style={{ height: 8 + v * 14, opacity: i === completedTrend.length - 1 ? 1 : 0.45 }}
                    />
                  ))}
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                  Latest week highlighted; scoped to the selected range.
                </p>
              </div>
            </div>
          </ChartCard>
        </div>
      </div>
    </PageTransition>
  )
}
