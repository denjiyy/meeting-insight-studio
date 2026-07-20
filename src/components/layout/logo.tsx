import { APP_NAME } from "@/lib/constants"
import { cn } from "@/lib/utils"

/** Warm clay mark with a cream "insight spark" glyph — no gradient, no glow. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-primary text-primary-foreground",
        className,
      )}
    >
      <svg viewBox="0 0 32 32" className="size-5" fill="none" aria-hidden>
        <path
          d="M12.5 21.5c-3 0-5.5-2.4-5.5-5.5s2.5-5.5 5.5-5.5 5.5 2.4 5.5 5.5c0 1.9-1 3.6-2.5 4.6L12.5 24z"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <line x1="22" y1="10.5" x2="22" y2="12.5" />
          <line x1="26.5" y1="12.5" x2="25" y2="14" />
          <line x1="27.5" y1="16.5" x2="25.5" y2="16.5" />
          <line x1="26.5" y1="20.5" x2="25" y2="19" />
          <line x1="22" y1="22" x2="22" y2="20" />
        </g>
      </svg>
    </span>
  )
}

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <LogoMark />
      {!compact && (
        <span className="truncate font-display text-[17px] font-semibold leading-none tracking-tight">
          {APP_NAME}
        </span>
      )}
    </span>
  )
}
