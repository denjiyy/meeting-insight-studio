import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"

import { translate, type TranslationKey } from "@/lib/i18n"
import { loadJSON, saveJSON, STORAGE_KEYS } from "@/lib/storage"
import { ACCENTS, LANGUAGES, type NotificationPrefs, type Settings } from "@/types"

export const DEFAULT_SETTINGS: Settings = {
  theme: "light",
  accent: "clay",
  density: "comfortable",
  reducedMotion: false,
  language: "en",
  notifications: { demoFeed: true, mentions: true, digest: true, sound: false },
  profile: { name: "Alex Morgan", role: "Product Lead" },
  bannerDismissed: false,
  sidebarCollapsed: false,
}

interface SettingsContextValue {
  settings: Settings
  /** Light/dark after resolving "system". */
  resolvedTheme: "light" | "dark"
  update: (patch: Partial<Settings>) => void
  updateNotifications: (patch: Partial<NotificationPrefs>) => void
  resetSettings: () => void
  t: (key: TranslationKey) => string
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

function loadSettings(): Settings {
  const stored = loadJSON<Partial<Settings>>(STORAGE_KEYS.settings)
  const merged: Settings = {
    ...DEFAULT_SETTINGS,
    ...stored,
    notifications: { ...DEFAULT_SETTINGS.notifications, ...stored?.notifications },
    profile: { ...DEFAULT_SETTINGS.profile, ...stored?.profile },
  }
  // Guard against values from a previous design/version (e.g. an old accent).
  if (!ACCENTS.includes(merged.accent)) merged.accent = DEFAULT_SETTINGS.accent
  if (!LANGUAGES.includes(merged.language)) merged.language = DEFAULT_SETTINGS.language
  return merged
}

function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const [systemDark, setSystemDark] = useState(systemPrefersDark)

  // Track OS theme changes while in "system" mode.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  const resolvedTheme: "light" | "dark" =
    settings.theme === "system" ? (systemDark ? "dark" : "light") : settings.theme

  // Reflect settings onto <html> and persist.
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle("dark", resolvedTheme === "dark")
    root.dataset.accent = settings.accent
    if (settings.density === "compact") root.dataset.density = "compact"
    else delete root.dataset.density
    if (settings.reducedMotion) root.dataset.reducedMotion = "true"
    else delete root.dataset.reducedMotion
    root.lang = settings.language
    saveJSON(STORAGE_KEYS.settings, settings)
  }, [settings, resolvedTheme])

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const updateNotifications = useCallback((patch: Partial<NotificationPrefs>) => {
    setSettings((prev) => ({ ...prev, notifications: { ...prev.notifications, ...patch } }))
  }, [])

  const resetSettings = useCallback(() => setSettings(DEFAULT_SETTINGS), [])

  const t = useCallback(
    (key: TranslationKey) => translate(settings.language, key),
    [settings.language],
  )

  const value = useMemo(
    () => ({ settings, resolvedTheme, update, updateNotifications, resetSettings, t }),
    [settings, resolvedTheme, update, updateNotifications, resetSettings, t],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider")
  return ctx
}

export function useResolvedTheme(): "light" | "dark" {
  return useSettings().resolvedTheme
}

export function useT() {
  return useSettings().t
}
