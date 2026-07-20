import { useEffect } from "react"
import { motion } from "framer-motion"
import { ArrowRight, CloudSun } from "lucide-react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { APP_NAME } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { DashboardPreview } from "./dashboard-preview"
import { useMarketingContent } from "./use-marketing-content"
import {
  Byline,
  FigureFrame,
  JumpLink,
  Kicker,
  Masthead,
  Reveal,
  Rule,
  Squiggle,
  easeOut,
  useEditionDate,
} from "./marketing-ui"

/** Sections listed in the "In this issue" index, with newspaper page numbers. */
const INDEX_PAGES = [
  { to: "/features", key: "features" as const, page: "p. 2" },
  { to: "/how-it-works", key: "how" as const, page: "p. 3" },
  { to: "/about", key: "about" as const, page: "p. 4" },
  { to: "/contact", key: "contact" as const, page: "p. 5" },
]

export function HomePage() {
  const c = useMarketingContent()
  const date = useEditionDate()

  useEffect(() => {
    document.title = `${APP_NAME} — ${c.brandTagline}`
  }, [c.brandTagline])

  const values = [c.home.values.understand, c.home.values.decide, c.home.values.follow]

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <Masthead
        title={APP_NAME}
        tagline={c.brandTagline}
        edition={c.editorial.edition}
        date={date}
        issue={c.editorial.issue}
      />

      {/* -------------------------------------------------- Front-page fold */}
      <div className="grid grid-cols-1 gap-x-7 gap-y-8 pt-8 lg:grid-cols-12">
        {/* Lead story (main h1) */}
        <article className="lg:col-span-5 lg:col-start-4 lg:row-start-1">
          <Kicker>{c.home.eyebrow}</Kicker>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: easeOut, delay: 0.05 }}
            className="mt-2 text-[2.6rem] font-black leading-[0.98] tracking-[-0.02em] sm:text-6xl lg:text-[3.4rem]"
          >
            {c.home.titleLead}{" "}
            <span className="relative inline-block italic text-primary">
              {c.home.titleAccent}
              <Squiggle />
            </span>
          </motion.h1>
          <Byline className="mt-4">{c.editorial.byline}</Byline>
          <Rule className="my-4" />
          <div className="text-[15px] leading-[1.7] text-foreground/85 [hyphens:auto] sm:columns-2 sm:gap-5 sm:[column-rule:1px_solid_var(--border)] [&>p]:mb-3 [&>p]:text-justify">
            <p className="first-letter:mr-1.5 first-letter:float-left first-letter:font-display first-letter:text-[3.2rem] first-letter:font-semibold first-letter:leading-[0.72] first-letter:text-primary">
              {c.home.lede}
            </p>
            <p>{c.home.featuresTeaser.body}</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Button asChild size="lg" className="rounded-full glow-primary">
              <Link to="/app/meetings">
                {c.cta.openDemo} <ArrowRight className="size-4" />
              </Link>
            </Button>
            <JumpLink to="/how-it-works">{c.cta.seeHow}</JumpLink>
          </div>
        </article>

        {/* Figure (framed "photo") */}
        <div className="lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:border-l lg:border-foreground/15 lg:pl-7">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: easeOut, delay: 0.15 }}
          >
            <FigureFrame caption={c.editorial.figCaption}>
              <DashboardPreview />
            </FigureFrame>
          </motion.div>
        </div>

        {/* In this issue — the index / left rail */}
        <aside className="lg:col-span-3 lg:col-start-1 lg:row-start-1 lg:border-r lg:border-foreground/15 lg:pr-7">
          <div className="border-y-2 border-foreground/70 py-3">
            <h2 className="font-display text-lg font-semibold">{c.editorial.inThisIssue}</h2>
            <ul className="mt-2 space-y-2">
              {INDEX_PAGES.map((row) => (
                <li key={row.to}>
                  <Link to={row.to} className="group flex items-baseline text-[13.5px] transition-colors hover:text-primary">
                    <span className="font-display font-medium">{c.nav[row.key]}</span>
                    <span className="mx-1.5 flex-1 translate-y-[-3px] border-b border-dotted border-foreground/30" />
                    <span className="font-sans text-xs tabular-nums text-muted-foreground group-hover:text-primary">
                      {row.page}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* "Weather box" — a playful newspaper widget */}
          <div className="mt-5 border border-foreground/25 p-3.5">
            <p className="flex items-center gap-1.5 font-sans text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <CloudSun className="size-3.5 text-primary" /> {c.editorial.weatherLabel}
            </p>
            <p className="mt-1.5 font-display text-[15px] italic leading-snug text-foreground/85">
              {c.editorial.weatherNote}
            </p>
          </div>
        </aside>
      </div>

      {/* --------------------------------------------------------- In brief */}
      <section className="mt-14">
        <div className="flex items-center gap-3">
          <Kicker>{c.editorial.briefs}</Kicker>
          <span className="h-px flex-1 bg-foreground/20" />
        </div>
        <div className="mt-5 grid gap-x-7 gap-y-6 sm:grid-cols-3 sm:divide-x sm:divide-foreground/15">
          {values.map((value, i) => (
            <Reveal key={value.title} delay={i * 0.06} className={cn(i > 0 && "sm:pl-7")}>
              <h3 className="font-display text-xl font-semibold leading-snug">{value.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{value.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------- Pull quote */}
      <section className="my-14">
        <Rule className="border-t-2" />
        <Reveal>
          <blockquote className="mx-auto max-w-3xl py-10 text-center">
            <p className="font-display text-[26px] font-medium leading-snug tracking-tight sm:text-[32px]">
              “{c.home.quote.text}”
            </p>
            <footer className="mt-5 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {c.home.quote.author} — {c.home.quote.role}
            </footer>
          </blockquote>
        </Reveal>
        <Rule className="border-t-2" />
      </section>

      {/* ------------------------------- Reader's guide + Q&A (two columns) */}
      <section className="grid gap-x-7 gap-y-10 lg:grid-cols-2 lg:divide-x lg:divide-foreground/15">
        <div>
          <Kicker>{c.home.howTeaser.eyebrow}</Kicker>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {c.home.howTeaser.title}
          </h2>
          <ol className="mt-5 space-y-4">
            {c.home.steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.05}>
                <li className="flex gap-3.5">
                  <span className="font-display text-3xl font-black leading-none text-primary/80">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold leading-snug">{step.title}</h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-muted-foreground">{step.body}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
          <div className="mt-5">
            <JumpLink to="/how-it-works">
              {c.editorial.continued} {c.nav.how}
            </JumpLink>
          </div>
        </div>

        <div className="lg:pl-7">
          <Kicker>{c.editorial.qanda}</Kicker>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{c.faqTitle}</h2>
          <dl className="mt-5 space-y-4">
            {c.faqs.slice(0, 5).map((faq, i) => (
              <Reveal key={i} delay={i * 0.04}>
                <div className="border-b border-border/60 pb-4">
                  <dt className="font-display text-[15px] font-semibold">{faq.q}</dt>
                  <dd className="mt-1 text-[13.5px] leading-relaxed text-muted-foreground">{faq.a}</dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------------------------------------------------- Boxed notice */}
      <Reveal className="my-14">
        <div className="border-2 border-foreground/70 p-8 text-center sm:p-12">
          <Kicker>{c.editorial.notice}</Kicker>
          <h2 className="mx-auto mt-3 max-w-xl text-balance font-display text-3xl font-black tracking-tight sm:text-4xl">
            {c.home.finalTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-muted-foreground">{c.home.finalBody}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="rounded-full glow-primary">
              <Link to="/app/meetings">
                {c.cta.openDemo} <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full">
              <Link to="/about">{c.cta.readStory}</Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </div>
  )
}
