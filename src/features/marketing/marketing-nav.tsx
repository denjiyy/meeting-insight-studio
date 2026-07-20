import { useEffect, useState } from "react"
import { ArrowRight, Menu } from "lucide-react"
import { Link, NavLink } from "react-router"

import { LogoMark } from "@/components/layout/logo"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { APP_NAME } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { useMarketingContent } from "./use-marketing-content"

/** Slim, always-visible "running head" — the paper's folio bar, section links only. */
export function MarketingNav() {
  const c = useMarketingContent()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const links = [
    { to: "/features", label: c.nav.features },
    { to: "/how-it-works", label: c.nav.how },
    { to: "/about", label: c.nav.about },
    { to: "/contact", label: c.nav.contact },
  ]

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "relative py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors",
      isActive
        ? "text-foreground after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-primary"
        : "text-muted-foreground hover:text-foreground",
    )

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-all duration-300",
        scrolled ? "border-foreground/15 bg-background/92 backdrop-blur-sm" : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-12 max-w-6xl items-center gap-3 px-5 sm:px-8">
        <Link to="/" aria-label="Home" className="flex shrink-0 items-center gap-2">
          <LogoMark className="size-7 rounded-[9px]" />
          <span className="hidden font-display text-[15px] font-semibold tracking-tight sm:block">{APP_NAME}</span>
        </Link>

        <nav className="mx-auto hidden items-center gap-6 md:flex" aria-label="Sections">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Button asChild size="sm" className="hidden rounded-full sm:inline-flex">
            <Link to="/app/meetings">
              {c.nav.openApp} <ArrowRight className="size-3.5" />
            </Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label="Open menu">
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="text-left font-display">{APP_NAME}</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4" aria-label="Sections">
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className="border-b border-border/60 py-3 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-foreground/80 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </NavLink>
                ))}
                <Button asChild className="mt-4 rounded-full">
                  <Link to="/app/meetings" onClick={() => setOpen(false)}>
                    {c.nav.openApp} <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
