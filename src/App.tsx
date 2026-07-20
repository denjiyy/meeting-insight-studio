import { lazy, Suspense } from "react"
import { MotionConfig } from "framer-motion"
import { BrowserRouter, Navigate, Route, Routes } from "react-router"

import { RouteFallback } from "@/components/layout/route-fallback"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { DataProvider } from "@/store/data-context"
import { NotificationsProvider } from "@/store/notifications-context"
import { OverlaysProvider } from "@/store/overlays-context"
import { SettingsProvider, useSettings } from "@/store/settings-context"

// Route-level code splitting: the marketing site and the workspace shell load
// independently, and heavy libraries (Recharts, dnd-kit) come with their pages.
const MarketingLayout = lazy(() =>
  import("@/features/marketing/marketing-layout").then((m) => ({ default: m.MarketingLayout })),
)
const HomePage = lazy(() => import("@/features/marketing/home-page").then((m) => ({ default: m.HomePage })))
const FeaturesPage = lazy(() =>
  import("@/features/marketing/features-page").then((m) => ({ default: m.FeaturesPage })),
)
const HowItWorksPage = lazy(() =>
  import("@/features/marketing/how-it-works-page").then((m) => ({ default: m.HowItWorksPage })),
)
const AboutPage = lazy(() => import("@/features/marketing/about-page").then((m) => ({ default: m.AboutPage })))
const ContactPage = lazy(() =>
  import("@/features/marketing/contact-page").then((m) => ({ default: m.ContactPage })),
)

const AppShell = lazy(() =>
  import("@/components/layout/app-shell").then((m) => ({ default: m.AppShell })),
)
const NotFoundPage = lazy(() =>
  import("@/components/layout/not-found").then((m) => ({ default: m.NotFoundPage })),
)
const MeetingsPage = lazy(() =>
  import("@/features/meetings/meetings-page").then((m) => ({ default: m.MeetingsPage })),
)
const MeetingEditorPage = lazy(() =>
  import("@/features/meetings/meeting-editor-page").then((m) => ({ default: m.MeetingEditorPage })),
)
const TasksPage = lazy(() => import("@/features/tasks/tasks-page").then((m) => ({ default: m.TasksPage })))
const DecisionsPage = lazy(() =>
  import("@/features/decisions/decisions-page").then((m) => ({ default: m.DecisionsPage })),
)
const RisksPage = lazy(() => import("@/features/risks/risks-page").then((m) => ({ default: m.RisksPage })))
const TimelinePage = lazy(() =>
  import("@/features/timeline/timeline-page").then((m) => ({ default: m.TimelinePage })),
)
const AnalyticsPage = lazy(() =>
  import("@/features/analytics/analytics-page").then((m) => ({ default: m.AnalyticsPage })),
)
const CalendarPage = lazy(() =>
  import("@/features/calendar/calendar-page").then((m) => ({ default: m.CalendarPage })),
)
const SettingsPage = lazy(() =>
  import("@/features/settings/settings-page").then((m) => ({ default: m.SettingsPage })),
)

function Root() {
  const { settings } = useSettings()
  return (
    <MotionConfig reducedMotion={settings.reducedMotion ? "always" : "user"}>
      <TooltipProvider delayDuration={250}>
        <BrowserRouter>
          <OverlaysProvider>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route element={<MarketingLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/features" element={<FeaturesPage />} />
                  <Route path="/how-it-works" element={<HowItWorksPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                </Route>
                <Route path="/app" element={<AppShell />}>
                  <Route index element={<Navigate to="/app/meetings" replace />} />
                  <Route path="meetings" element={<MeetingsPage />} />
                  <Route path="meetings/:meetingId" element={<MeetingEditorPage />} />
                  <Route path="tasks" element={<TasksPage />} />
                  <Route path="decisions" element={<DecisionsPage />} />
                  <Route path="risks" element={<RisksPage />} />
                  <Route path="timeline" element={<TimelinePage />} />
                  <Route path="analytics" element={<AnalyticsPage />} />
                  <Route path="calendar" element={<CalendarPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to="/app/meetings" replace />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </OverlaysProvider>
        </BrowserRouter>
        <Toaster position="bottom-right" offset={20} />
      </TooltipProvider>
    </MotionConfig>
  )
}

export default function App() {
  return (
    <SettingsProvider>
      <DataProvider>
        <NotificationsProvider>
          <Root />
        </NotificationsProvider>
      </DataProvider>
    </SettingsProvider>
  )
}
