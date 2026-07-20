import { Check, Languages } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LANGUAGE_META } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { useSettings } from "@/store/settings-context"
import { LANGUAGES } from "@/types"

/** Compact language menu — used in the marketing nav and workspace topbar. */
export function LanguageSwitcher({ variant = "ghost" }: { variant?: "ghost" | "outline" }) {
  const { settings, update } = useSettings()
  const current = LANGUAGE_META[settings.language]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size="sm" className="gap-1.5 text-muted-foreground" aria-label="Change language">
          <Languages className="size-4" />
          <span className="text-xs font-semibold">{current.short}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8}>
        {LANGUAGES.map((lang) => (
          <DropdownMenuItem key={lang} onClick={() => update({ language: lang })}>
            <span aria-hidden>{LANGUAGE_META[lang].flag}</span>
            <span className="flex-1">{LANGUAGE_META[lang].label}</span>
            <Check className={cn("size-4", settings.language === lang ? "opacity-100 text-primary" : "opacity-0")} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
