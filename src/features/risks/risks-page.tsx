import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { AudioLines, Plus, ShieldAlert, ShieldCheck } from "lucide-react"
import { Link, useSearchParams } from "react-router"

import { PageHeader } from "@/components/layout/page-header"
import { RiskStatusBadge } from "@/components/shared/badges"
import { EmptyState } from "@/components/shared/empty-state"
import { PageTransition, staggerContainer, staggerItem } from "@/components/shared/page-transition"
import { RingProgress } from "@/components/shared/ring-progress"
import { StatCard } from "@/components/shared/stat-card"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { useData } from "@/store/data-context"
import { useSettings } from "@/store/settings-context"
import type { Risk, RiskStatus } from "@/types"
import { RiskSheet } from "./risk-sheet"

function scoreColor(score: number): string {
  if (score >= 15) return "var(--status-critical)"
  if (score >= 9) return "var(--status-serious)"
  if (score >= 5) return "var(--status-warning)"
  return "var(--status-good)"
}

/** 5×5 likelihood × impact grid with clickable risk dots. */
function RiskMatrix({ risks, onOpen }: { risks: Risk[]; onOpen: (id: string) => void }) {
  return (
    <div className="rounded-xl border border-border/70 bg-card p-4 card-float">
      <h3 className="text-sm font-semibold">Risk matrix</h3>
      <p className="mb-3 mt-0.5 text-xs text-muted-foreground">Likelihood × impact — click a dot to open</p>
      <div className="flex gap-2">
        <div
          className="flex items-center justify-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground"
          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
        >
          Impact →
        </div>
        <div className="flex-1">
          <div className="grid grid-cols-5 gap-1" role="grid" aria-label="Risk matrix, impact by likelihood">
            {[5, 4, 3, 2, 1].map((impact) =>
              [1, 2, 3, 4, 5].map((likelihood) => {
                const cellRisks = risks.filter((r) => r.impact === impact && r.likelihood === likelihood)
                const score = impact * likelihood
                return (
                  <div
                    key={`${impact}-${likelihood}`}
                    role="gridcell"
                    aria-label={`Impact ${impact}, likelihood ${likelihood}: ${cellRisks.length} risks`}
                    className="relative flex aspect-square items-center justify-center rounded-md"
                    style={{
                      background: `color-mix(in oklab, ${scoreColor(score)} ${6 + score * 1.6}%, var(--card))`,
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-center gap-1 p-1">
                      {cellRisks.map((risk) => (
                        <Tooltip key={risk.id}>
                          <TooltipTrigger asChild>
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.35 }}
                              whileTap={{ scale: 0.9 }}
                              aria-label={risk.title}
                              onClick={() => onOpen(risk.id)}
                              className={cn(
                                "size-3.5 rounded-full ring-2 ring-card transition-opacity",
                                risk.status === "resolved" && "opacity-35",
                              )}
                              style={{ background: scoreColor(score) }}
                            />
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-56">
                            <p className="font-medium">{risk.title}</p>
                            <p className="text-[10px] opacity-80 capitalize">{risk.status}</p>
                          </TooltipContent>
                        </Tooltip>
                      ))}
                    </div>
                  </div>
                )
              }),
            )}
          </div>
          <p className="mt-1.5 text-center text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Likelihood →
          </p>
        </div>
      </div>
    </div>
  )
}

