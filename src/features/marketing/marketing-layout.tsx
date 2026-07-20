import { Suspense } from "react"
import { Outlet } from "react-router"

import { RouteFallback } from "@/components/layout/route-fallback"
import { MarketingFooter } from "./marketing-footer"
import { MarketingNav } from "./marketing-nav"
import { ScrollToTop } from "./marketing-ui"

/** Shared frame for every marketing page: nav, routed page, footer. */
export function MarketingLayout() {
  return (
    <div className="min-h-dvh bg-background">
      <ScrollToTop />
      <MarketingNav />
      <main>
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <MarketingFooter />
    </div>
  )
}
