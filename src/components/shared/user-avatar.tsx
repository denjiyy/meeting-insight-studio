import { chartColor } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { Person } from "@/types"

const SIZES = {
  xs: "size-5 text-[9px]",
  sm: "size-6 text-[10px]",
  md: "size-8 text-xs",
  lg: "size-10 text-sm",
} as const

interface UserAvatarProps {
  person: Person
  size?: keyof typeof SIZES
  withTooltip?: boolean
  className?: string
}

/** Initials avatar tinted with the person's fixed categorical color. */
export function UserAvatar({ person, size = "md", withTooltip = false, className }: UserAvatarProps) {
  const color = chartColor(person.colorSlot)
  const avatar = (
    <span
      aria-label={person.name}
      role="img"
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold ring-1 ring-inset",
        SIZES[size],
        className,
      )}
      style={{
        backgroundColor: `color-mix(in oklab, ${color} 16%, var(--card))`,
        color: `color-mix(in oklab, ${color} 80%, var(--foreground))`,
        // Subtle ring in the person color keeps identity without heavy borders.
        boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${color} 35%, transparent)`,
      }}
    >
      {person.initials}
    </span>
  )

  if (!withTooltip) return avatar
  return (
    <Tooltip>
      <TooltipTrigger asChild>{avatar}</TooltipTrigger>
      <TooltipContent side="top">
        {person.name} · {person.role}
      </TooltipContent>
    </Tooltip>
  )
}

export function AvatarStack({
  people,
  max = 4,
  size = "sm",
  className,
}: {
  people: Person[]
  max?: number
  size?: keyof typeof SIZES
  className?: string
}) {
  const shown = people.slice(0, max)
  const rest = people.length - shown.length
  return (
    <div className={cn("flex items-center -space-x-1.5", className)}>
      {shown.map((p) => (
        <UserAvatar
          key={p.id}
          person={p}
          size={size}
          withTooltip
          className="ring-2 ring-card transition-transform hover:z-10 hover:-translate-y-0.5"
        />
      ))}
      {rest > 0 && (
        <span
          className={cn(
            "z-10 inline-flex items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-card",
            SIZES[size],
          )}
        >
          +{rest}
        </span>
      )}
    </div>
  )
}
