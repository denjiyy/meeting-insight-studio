import { useEffect } from "react"
import { ArrowRight, Heart } from "lucide-react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { APP_NAME } from "@/lib/constants"
import { useMarketingContent } from "./use-marketing-content"
import { JumpLink, Kicker, Reveal, SectionFront, useEditionDate } from "./marketing-ui"

export function HowItWorksPage() {
  const c = useMarketingContent()
  const date = useEditionDate()

  useEffect(() => {
    document.title = `${c.how.title} — ${APP_NAME}`
  }, [c.how.title])

  return (
    <>
      <SectionFront
        kicker={c.editorial.kickers.how}
        title={c.how.title}
        dek={c.how.lede}
        edition={c.editorial.edition}
        date={date}
      />

      <div className="mx-auto max-w-4xl px-5 pt-12 sm:px-8">
        {/* Numbered steps as large newspaper items divided by rules */}
        <ol className="divide-y divide-foreground/15">
          {c.how.steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.06}>
              <li className="grid gap-4 py-8 sm:grid-cols-[auto_1fr] sm:gap-8">
                <span className="font-display text-6xl font-black leading-none text-primary/80 sm:text-7xl">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="sm:pt-2">
                  <h2 className="font-display text-2xl font-semibold sm:text-3xl">{step.title}</h2>
                  <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">{step.body}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>

        {/* Aside — made for people */}
        <Reveal className="mt-10">
          <div className="flex items-start gap-4 border-l-2 border-primary bg-primary/[0.05] p-6">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
              <Heart className="size-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold">{c.how.asideTitle}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{c.how.asideBody}</p>
            </div>
          </div>
        </Reveal>

        {/* Closing notice */}
        <div className="my-14 border-2 border-foreground/70 p-8 text-center sm:p-12">
          <Kicker>{c.editorial.notice}</Kicker>
          <h2 className="mx-auto mt-3 max-w-xl text-balance font-display text-3xl font-black tracking-tight sm:text-4xl">
            {c.how.closingTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
            {c.how.closingBody}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg" className="rounded-full glow-primary">
              <Link to="/app/meetings">
                {c.cta.openDemo} <ArrowRight className="size-4" />
              </Link>
            </Button>
            <JumpLink to="/features">
              {c.editorial.continued} {c.nav.features}
            </JumpLink>
          </div>
        </div>
      </div>
    </>
  )
}
