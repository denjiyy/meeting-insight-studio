import { Check } from "lucide-react"

import { UserAvatar } from "@/components/shared/user-avatar"
import { cn } from "@/lib/utils"
import type { Person } from "@/types"

/** Toggleable chip row used for labels/tags in forms. */
export function ChipPicker({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: readonly string[]
  value: string[]
  onChange: (next: string[]) => void
  ariaLabel: string
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const active = value.includes(option)
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() =>
              onChange(active ? value.filter((v) => v !== option) : [...value, option])
            }
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-all",
              active
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:border-border hover:bg-accent",
            )}
          >
            {active && <Check className="size-3" aria-hidden />}
            {option}
          </button>
        )
      })}
    </div>
  )
}

/** Multi-select of people, rendered as avatar chips. */
export function PeoplePicker({
  people,
  value,
  onChange,
  ariaLabel = "Attendees",
}: {
  people: Person[]
  value: string[]
  onChange: (next: string[]) => void
  ariaLabel?: string
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-1.5">
      {people.map((person) => {
        const active = value.includes(person.id)
        return (
          <button
            key={person.id}
            type="button"
            aria-pressed={active}
            onClick={() =>
              onChange(active ? value.filter((v) => v !== person.id) : [...value, person.id])
            }
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-xs font-medium transition-all",
              active
                ? "border-primary/50 bg-primary/10 text-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-accent",
            )}
          >
            <UserAvatar person={person} size="xs" />
            {person.name.split(" ")[0]}
            {active && <Check className="size-3 text-primary" aria-hidden />}
          </button>
        )
      })}
    </div>
  )
}
