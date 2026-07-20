import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { formatDistanceToNow } from "date-fns"
import { AtSign, Bell, CalendarCheck2, CheckCheck, Inbox, ListTodo, Newspaper, Trash2 } from "lucide-react"

import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { useNotifications } from "@/store/notifications-context"
import { useSettings } from "@/store/settings-context"
import type { NotificationKind } from "@/types"

const KIND_ICONS: Record<NotificationKind, React.ComponentType<{ className?: string }>> = {
  mention: AtSign,
  task: ListTodo,
  meeting: CalendarCheck2,
  digest: Newspaper,
}

export function NotificationsPopover() {
  const { items, unreadCount, markRead, markAllRead, clearAll } = useNotifications()
  const { t } = useSettings()
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`${t("common.notifications")}${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
              className="relative text-muted-foreground"
            >
              <Bell className="size-4" />
              <AnimatePresence>
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute right-1 top-1 flex size-3.5 items-center justify-center rounded-full bg-primary text-[8.5px] font-bold text-primary-foreground"
                  >
                    {Math.min(unreadCount, 9)}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>{t("common.notifications")}</TooltipContent>
      </Tooltip>
      <PopoverContent align="end" sideOffset={10} className="w-[380px] max-w-[92vw] p-0">
        <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5">
          <p className="text-sm font-semibold">{t("common.notifications")}</p>
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Mark all as read"
                  disabled={unreadCount === 0}
                  onClick={markAllRead}
                  className="text-muted-foreground"
                >
                  <CheckCheck />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Mark all read</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Clear all notifications"
                  disabled={items.length === 0}
                  onClick={clearAll}
                  className="text-muted-foreground"
                >
                  <Trash2 />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Clear all</TooltipContent>
            </Tooltip>
          </div>
        </div>
        {items.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="All caught up"
            description="New mentions, task updates and meeting summaries will land here."
            className="py-10"
          />
        ) : (
          <ScrollArea className="max-h-[380px]">
            <ul className="divide-y divide-border/60">
              {items.map((n) => {
                const Icon = KIND_ICONS[n.kind]
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => markRead(n.id)}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/60",
                        !n.read && "bg-primary/[0.04]",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
                          n.read ? "bg-muted text-muted-foreground" : "bg-primary/12 text-primary",
                        )}
                      >
                        <Icon className="size-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block text-[13px] leading-snug", !n.read && "font-medium")}>
                          {n.title}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-muted-foreground">{n.body}</span>
                        <span className="mt-1 block text-[10.5px] text-muted-foreground/70">
                          {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                        </span>
                      </span>
                      {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </ScrollArea>
        )}
      </PopoverContent>
    </Popover>
  )
}
