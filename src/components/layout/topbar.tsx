import { useState } from "react"
import { Laptop, LogOut, Menu, Moon, RefreshCw, Redo2, Search, Settings, Sun, Undo2 } from "lucide-react"
import { Link, useNavigate } from "react-router"
import { toast } from "sonner"

import { Logo } from "@/components/layout/logo"
import { SidebarNav } from "@/components/layout/sidebar"
import { Kbd, MOD_KEY } from "@/components/shared/kbd"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { LanguageSwitcher } from "@/components/shared/language-switcher"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { NotificationsPopover } from "@/components/layout/notifications-popover"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import { useSettings } from "@/store/settings-context"
import type { ThemeMode } from "@/types"

function ThemeToggle() {
  const { settings, update, resolvedTheme } = useSettings()
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Change theme" className="text-muted-foreground">
              {resolvedTheme === "dark" ? <Moon className="size-4" /> : <Sun className="size-4" />}
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Theme</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" sideOffset={10}>
        <DropdownMenuRadioGroup
          value={settings.theme}
          onValueChange={(v) => update({ theme: v as ThemeMode })}
        >
          <DropdownMenuRadioItem value="light">
            <Sun className="size-4" /> Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <Moon className="size-4" /> Dark
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">
            <Laptop className="size-4" /> System
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Topbar() {
  const { settings, t } = useSettings()
  const { self, canUndo, canRedo, undo, redo, undoLabel, redoLabel, resetData } = useData()
  const { setPaletteOpen } = useOverlays()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)

  const handleUndo = () => {
    const label = undo()
    if (label) toast(t("common.undo"), { description: label })
  }
  const handleRedo = () => {
    const label = redo()
    if (label) toast(t("common.redo"), { description: label })
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border/70 glass px-3 sm:px-4">
      {/* Mobile nav drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon-sm" className="lg:hidden" aria-label="Open navigation">
            <Menu className="size-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="border-b border-border/70 px-4 py-3">
            <SheetTitle asChild>
              <Logo />
            </SheetTitle>
          </SheetHeader>
          <div className="py-3">
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      {/* Global search / palette trigger */}
      <button
        type="button"
        onClick={() => setPaletteOpen(true)}
        className="group flex h-8 w-full max-w-72 items-center gap-2 rounded-lg border border-border/80 bg-card/60 px-2.5 text-[13px] text-muted-foreground transition-all hover:border-border hover:bg-card hover:card-float sm:w-72"
      >
        <Search className="size-3.5 shrink-0" aria-hidden />
        <span className="flex-1 truncate text-left">{t("common.search")}…</span>
        <span className="hidden items-center gap-0.5 sm:flex">
          <Kbd>{MOD_KEY}</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <div className="flex-1" />

      {/* Undo / redo */}
      <div className="hidden items-center gap-0.5 sm:flex">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("common.undo")}
              disabled={!canUndo}
              onClick={handleUndo}
              className="text-muted-foreground"
            >
              <Undo2 className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="flex items-center gap-2">
            {canUndo ? `Undo: ${undoLabel}` : "Nothing to undo"} <Kbd>{MOD_KEY}Z</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("common.redo")}
              disabled={!canRedo}
              onClick={handleRedo}
              className="text-muted-foreground"
            >
              <Redo2 className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="flex items-center gap-2">
            {canRedo ? `Redo: ${redoLabel}` : "Nothing to redo"} <Kbd>⇧{MOD_KEY}Z</Kbd>
          </TooltipContent>
        </Tooltip>
      </div>

      <NotificationsPopover />
      <div className="hidden sm:block">
        <LanguageSwitcher />
      </div>
      <ThemeToggle />

      {/* Profile menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Account menu"
            className="ml-1 rounded-full outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
          >
            <UserAvatar person={{ ...self, name: settings.profile.name }} size="md" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={10} className="w-56">
          <DropdownMenuLabel>
            <span className="block text-[13px] font-medium">{settings.profile.name}</span>
            <span className="block text-xs font-normal text-muted-foreground">{settings.profile.role}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate("/app/settings")}>
            <Settings className="size-4" /> {t("nav.settings")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setResetOpen(true)}>
            <RefreshCw className="size-4" /> Reset demo data
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/">
              <LogOut className="size-4" /> Back to landing
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset demo data?"
        description="All meetings, tasks, decisions, risks and events return to the original demo dataset. Your theme settings are kept."
        confirmLabel="Reset workspace"
        destructive
        onConfirm={() => {
          resetData()
          toast.success("Demo data reset", { description: "The workspace is back to its original state." })
        }}
      />
    </header>
  )
}
