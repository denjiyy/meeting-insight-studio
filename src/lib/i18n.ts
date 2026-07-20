import type { Language } from "@/types"

/**
 * Workspace chrome i18n (navigation, common actions, page descriptions).
 * Long-form marketing copy lives in `features/marketing/content.ts`.
 * Two complete languages are supported: English and Spanish.
 */

const en = {
  "nav.meetings": "Meetings",
  "nav.tasks": "Tasks",
  "nav.decisions": "Decisions",
  "nav.risks": "Risks",
  "nav.timeline": "Timeline",
  "nav.analytics": "Analytics",
  "nav.calendar": "Calendar",
  "nav.settings": "Settings",
  "nav.workspace": "Workspace",

  "common.search": "Search",
  "common.newMeeting": "New meeting",
  "common.newTask": "New task",
  "common.newEvent": "New event",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.delete": "Delete",
  "common.today": "Today",
  "common.undo": "Undo",
  "common.redo": "Redo",
  "common.notifications": "Notifications",
  "common.openWorkspace": "Open workspace",
  "common.backToStudio": "Back to landing",

  "pageDesc.meetings": "Every conversation, processed into summaries, decisions and follow-ups.",
  "pageDesc.tasks": "Action items from every meeting, on one draggable board.",
  "pageDesc.decisions": "The running log of what the team committed to, and where.",
  "pageDesc.risks": "Everything the team flagged as fragile, mapped and owned.",
  "pageDesc.timeline": "Meetings, decisions, deadlines and risks on one zoomable line.",
  "pageDesc.analytics": "How the team meets, decides and delivers.",
  "pageDesc.calendar": "Meetings and focus blocks — drag any event to reschedule it.",
  "pageDesc.settings": "Tune the studio to your taste — changes apply instantly.",
} as const

export type TranslationKey = keyof typeof en

const es: Record<TranslationKey, string> = {
  "nav.meetings": "Reuniones",
  "nav.tasks": "Tareas",
  "nav.decisions": "Decisiones",
  "nav.risks": "Riesgos",
  "nav.timeline": "Cronología",
  "nav.analytics": "Analítica",
  "nav.calendar": "Calendario",
  "nav.settings": "Ajustes",
  "nav.workspace": "Espacio de trabajo",

  "common.search": "Buscar",
  "common.newMeeting": "Nueva reunión",
  "common.newTask": "Nueva tarea",
  "common.newEvent": "Nuevo evento",
  "common.save": "Guardar",
  "common.cancel": "Cancelar",
  "common.delete": "Eliminar",
  "common.today": "Hoy",
  "common.undo": "Deshacer",
  "common.redo": "Rehacer",
  "common.notifications": "Notificaciones",
  "common.openWorkspace": "Abrir el espacio",
  "common.backToStudio": "Volver al inicio",

  "pageDesc.meetings": "Cada conversación, convertida en resúmenes, decisiones y seguimientos.",
  "pageDesc.tasks": "Los pasos a seguir de cada reunión, en un tablero que puedes arrastrar.",
  "pageDesc.decisions": "El registro vivo de lo que el equipo acordó, y dónde.",
  "pageDesc.risks": "Todo lo que el equipo marcó como frágil, mapeado y con responsable.",
  "pageDesc.timeline": "Reuniones, decisiones, plazos y riesgos en una línea con zoom.",
  "pageDesc.analytics": "Cómo el equipo se reúne, decide y entrega.",
  "pageDesc.calendar": "Reuniones y bloques de enfoque — arrastra cualquier evento para reprogramarlo.",
  "pageDesc.settings": "Ajusta el estudio a tu gusto — los cambios se aplican al instante.",
}

const DICTIONARIES: Record<Language, Record<TranslationKey, string>> = { en, es }

export const LANGUAGE_META: Record<Language, { label: string; flag: string; short: string }> = {
  en: { label: "English", flag: "🇬🇧", short: "EN" },
  es: { label: "Español", flag: "🇪🇸", short: "ES" },
}

export function translate(lang: Language, key: TranslationKey): string {
  return DICTIONARIES[lang]?.[key] ?? en[key]
}
