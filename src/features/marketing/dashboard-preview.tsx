import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ListChecks, Scale, ShieldAlert } from "lucide-react"

import { AnimatedNumber } from "@/components/shared/animated-number"
import { RingProgress } from "@/components/shared/ring-progress"
import { cn } from "@/lib/utils"
import { useSettings } from "@/store/settings-context"

type Panel = "recap" | "board" | "pulse"

interface PreviewText {
  recap: string
  board: string
  pulse: string
  title: string
  live: string
  summaryHead: string
  summary: string
  decisions: string
  risks: string
  actions: string
  decisionList: string[]
  riskList: string[]
  actionList: string[]
  perWeek: string
  ease: string
}

const LABELS: Record<"en" | "es", PreviewText> = {
  en: {
    recap: "Recap",
    board: "Board",
    pulse: "Pulse",
    title: "Q3 Strategy Review",
    live: "Live",
    summaryHead: "In one paragraph",
    summary:
      "The team locked two priorities for the quarter, agreed to bring security work forward, and left with three clear follow-ups. Confidence is steady.",
    decisions: "Decisions",
    risks: "Risks",
    actions: "Follow-ups",
    decisionList: ["Focus on insights + working together", "Bring security forward to July"],
    riskList: ["Relying on a single supplier", "Promising before we’re ready"],
    actionList: ["Answer the security questions", "Sketch the friendlier welcome", "Compare the two tools"],
    perWeek: "Meetings each week",
    ease: "Calm score",
  },
  es: {
    recap: "Resumen",
    board: "Tablero",
    pulse: "Pulso",
    title: "Revisión de Estrategia Q3",
    live: "En vivo",
    summaryHead: "En un párrafo",
    summary:
      "El equipo fijó dos prioridades para el trimestre, acordó adelantar el trabajo de seguridad y salió con tres seguimientos claros. La confianza es estable.",
    decisions: "Decisiones",
    risks: "Riesgos",
    actions: "Seguimientos",
    decisionList: ["Enfocarse en ideas + colaborar", "Adelantar seguridad a julio"],
    riskList: ["Depender de un solo proveedor", "Prometer antes de estar listos"],
    actionList: ["Responder las preguntas de seguridad", "Bocetar la bienvenida amable", "Comparar las dos herramientas"],
    perWeek: "Reuniones por semana",
    ease: "Índice de calma",
  },
}

const WEEKS = [3, 5, 4, 6, 5, 7, 6, 8]
const COLUMN_TITLES = {
  en: ["To do", "Doing", "Done"],
  es: ["Por hacer", "Haciendo", "Hecho"],
}

