import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowRight, Check, ListChecks, Plus, Scale, ShieldAlert, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { RingProgress } from "@/components/shared/ring-progress"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { formatClock } from "@/lib/dates"
import { uid } from "@/lib/id"
import { cn } from "@/lib/utils"
import { useData } from "@/store/data-context"
import type { InsightSeverity, Meeting, MeetingInsights, Task } from "@/types"
import type { TranscriptJump } from "./transcript-panel"

const SEVERITY_COLOR: Record<InsightSeverity, string> = {
  high: "var(--status-critical)",
  medium: "var(--status-warning)",
  low: "var(--status-good)",
}

function SectionHeading({ icon: Icon, children, count }: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode; count?: number }) {
  return (
    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
      <Icon className="size-3.5 text-primary" aria-hidden />
      {children}
      {count !== undefined && (
        <span className="rounded-full bg-muted px-1.5 text-[10px] tabular-nums">{count}</span>
      )}
    </h3>
  )
}

interface InsightsPanelProps {
  meeting: Meeting
  insights: MeetingInsights
  generating: boolean
  onJump: TranscriptJump
}

/** The simulated-AI summary panel. Regenerates (with a shimmer) on transcript edits. */
export function InsightsPanel({ meeting, insights, generating, onJump }: InsightsPanelProps) {
  const { data, peopleById, addItem, undo } = useData()
  const [added, setAdded] = useState<Set<string>>(new Set())

  const addAction = (insightId: string, text: string, speakerId: string) => {
    const siblings = data.tasks.filter((t) => t.status === "todo")
    const task: Task = {
      id: uid("t"),
      title: text.replace(/[.…]$/, ""),
      description: `Captured from “${meeting.title}”.`,
      status: "todo",
      priority: "medium",
      assigneeId: speakerId,
      dueDate: null,
      labels: [],
      meetingId: meeting.id,
      order: Math.max(0, ...siblings.map((t) => t.order)) + 1,
      createdAt: new Date().toISOString(),
      completedAt: null,
    }
    addItem("tasks", task, `Add action “${task.title.slice(0, 40)}”`)
    setAdded((prev) => new Set(prev).add(insightId))
    toast.success("Added to board", {
      description: task.title,
      action: { label: "Undo", onClick: () => undo() },
    })
  }

  const jumpProps = (sectionId: string, segmentId: string) => ({
    role: "button" as const,
    tabIndex: 0,
    onClick: () => onJump(sectionId, segmentId),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter") onJump(sectionId, segmentId)
    },
  })

  return (
    <div className="relative h-full overflow-y-auto">
      <div className="ai-border m-3 rounded-xl">
        <div className="p-4">
          {/* Header */}
          <div className="mb-4 flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <motion.span
                animate={generating ? { rotate: [0, 12, -8, 0], scale: [1, 1.15, 1] } : {}}
                transition={{ duration: 0.9, repeat: generating ? Infinity : 0 }}
                className="text-primary"
              >
                <Sparkles className="size-4" aria-hidden />
              </motion.span>
              AI Insights
            </p>
            <span className="rounded-full border border-border/70 bg-muted/70 px-2 py-px text-[9.5px] font-semibold uppercase tracking-wider text-muted-foreground">
              Simulated
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {generating ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
                aria-live="polite"
                aria-label="Re-analyzing transcript"
              >
                <p className="flex items-center gap-2 text-xs text-primary">
                  <span className="inline-flex size-1.5 animate-pulse-soft rounded-full bg-primary" />
                  Re-reading the transcript…
                </p>
                {[3, 2, 3].map((lines, g) => (
                  <div key={g} className="space-y-2">
                    <Skeleton className="h-3 w-24 skeleton-shimmer" />
                    {Array.from({ length: lines }).map((_, i) => (
                      <Skeleton key={i} className={cn("h-3 skeleton-shimmer", i % 2 ? "w-4/5" : "w-full")} />
                    ))}
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-5"
              >
                {/* Summary */}
                <div>
                  <SectionHeading icon={Sparkles}>Summary</SectionHeading>
                  <p className="mt-2 text-[13px] leading-relaxed text-foreground/90">{insights.summary}</p>
                  {insights.topics.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {insights.topics.map((topic) => (
                        <span
                          key={topic}
                          className="rounded-full bg-primary/10 px-2 py-0.5 text-[10.5px] font-medium text-primary"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Decisions */}
                {insights.decisions.length > 0 && (
                  <div>
                    <SectionHeading icon={Scale} count={insights.decisions.length}>
                      Decisions
                    </SectionHeading>
                    <ul className="mt-2 space-y-1.5">
                      {insights.decisions.map((item) => {
                        const speaker = peopleById.get(item.speakerId)
                        return (
                          <li
                            key={item.id}
                            {...jumpProps(item.sectionId, item.segmentId)}
                            className="group flex cursor-pointer items-start gap-2 rounded-lg border border-border/60 bg-card/60 px-2.5 py-2 transition-colors hover:border-primary/40 hover:bg-primary/[0.04]"
                          >
                            {speaker && <UserAvatar person={speaker} size="xs" withTooltip />}
                            <span className="min-w-0 flex-1 text-xs leading-relaxed">{item.text}</span>
                            <span className="shrink-0 font-mono text-[9.5px] tabular-nums text-muted-foreground/70 group-hover:text-primary">
                              {formatClock(item.atSec)}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}

                {/* Risks */}
                {insights.risks.length > 0 && (
                  <div>
                    <SectionHeading icon={ShieldAlert} count={insights.risks.length}>
                      Risks
                    </SectionHeading>
                    <ul className="mt-2 space-y-1.5">
                      {insights.risks.map((item) => (
                        <li
                          key={item.id}
                          {...jumpProps(item.sectionId, item.segmentId)}
                          className="group flex cursor-pointer items-start gap-2 rounded-lg border border-border/60 bg-card/60 px-2.5 py-2 transition-colors hover:border-primary/40 hover:bg-primary/[0.04]"
                        >
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span
                                className="mt-1 size-2 shrink-0 rounded-full"
                                style={{ background: SEVERITY_COLOR[item.severity] }}
                                aria-label={`${item.severity} severity`}
                              />
                            </TooltipTrigger>
                            <TooltipContent className="capitalize">{item.severity} severity</TooltipContent>
                          </Tooltip>
                          <span className="min-w-0 flex-1 text-xs leading-relaxed">{item.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Action items */}
                {insights.actions.length > 0 && (
                  <div>
                    <SectionHeading icon={ListChecks} count={insights.actions.length}>
                      Action items
                    </SectionHeading>
                    <ul className="mt-2 space-y-1.5">
                      {insights.actions.map((item) => {
                        const speaker = peopleById.get(item.speakerId)
                        const isAdded = added.has(item.id)
                        return (
                          <li
                            key={item.id}
                            className="flex items-start gap-2 rounded-lg border border-border/60 bg-card/60 px-2.5 py-2"
                          >
                            {speaker && <UserAvatar person={speaker} size="xs" withTooltip />}
                            <span className="min-w-0 flex-1 text-xs leading-relaxed">{item.text}</span>
                            <Button
                              size="xs"
                              variant={isAdded ? "ghost" : "outline"}
                              disabled={isAdded}
                              onClick={() => addAction(item.id, item.text, item.speakerId)}
                              className={cn("shrink-0", isAdded && "text-success")}
                            >
                              {isAdded ? (
                                <>
                                  <Check /> Added
                                </>
                              ) : (
                                <>
                                  <Plus /> Board
                                </>
                              )}
                            </Button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}

                {/* Next steps */}
                {insights.nextSteps.length > 0 && (
                  <div>
                    <SectionHeading icon={ArrowRight}>Next steps</SectionHeading>
                    <ol className="mt-2 space-y-1.5">
                      {insights.nextSteps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-xs leading-relaxed">
                          <span className="mt-px flex size-4.5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                            {i + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Meeting risk meter */}
                {meeting.status === "processed" && (
                  <div className="flex items-center gap-4 rounded-lg border border-border/60 bg-card/60 p-3">
                    <RingProgress
                      value={insights.riskScore}
                      size={64}
                      strokeWidth={6}
                      label="Meeting risk score"
                      color={
                        insights.riskScore >= 55
                          ? "var(--status-critical)"
                          : insights.riskScore >= 30
                            ? "var(--status-warning)"
                            : "var(--status-good)"
                      }
                    >
                      <span className="text-sm font-semibold">{insights.riskScore}</span>
                    </RingProgress>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold">Risk reading</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
                        Derived from flagged concerns, blockers and dependencies in this conversation.
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
