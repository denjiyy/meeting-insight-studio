import { ArrowUpRight, Languages, Moon, Palette, Sun, SunMoon } from "lucide-react"
import { Link } from "react-router"

import { LogoMark } from "@/components/layout/logo"
import { APP_NAME } from "@/lib/constants"
import { LANGUAGE_META } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { useSettings } from "@/store/settings-context"
import { LANGUAGES, type Language, type ThemeMode } from "@/types"
import { useMarketingContent } from "./use-marketing-content"
import { DoubleRule } from "./marketing-ui"

/** A labelled segmented control — clear enough for a non-technical reader. */
function Segmented<T extends string>({
  label,
  icon: Icon,
  value,
  options,
  onChange,
}: {
  label: string
  icon: React.ComponentType<{ className?: string }>
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div>
      <p className="flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        <Icon className="size-3.5" /> {label}
      </p>
      <div className="mt-2 inline-flex rounded-full border border-border bg-card p-0.5">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            aria-pressed={value === opt.value}
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium transition-colors",
              value === opt.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function MarketingFooter() {
  const c = useMarketingContent()
  const { settings, update } = useSettings()
  const year = new Date().getFullYear()

  const explore = [
    { to: "/features", label: c.nav.features },
    { to: "/how-it-works", label: c.nav.how },
    { to: "/app/analytics", label: c.nav.openApp },
  ]
  const company = [
    { to: "/about", label: c.nav.about },
    { to: "/contact", label: c.nav.contact },
  ]

  const themeOptions: { value: ThemeMode; label: string }[] = [
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
    { value: "system", label: "Auto" },
  ]
  const langOptions = LANGUAGES.map((l) => ({ value: l as Language, label: LANGUAGE_META[l].label }))
  const ThemeIcon = settings.theme === "dark" ? Moon : settings.theme === "system" ? SunMoon : Sun

  return (
    <footer className="mt-12 px-5 pb-12 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <DoubleRule className="mb-8" />
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark className="size-8" />
              <span className="font-display text-lg font-semibold tracking-tight">{APP_NAME}</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">{c.footer.blurb}</p>
            <Link
              to="/app/meetings"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5"
            >
              {c.nav.openApp} <ArrowUpRight className="size-4" />
            </Link>
          </div>

          <nav aria-label={c.footer.exploreHeading}>
            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {c.footer.exploreHeading}
            </h3>
            <ul className="mt-3 space-y-2">
              {explore.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="font-display text-[15px] text-foreground/85 transition-colors hover:text-primary">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="mt-6 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {c.footer.companyHeading}
            </h3>
            <ul className="mt-3 space-y-2">
              {company.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="font-display text-[15px] text-foreground/85 transition-colors hover:text-primary">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Preferences — theme + language live here, out of the way. */}
          <div className="space-y-5">
            <p className="flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <Palette className="size-3.5" /> Preferences
            </p>
            <Segmented<ThemeMode>
              label="Theme"
              icon={ThemeIcon}
              value={settings.theme}
              options={themeOptions}
              onChange={(v) => update({ theme: v })}
            />
            <Segmented<Language>
              label="Language"
              icon={Languages}
              value={settings.language}
              options={langOptions}
              onChange={(v) => update({ language: v })}
            />
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-foreground/15 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>
            © {year} {APP_NAME}. {c.footer.rights}
          </p>
          <p className="font-display italic">{c.editorial.colophon}</p>
        </div>
        <p className="mt-2 max-w-2xl text-[11px] leading-relaxed text-muted-foreground/80">{c.footer.disclaimer}</p>
      </div>
    </footer>
  )
}