function RecapPanel({ t }: { t: (typeof LABELS)["en"] }) {
  return (
    <div className="space-y-3">
      <div>
        <p className="font-display text-[11px] font-semibold italic text-primary">{t.summaryHead}</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/85">{t.summary}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-border/70 bg-secondary/40 p-2.5">
          <p className="flex items-center gap-1 text-[10px] font-semibold text-muted-foreground">
            <Scale className="size-3 text-chart-5" /> {t.decisions}
          </p>
          <ul className="mt-1 space-y-1">
            {t.decisionList.map((d) => (
              <li key={d} className="truncate text-[10.5px] text-foreground/75">
                · {d}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-border/70 bg-secondary/40 p-2.5">
          <p className="flex items-center gap-1 text-[10px] font-semibold text-muted-foreground">
            <ShieldAlert className="size-3 text-status-serious" /> {t.risks}
          </p>
          <ul className="mt-1 space-y-1">
            {t.riskList.map((r) => (
              <li key={r} className="flex items-center gap-1 truncate text-[10.5px] text-foreground/75">
                <span className="size-1.5 shrink-0 rounded-full bg-status-serious" /> {r}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="rounded-xl border border-border/70 bg-secondary/40 p-2.5">
        <p className="flex items-center gap-1 text-[10px] font-semibold text-muted-foreground">
          <ListChecks className="size-3 text-sage" /> {t.actions}
        </p>
        <ul className="mt-1 space-y-1">
          {t.actionList.map((a, i) => (
            <motion.li
              key={a}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className="flex items-center justify-between gap-2 text-[10.5px] text-foreground/75"
            >
              <span className="truncate">· {a}</span>
              <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/12 text-[10px] font-bold text-primary">
                +
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function BoardPanel({ lang }: { lang: "en" | "es" }) {
  const titles = COLUMN_TITLES[lang]
  const cards = [
    [{ t: lang === "en" ? "Security answers" : "Respuestas de seguridad", slot: 6 }],
    [{ t: lang === "en" ? "Friendlier welcome" : "Bienvenida amable", slot: 4 }],
    [{ t: lang === "en" ? "Ship the checklist" : "Publicar la lista", slot: 2 }],
  ]
  return (
    <div className="grid grid-cols-3 gap-2">
      {titles.map((title, ci) => (
        <div key={title} className="rounded-xl bg-secondary/45 p-1.5">
          <p className="mb-1.5 px-1 text-[9.5px] font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
          <div className="space-y-1.5">
            {cards[ci]!.map((card, i) => (
              <motion.div
                key={card.t}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 + ci * 0.05 }}
                className="rounded-lg border border-border/70 bg-card p-1.5 card-float"
              >
                <p className="text-[10px] font-medium leading-tight">{card.t}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span
                    className="size-3.5 rounded-full"
                    style={{ background: `color-mix(in oklab, var(--chart-${card.slot}) 24%, var(--card))` }}
                  />
                  {ci === 2 && <span className="text-[8px] text-success">✓</span>}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function PulsePanel({ t }: { t: (typeof LABELS)["en"] }) {
  const max = Math.max(...WEEKS)
  return (
    <div className="grid grid-cols-[1fr_auto] gap-3">
      <div className="rounded-xl border border-border/70 bg-secondary/40 p-2.5">
        <p className="text-[10px] font-semibold text-muted-foreground">{t.perWeek}</p>
        <div className="mt-2 flex h-20 items-end gap-1.5">
          {WEEKS.map((v, i) => (
            <motion.span
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${(v / max) * 100}%` }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 200, damping: 20 }}
              className="flex-1 rounded-t-[3px]"
              style={{ background: i === WEEKS.length - 1 ? "var(--primary)" : "color-mix(in oklab, var(--primary) 40%, var(--card))" }}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col items-center justify-center rounded-xl border border-border/70 bg-secondary/40 px-3 py-2">
        <RingProgress value={82} size={62} strokeWidth={6} color="var(--sage)" label={t.ease}>
          <span className="text-sm font-bold">
            <AnimatedNumber value={82} />
          </span>
        </RingProgress>
        <p className="mt-1 text-center text-[9px] font-medium text-muted-foreground">{t.ease}</p>
      </div>
    </div>
  )
}

/** Interactive product preview shown in the hero — warm paper window, switchable panels. */
export function DashboardPreview() {
  const { settings } = useSettings()
  const lang = settings.language
  const t = LABELS[lang]
  const [panel, setPanel] = useState<Panel>("recap")

  const tabs: { key: Panel; label: string }[] = [
    { key: "recap", label: t.recap },
    { key: "board", label: t.board },
    { key: "pulse", label: t.pulse },
  ]

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card card-float-lg">
      <div className="flex items-center gap-2 border-b border-border/70 bg-secondary/50 px-3.5 py-2.5">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-status-serious/70" />
          <span className="size-2.5 rounded-full bg-status-warning/70" />
          <span className="size-2.5 rounded-full bg-status-good/70" />
        </div>
        <span className="ml-2 font-display text-[12.5px] font-medium">{t.title}</span>
        <span className="ml-auto flex items-center gap-1 text-[10px] font-medium text-success">
          <span className="size-1.5 animate-pulse-soft rounded-full bg-status-good" />
          {t.live}
        </span>
      </div>

      <div className="flex gap-1 border-b border-border/70 px-3.5 pt-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setPanel(tab.key)}
            className={cn(
              "relative px-2.5 pb-2 text-[12px] font-medium transition-colors",
              panel === tab.key ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
            {panel === tab.key && (
              <motion.span layoutId="preview-tab" className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-primary" />
            )}
          </button>
        ))}
      </div>

      <div className="min-h-[188px] bg-paper p-3.5">
        <AnimatePresence mode="wait">
          <motion.div
            key={panel}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {panel === "recap" && <RecapPanel t={t} />}
            {panel === "board" && <BoardPanel lang={lang} />}
            {panel === "pulse" && <PulsePanel t={t} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
