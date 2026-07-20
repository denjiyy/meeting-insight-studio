import { useEffect } from "react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { motion } from "framer-motion"
import { Link, useLocation } from "react-router"
import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { useSettings } from "@/store/settings-context"

export const easeOut = [0.16, 1, 0.3, 1] as const

/** Today's date, formatted like a newspaper folio line, in the active language. */
export function useEditionDate(): string {
  const { settings } = useSettings()
  const locale = settings.language === "es" ? es : undefined
  const raw = format(new Date(), "EEEE, d MMMM yyyy", { locale })
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

/** Scroll to top whenever the marketing route changes. */
export function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }, [pathname])
  return null
}

/** Scroll-triggered reveal. */
export function Reveal({
  children,
  delay = 0,
  className,
  y = 22,
}: {
  children: React.ReactNode
  delay?: number
  className?: string
  y?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: easeOut, delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/** Small serif-italic eyebrow with a clay tick — an editorial section label. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm", className)}>
      <span aria-hidden className="h-px w-6 bg-primary/60" />
      <span className="font-display text-[15px] font-medium italic text-primary">{children}</span>
    </span>
  )
}

/** Section wrapper with consistent max width + vertical rhythm. */
export function Section({
  children,
  className,
  id,
  width = "wide",
}: {
  children: React.ReactNode
  className?: string
  id?: string
  width?: "wide" | "narrow"
}) {
  return (
    <section id={id} className={cn("px-5 sm:px-8", className)}>
      <div className={cn("mx-auto", width === "wide" ? "max-w-6xl" : "max-w-3xl")}>{children}</div>
    </section>
  )
}

/** Hand-drawn clay underline for an accent word in a serif headline. */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 12"
      preserveAspectRatio="none"
      className={cn("absolute -bottom-[0.12em] left-0 h-[0.2em] w-full text-primary/70", className)}
      fill="none"
    >
      <motion.path
        d="M3 7c40-5 90-6 140-4 40 1.5 80 4 154-1.5"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: easeOut, delay: 0.35 }}
      />
    </svg>
  )
}

/** Warm decorative "sun / insight" ornament used to break up sections. */
export function SunOrnament({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("text-primary", className)} fill="none" aria-hidden>
      <circle cx="24" cy="24" r="8" fill="currentColor" opacity="0.9" />
      <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.7">
        <line x1="24" y1="4" x2="24" y2="10" />
        <line x1="24" y1="38" x2="24" y2="44" />
        <line x1="4" y1="24" x2="10" y2="24" />
        <line x1="38" y1="24" x2="44" y2="24" />
        <line x1="10" y1="10" x2="14" y2="14" />
        <line x1="34" y1="34" x2="38" y2="38" />
        <line x1="38" y1="10" x2="34" y2="14" />
        <line x1="14" y1="34" x2="10" y2="38" />
      </g>
    </svg>
  )
}

/* ===========================================================================
   Newspaper / broadsheet primitives
=========================================================================== */

/** Single hairline rule. */
export function Rule({ className }: { className?: string }) {
  return <hr className={cn("border-0 border-t border-foreground/25", className)} />
}

/** Classic newspaper double rule (thick + thin). */
export function DoubleRule({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-[3px]", className)} aria-hidden>
      <div className="h-[2px] bg-foreground/70" />
      <div className="h-px bg-foreground/40" />
    </div>
  )
}

/** Small-caps kicker / section label. */
export function Kicker({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-block font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-primary",
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Italic serif byline. */
export function Byline({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("font-display text-[13px] italic text-muted-foreground", className)}>{children}</p>
  )
}

/** A framed "photo" with a newspaper caption underneath. */
export function FigureFrame({
  children,
  caption,
  className,
}: {
  children: React.ReactNode
  caption?: string
  className?: string
}) {
  return (
    <figure className={cn("m-0", className)}>
      <div className="border border-foreground/25 bg-card p-1.5">{children}</div>
      {caption && (
        <figcaption className="mt-1.5 border-t border-foreground/15 pt-1.5 font-sans text-[11px] leading-snug text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

/** "Continued in Features →" — a jump-line that navigates between section pages. */
export function JumpLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-1 font-display text-[15px] font-medium italic text-primary transition-colors hover:text-foreground"
    >
      {children}
      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}

/** The homepage nameplate: edition folio, big serif title, tagline, double rules. */
export function Masthead({
  title,
  tagline,
  edition,
  date,
  issue,
}: {
  title: string
  tagline: string
  edition: string
  date: string
  issue: string
}) {
  return (
    <header className="pt-24 sm:pt-28">
      <div className="flex items-center justify-between border-b border-foreground/25 pb-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
        <span className="hidden sm:block">{edition}</span>
        <span className="truncate text-center">{date}</span>
        <span className="hidden sm:block">{issue}</span>
      </div>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: easeOut }}
        className="mt-4 text-balance text-center font-display text-[2rem] font-black leading-[0.95] tracking-[-0.02em] sm:text-6xl md:text-7xl"
      >
        {title}
      </motion.p>
      <p className="mx-auto mt-3 max-w-xl text-center font-display text-sm italic text-muted-foreground sm:text-base">
        {tagline}
      </p>
      <DoubleRule className="mt-4" />
    </header>
  )
}

/** Section-front header for inner pages: kicker, big title, dek, rules. */
export function SectionFront({
  kicker,
  title,
  dek,
  edition,
  date,
}: {
  kicker: string
  title: string
  dek: string
  edition: string
  date: string
}) {
  return (
    <header className="px-5 pt-24 sm:px-8 sm:pt-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between border-b border-foreground/25 pb-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          <span>{edition}</span>
          <span className="hidden truncate sm:block">{date}</span>
        </div>
        <div className="mt-6 text-center">
          <Kicker>{kicker}</Kicker>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: easeOut }}
            className="mx-auto mt-3 max-w-3xl text-balance text-4xl font-black leading-[1.02] tracking-[-0.015em] sm:text-6xl"
          >
            {title}
          </motion.h1>
          <p className="mx-auto mt-4 max-w-xl text-pretty font-display text-lg italic leading-snug text-muted-foreground">
            {dek}
          </p>
        </div>
        <DoubleRule className="mt-6" />
      </div>
    </header>
  )
}
