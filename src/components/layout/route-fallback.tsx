import { LogoMark } from "@/components/layout/logo"

/** Suspense fallback shown briefly while a lazily-loaded route chunk arrives. */
export function RouteFallback() {
  return (
    <div className="flex h-full min-h-64 w-full items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="animate-pulse-soft">
          <LogoMark className="size-10" />
        </div>
        <span className="text-xs font-medium text-muted-foreground">Loading…</span>
      </div>
    </div>
  )
}
