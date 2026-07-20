import { useEffect } from "react"
import {
  ArrowRight,
  CalendarDays,
  ChartNoAxesColumn,
  ListChecks,
  Lock,
  Scale,
  ScrollText,
  ShieldAlert,
  Sparkles,
  Waypoints,
  type LucideIcon,
} from "lucide-react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { APP_NAME } from "@/lib/constants"
import { FEATURE_KEYS, type FeatureKey } from "./content"
import { useMarketingContent } from "./use-marketing-content"
import { JumpLink, Kicker, SectionFront, useEditionDate } from "./marketing-ui"

const ICONS: Record<FeatureKey, LucideIcon> = {
  summaries: Sparkles,
  transcript: ScrollText,
  board: ListChecks,
  decisions: Scale,
  risks: ShieldAlert,
  timeline: Waypoints,
  analytics: ChartNoAxesColumn,
  calendar: CalendarDays,
  private: Lock,
}

export function FeaturesPage() {
  const c = useMarketingContent()
  const date = useEditionDate()

  useEffect(() => {
    document.title = `${c.features.title} — ${APP_NAME}`
  }, [c.features.title])

  return (
    <>
      <SectionFront
        kicker={c.editorial.kickers.features}
        title={c.features.title}
        dek={c.features.lede}
        edition={c.editorial.edition}
        date={date}
      />

      <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
        {/* Feature "articles" set as authentic newspaper columns */}
        <div className="columns-1 gap-7 sm:columns-2 lg:columns-3 [column-rule:1px_solid_var(--border)]">
          {FEATURE_KEYS.map((key, i) => {
            const item = c.features.items[key]
            const Icon = ICONS[key]
            return (
              <article key={key} className="mb-7 break-inside-avoid border-t border-foreground/25 pt-4">
                <div className="flex items-center gap-2">
                  <span className="font-sans text-[11px] font-semibold tabular-nums text-primary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Icon className="size-4 text-primary" />
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold leading-snug">{item.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            )
          })}
        </div>

        {/* Closing notice */}
        <div className="my-14 border-2 border-foreground/70 p-8 text-center sm:p-12">
          <Kicker>{c.editorial.notice}</Kicker>
          <h2 className="mx-auto mt-3 max-w-xl text-balance font-display text-3xl font-black tracking-tight sm:text-4xl">
            {c.features.closingTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
            {c.features.closingBody}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg" className="rounded-full glow-primary">
              <Link to="/app/meetings">
                {c.cta.openDemo} <ArrowRight className="size-4" />
              </Link>
            </Button>
            <JumpLink to="/how-it-works">
              {c.editorial.continued} {c.nav.how}
            </JumpLink>
          </div>
        </div>
      </div>
    </>
  )
}
