import { motion } from "framer-motion"
import { ChevronsLeft, ChevronsRight } from "lucide-react"
import { NavLink, useLocation } from "react-router"

import { Logo, LogoMark } from "@/components/layout/logo"
import { NAV_ITEMS } from "@/components/layout/nav-config"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { WORKSPACE_NAME } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { useData } from "@/store/data-context"
import { useSettings } from "@/store/settings-context"

interface SidebarNavProps {
  collapsed?: boolean
  onNavigate?: () => void
}

/** Nav list shared by the desktop rail and the mobile sheet. */
export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  const { t } = useSettings()
  const { data } = useData()
  const location = useLocation()

  const openTasks = data.tasks.filter((task) => task.status !== "done").length
  const openRisks = data.risks.filter((r) => r.status === "open").length
  const badges: Record<string, number> = { tasks: openTasks, risks: openRisks }

  return (
    <nav aria-label="Workspace" className="flex flex-col gap-0.5 px-2">
      {NAV_ITEMS.map((item) => {
        const active = location.pathname.startsWith(item.path)
        const badge = badges[item.key]
        const link = (
          <NavLink
            key={item.key}
            to={item.path}
            onClick={onNavigate}
            className={cn(
              "group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium outline-none transition-colors",
              "focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "text-foreground"
                : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-foreground",
              collapsed && "justify-center px-0",
            )}
          >
            {active && (
              <motion.span
                layoutId="sidebar-active"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
                className="absolute inset-0 rounded-lg border border-border/70 bg-card card-float"
                aria-hidden
              />
            )}
            <item.icon
              className={cn("relative z-10 size-4 shrink-0", active && "text-primary")}
              aria-hidden
            />
            {!collapsed && <span className="relative z-10 flex-1 truncate">{t(item.labelKey)}</span>}
            {!collapsed && badge !== undefined && badge > 0 && (
              <span className="relative z-10 rounded-full bg-muted px-1.5 py-px text-[10px] font-semibold tabular-nums text-muted-foreground">
                {badge}
              </span>
            )}
          </NavLink>
        )
        if (!collapsed) return link
        return (
          <Tooltip key={item.key}>
            <TooltipTrigger asChild>{link}</TooltipTrigger>
            <TooltipContent side="right" sideOffset={8}>
              {t(item.labelKey)}
            </TooltipContent>
          </Tooltip>
        )
      })}
    </nav>
  )
}

/** Desktop sidebar rail with collapse toggle and user footer. */
export function Sidebar() {
  const { settings, update, t } = useSettings()
  const { self } = useData()
  const collapsed = settings.sidebarCollapsed

  return (
    <motion.aside
      animate={{ width: collapsed ? 68 : 248 }}
      transition={{ type: "spring", stiffness: 320, damping: 34 }}
      className="relative z-30 hidden h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex"
    >
      <div className={cn("flex h-14 items-center px-3", collapsed ? "justify-center" : "justify-between")}>
        {collapsed ? <LogoMark /> : <Logo />}
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {!collapsed && (
          <p className="px-4 pb-2 pt-1 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground/70">
            {t("nav.workspace")} · {WORKSPACE_NAME}
          </p>
        )}
        <SidebarNav collapsed={collapsed} />
      </div>

      <div className="border-t border-sidebar-border p-2">
        <div className={cn("flex items-center gap-2", collapsed && "flex-col")}>
          <div
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2 rounded-lg p-1.5",
              collapsed && "flex-none",
            )}
          >
            <UserAvatar person={{ ...self, name: settings.profile.name }} size="md" withTooltip={collapsed} />
            {!collapsed && (
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-medium leading-tight">
                  {settings.profile.name}
                </span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {settings.profile.role}
                </span>
              </span>
            )}
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                onClick={() => update({ sidebarCollapsed: !collapsed })}
                className="text-muted-foreground"
              >
                {collapsed ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">{collapsed ? "Expand" : "Collapse"} · [</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </motion.aside>
  )
}