export function RisksPage() {
  const { data, peopleById } = useData()
  const { t } = useSettings()
  const [searchParams, setSearchParams] = useSearchParams()
  const [sheetTarget, setSheetTarget] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<RiskStatus | "all">("all")

  const linked = searchParams.get("risk")
  useEffect(() => {
    if (linked && data.risks.some((r) => r.id === linked)) {
      setSheetTarget(linked)
      setSearchParams({}, { replace: true })
    }
  }, [linked, data.risks, setSearchParams])

  const open = data.risks.filter((r) => r.status === "open")
  const mitigating = data.risks.filter((r) => r.status === "mitigating")
  const active = data.risks.filter((r) => r.status !== "resolved")
  const avgScore = useMemo(() => {
    if (active.length === 0) return 0
    const total = active.reduce((acc, r) => acc + r.likelihood * r.impact, 0)
    return Math.round((total / active.length / 25) * 100)
  }, [active])

  const visible = useMemo(
    () =>
      (statusFilter === "all" ? data.risks : data.risks.filter((r) => r.status === statusFilter)).slice().sort(
        (a, b) => b.likelihood * b.impact - a.likelihood * a.impact,
      ),
    [data.risks, statusFilter],
  )

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <PageHeader
          title={t("nav.risks")}
          description={t("pageDesc.risks")}
          actions={
            <Button onClick={() => setSheetTarget("new")} className="glow-primary">
              <Plus className="size-4" /> Flag risk
            </Button>
          }
        />

        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          <StatCard label="Open risks" value={open.length} icon={ShieldAlert} upIsGood={false} delta={-12} deltaPeriod="vs last month" />
          <StatCard label="Being mitigated" value={mitigating.length} icon={ShieldCheck} delta={8} deltaPeriod="vs last month" />
          <div className="flex items-center gap-4 rounded-xl border border-border/70 bg-card p-4 card-float">
            <RingProgress value={avgScore} size={72} strokeWidth={7} color={scoreColor((avgScore / 100) * 25)} label="Portfolio risk score">
              <span className="text-base font-semibold">{avgScore}</span>
            </RingProgress>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Portfolio risk score</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground/80">
                Average of likelihood × impact across active risks.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
          <RiskMatrix risks={data.risks} onOpen={setSheetTarget} />

          <div>
            <Tabs
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as RiskStatus | "all")}
              className="mb-3"
            >
              <TabsList className="h-8">
                <TabsTrigger value="all" className="text-xs">
                  All · {data.risks.length}
                </TabsTrigger>
                <TabsTrigger value="open" className="text-xs">
                  Open · {open.length}
                </TabsTrigger>
                <TabsTrigger value="mitigating" className="text-xs">
                  Mitigating · {mitigating.length}
                </TabsTrigger>
                <TabsTrigger value="resolved" className="text-xs">
                  Resolved
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {visible.length === 0 ? (
              <EmptyState
                icon={ShieldCheck}
                title="Nothing here"
                description="No risks with this status — that's usually good news."
              />
            ) : (
              <motion.ul variants={staggerContainer} initial="hidden" animate="show" className="space-y-2">
                {visible.map((risk) => {
                  const owner = peopleById.get(risk.ownerId)
                  const meeting = data.meetings.find((m) => m.id === risk.meetingId)
                  const score = risk.likelihood * risk.impact
                  return (
                    <motion.li key={risk.id} variants={staggerItem}>
                      <button
                        type="button"
                        onClick={() => setSheetTarget(risk.id)}
                        className="group flex w-full items-start gap-3 rounded-xl border border-border/70 bg-card p-3.5 text-left card-float transition-all hover:-translate-y-0.5 hover:border-primary/35 hover:card-float-lg"
                      >
                        <span
                          className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                          style={{ background: scoreColor(score) }}
                          aria-label={`Score ${score} of 25`}
                        >
                          {score}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="text-[13.5px] font-medium leading-snug">{risk.title}</span>
                            <RiskStatusBadge status={risk.status} />
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
                            {risk.detail}
                          </span>
                          <span className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                            {owner && (
                              <span className="inline-flex items-center gap-1.5">
                                <UserAvatar person={owner} size="xs" /> {owner.name.split(" ")[0]}
                              </span>
                            )}
                            {meeting && (
                              <Link
                                to={`/app/meetings/${meeting.id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex min-w-0 items-center gap-1 hover:text-primary"
                              >
                                <AudioLines className="size-3 shrink-0" aria-hidden />
                                <span className="truncate">{meeting.title}</span>
                              </Link>
                            )}
                            <span>
                              L{risk.likelihood} · I{risk.impact}
                            </span>
                          </span>
                        </span>
                      </button>
                    </motion.li>
                  )
                })}
              </motion.ul>
            )}
          </div>
        </div>
      </div>

      <RiskSheet target={sheetTarget} onClose={() => setSheetTarget(null)} />
    </PageTransition>
  )
}
