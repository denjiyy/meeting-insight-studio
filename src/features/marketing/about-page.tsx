import { useEffect } from "react"
import { ArrowRight, HandHeart, Leaf, Lock } from "lucide-react"
import { Link } from "react-router"

import { AnimatedNumber } from "@/components/shared/animated-number"
import { Button } from "@/components/ui/button"
import { APP_NAME } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { useMarketingContent } from "./use-marketing-content"
import { JumpLink, Kicker, Reveal, Rule, SectionFront, useEditionDate } from "./marketing-ui"

const PRINCIPLE_ICONS = [HandHeart, Leaf, Lock]

export function AboutPage() {
  const c = useMarketingContent()
  const date = useEditionDate()

  useEffect(() => {
    document.title = `${c.about.title} — ${APP_NAME}`
  }, [c.about.title])

  const principles = [c.about.principles.human, c.about.principles.calm, c.about.principles.yours]

  return (
    <>
      <SectionFront
        kicker={c.editorial.kickers.about}
        title={c.about.title}
        dek={c.about.lede}
        edition={c.editorial.edition}
        date={date}
      />

      <div className="mx-auto max-w-6xl px-5 pt-12 sm:px-8">
        {/* Story as an editorial article in newspaper columns */}
        <Reveal>
          <div className="columns-1 gap-8 text-[16px] leading-[1.75] text-foreground/85 [hyphens:auto] md:columns-2 md:[column-rule:1px_solid_var(--border)] [&>p]:mb-4 [&>p]:break-inside-avoid-column md:[&>p]:text-justify">
            {c.about.story.map((para, i) => (
              <p
                key={i}
                className={cn(
                  i === 0 &&
                    "first-letter:mr-2 first-letter:float-left first-letter:font-display first-letter:text-[3.6rem] first-letter:font-semibold first-letter:leading-[0.72] first-letter:text-primary",
                )}
              >
                {para}
              </p>
            ))}
          </div>
        </Reveal>

        {/* Stats as a boxed "by the numbers" table */}
        <Reveal className="mt-12">
          <div className="border-y-2 border-foreground/70">
            <div className="grid grid-cols-2 divide-x divide-foreground/15 sm:grid-cols-4">
              {c.about.stats.map((stat) => {
                const numeric = Number(stat.value.replace(/[^0-9.]/g, ""))
                const suffix = stat.value.replace(/[0-9.]/g, "")
                const animatable = /^[0-9]/.test(stat.value)
                return (
                  <div key={stat.label} className="px-4 py-6 text-center">
                    <p className="font-display text-4xl font-black text-primary sm:text-5xl">
                      {animatable ? (
                        <>
                          <AnimatedNumber value={numeric} />
                          {suffix}
                        </>
                      ) : (
                        stat.value
                      )}
                    </p>
                    <p className="mt-1.5 font-sans text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                      {stat.label}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </Reveal>

        {/* Principles as briefs */}
        <section className="mt-14">
          <div className="flex items-center gap-3">
            <Kicker>{c.about.principlesTitle}</Kicker>
            <span className="h-px flex-1 bg-foreground/20" />
          </div>
          <div className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-3 sm:divide-x sm:divide-foreground/15">
            {principles.map((p, i) => {
              const Icon = PRINCIPLE_ICONS[i]!
              return (
                <Reveal key={p.title} delay={i * 0.06} className={cn(i > 0 && "sm:pl-8")}>
                  <Icon className="size-5 text-primary" />
                  <h3 className="mt-3 font-display text-lg font-semibold">{p.title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">{p.body}</p>
                </Reveal>
              )
            })}
          </div>
        </section>

        {/* Closing */}
        <Rule className="mt-14 border-t-2" />
        <div className="flex flex-col items-center justify-between gap-6 py-10 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{c.home.finalTitle}</h2>
            <p className="mt-2 max-w-md text-[14.5px] text-muted-foreground">{c.home.finalBody}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg" className="rounded-full glow-primary">
              <Link to="/app/meetings">
                {c.cta.openDemo} <ArrowRight className="size-4" />
              </Link>
            </Button>
            <JumpLink to="/contact">
              {c.editorial.continued} {c.nav.contact}
            </JumpLink>
          </div>
        </div>
      </div>
    </>
  )
}
