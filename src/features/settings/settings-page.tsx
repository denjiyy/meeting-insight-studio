import { useState } from "react"
import { motion } from "framer-motion"
import {
  Bell,
  Check,
  Database,
  Gauge,
  Laptop,
  Monitor,
  Moon,
  Palette,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Sun,
  User,
  Zap,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/layout/page-header"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Kbd, MOD_KEY } from "@/components/shared/kbd"
import { PageTransition } from "@/components/shared/page-transition"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { ACCENT_META, APP_NAME } from "@/lib/constants"
import { LANGUAGE_META } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { useData } from "@/store/data-context"
import { DEFAULT_SETTINGS, useSettings } from "@/store/settings-context"
import { ACCENTS, LANGUAGES, type Density, type Language, type ThemeMode } from "@/types"

function SettingRow({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/50 py-4 last:border-0">
      <div className="min-w-0 max-w-md">
        <p className="text-[13.5px] font-medium">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function SettingsCard({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  children: React.ReactNode
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-xl border border-border/70 bg-card p-5 card-float"
    >
      <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-4 text-primary" aria-hidden />
        {title}
      </h2>
      <div>{children}</div>
    </motion.section>
  )
}

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Laptop },
]

export function SettingsPage() {
  const { settings, update, updateNotifications, resetSettings, t } = useSettings()
  const { resetData } = useData()
  const [resetDataOpen, setResetDataOpen] = useState(false)
  const [resetPrefsOpen, setResetPrefsOpen] = useState(false)

  return (
    <PageTransition>
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        <PageHeader title={t("nav.settings")} description={t("pageDesc.settings")} />

        <div className="space-y-4">
          {/* Profile */}
          <SettingsCard icon={User} title="Profile">
            <SettingRow title="Display name" description="Shown on your avatar and in the sidebar.">
              <Input
                value={settings.profile.name}
                onChange={(e) => update({ profile: { ...settings.profile, name: e.target.value } })}
                className="h-8 w-48"
                aria-label="Display name"
              />
            </SettingRow>
            <SettingRow title="Role" description="A short title under your name.">
              <Input
                value={settings.profile.role}
                onChange={(e) => update({ profile: { ...settings.profile, role: e.target.value } })}
                className="h-8 w-48"
                aria-label="Role"
              />
            </SettingRow>
          </SettingsCard>

          {/* Appearance */}
          <SettingsCard icon={Palette} title="Appearance">
            <SettingRow title="Theme" description="Follow the system, or lock to light or dark.">
              <div className="flex gap-1.5" role="radiogroup" aria-label="Theme">
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={settings.theme === opt.value}
                    onClick={() => update({ theme: opt.value })}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all",
                      settings.theme === opt.value
                        ? "border-primary/50 bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:bg-accent",
                    )}
                  >
                    <opt.icon className="size-3.5" />
                    {opt.label}
                  </button>
                ))}
              </div>
            </SettingRow>

            <SettingRow title="Accent color" description="Drives buttons, highlights and gradients across the app.">
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Accent color">
                {ACCENTS.map((accent) => (
                  <button
                    key={accent}
                    type="button"
                    role="radio"
                    aria-checked={settings.accent === accent}
                    aria-label={ACCENT_META[accent].label}
                    onClick={() => update({ accent })}
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full transition-transform hover:scale-110",
                      settings.accent === accent && "ring-2 ring-offset-2 ring-offset-card",
                    )}
                    style={{
                      background: ACCENT_META[accent].swatch,
                      // ring uses the swatch color
                      // @ts-expect-error CSS var for ring color
                      "--tw-ring-color": ACCENT_META[accent].swatch,
                    }}
                  >
                    {settings.accent === accent && <Check className="size-4 text-white" />}
                  </button>
                ))}
              </div>
            </SettingRow>

            <SettingRow title="Density" description="Compact shrinks spacing to fit more on screen.">
              <div className="flex gap-1.5" role="radiogroup" aria-label="Density">
                {(["comfortable", "compact"] as Density[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    role="radio"
                    aria-checked={settings.density === d}
                    onClick={() => update({ density: d })}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition-all",
                      settings.density === d
                        ? "border-primary/50 bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:bg-accent",
                    )}
                  >
                    <Gauge className="size-3.5" />
                    {d}
                  </button>
                ))}
              </div>
            </SettingRow>
          </SettingsCard>

          {/* Accessibility & language */}
          <SettingsCard icon={Zap} title="Accessibility & language">
            <SettingRow
              title="Reduce motion"
              description="Minimise animations and transitions across the studio."
            >
              <Switch
                checked={settings.reducedMotion}
                onCheckedChange={(v) => update({ reducedMotion: v })}
                aria-label="Reduce motion"
              />
            </SettingRow>
            <SettingRow title="Language" description="Workspace navigation and common actions. Demo content stays in English.">
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Language">
                {LANGUAGES.map((lang: Language) => (
                  <button
                    key={lang}
                    type="button"
                    role="radio"
                    aria-checked={settings.language === lang}
                    onClick={() => update({ language: lang })}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all",
                      settings.language === lang
                        ? "border-primary/50 bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:bg-accent",
                    )}
                  >
                    <span aria-hidden>{LANGUAGE_META[lang].flag}</span>
                    {LANGUAGE_META[lang].label}
                  </button>
                ))}
              </div>
            </SettingRow>
          </SettingsCard>

          {/* Notifications */}
          <SettingsCard icon={Bell} title="Notifications">
            <SettingRow title="Demo activity feed" description="Occasionally surface simulated mentions and updates while you explore.">
              <Switch
                checked={settings.notifications.demoFeed}
                onCheckedChange={(v) => updateNotifications({ demoFeed: v })}
                aria-label="Demo activity feed"
              />
            </SettingRow>
            <SettingRow title="Mentions" description="Notify when a teammate mentions you in a discussion.">
              <Switch
                checked={settings.notifications.mentions}
                onCheckedChange={(v) => updateNotifications({ mentions: v })}
                aria-label="Mentions"
              />
            </SettingRow>
            <SettingRow title="Weekly digest" description="A Monday summary of meetings, decisions and action items.">
              <Switch
                checked={settings.notifications.digest}
                onCheckedChange={(v) => updateNotifications({ digest: v })}
                aria-label="Weekly digest"
              />
            </SettingRow>
            <SettingRow title="Notification sound" description="Play a soft chime for new notifications.">
              <Switch
                checked={settings.notifications.sound}
                onCheckedChange={(v) => {
                  updateNotifications({ sound: v })
                  if (v) toast("Sound on", { description: "New notifications will chime." })
                }}
                aria-label="Notification sound"
              />
            </SettingRow>
          </SettingsCard>

          {/* Data */}
          <SettingsCard icon={Database} title="Data & storage">
            <SettingRow
              title="Local-only storage"
              description={`Everything you do in ${APP_NAME} is saved to this browser's localStorage. Nothing is sent anywhere.`}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-status-good/30 bg-status-good/10 px-2.5 py-1 text-[11px] font-medium text-success">
                <Sparkles className="size-3" /> On-device
              </span>
            </SettingRow>
            <SettingRow title="Reset preferences" description="Restore theme, accent, density and notification defaults.">
              <Button variant="outline" size="sm" onClick={() => setResetPrefsOpen(true)}>
                <RotateCcw className="size-3.5" /> Reset
              </Button>
            </SettingRow>
            <SettingRow title="Reset demo data" description="Return meetings, tasks, decisions, risks and events to the seeded demo.">
              <Button variant="outline" size="sm" onClick={() => setResetDataOpen(true)} className="text-destructive hover:text-destructive">
                <RefreshCw className="size-3.5" /> Reset data
              </Button>
            </SettingRow>
          </SettingsCard>

          <p className="flex items-center justify-center gap-1.5 py-2 text-center text-xs text-muted-foreground">
            <Monitor className="size-3.5" />
            Press <Kbd>?</Kbd> anywhere for keyboard shortcuts · <Kbd>{MOD_KEY}</Kbd>
            <Kbd>K</Kbd> to search
          </p>
        </div>
      </div>

      <ConfirmDialog
        open={resetPrefsOpen}
        onOpenChange={setResetPrefsOpen}
        title="Reset preferences?"
        description="Theme, accent, density, language and notification settings return to their defaults. Your workspace data is untouched."
        confirmLabel="Reset preferences"
        onConfirm={() => {
          resetSettings()
          toast.success("Preferences reset", { description: `Back to the ${ACCENT_META[DEFAULT_SETTINGS.accent].label} default.` })
        }}
      />
      <ConfirmDialog
        open={resetDataOpen}
        onOpenChange={setResetDataOpen}
        title="Reset demo data?"
        description="All meetings, tasks, decisions, risks and events return to the original demo dataset. This clears anything you've created."
        confirmLabel="Reset data"
        destructive
        onConfirm={() => {
          resetData()
          toast.success("Demo data reset")
        }}
      />
    </PageTransition>
  )
}
