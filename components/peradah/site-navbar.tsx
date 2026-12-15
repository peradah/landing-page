"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { NAV_LINKS } from "@/lib/peradah-data"
import { cn } from "@/lib/utils"

export function SiteNavbar() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-[calc(1.25rem+env(safe-area-inset-top,0px))] z-40 flex justify-center px-4">
      <nav
        aria-label="Navigasi utama"
        className={cn(
          "pointer-events-auto flex w-full max-w-[920px] items-center justify-between gap-4 rounded-full border border-border/80 bg-background/92 py-1.5 pr-1.5 pl-4 backdrop-blur-md transition-shadow duration-200",
          scrolled
            ? "shadow-[0_16px_38px_rgba(18,5,5,0.09)]"
            : "shadow-[0_12px_32px_rgba(18,5,5,0.06)]"
        )}
      >
        <Link
          href="/"
          className="inline-flex min-w-0 items-center gap-2.5 whitespace-nowrap focus-visible:rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <img
            src="/assets/logo-peradah.png"
            alt="Logo Peradah Indonesia"
            width={36}
            height={36}
            className="size-9 shrink-0 rounded-full object-contain"
          />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-sm font-semibold tracking-tight text-foreground">
              Peradah Mamuju
            </span>
            <span className="truncate text-[10px] font-semibold tracking-[0.08em] text-primary uppercase">
              BERAKSI
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive =
              !link.href.startsWith("/#") &&
              (pathname === link.href || pathname.startsWith(`${link.href}/`))
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  isActive
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          <Button
            render={<Link href="/#kontak" />}
            size="lg"
            className="hidden h-9 rounded-full px-5 text-[13px] md:inline-flex"
          >
            Gabung Kader
          </Button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-lg"
                  aria-label="Buka menu navigasi"
                  className="rounded-full md:hidden"
                />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex flex-col gap-6 px-6 pt-[calc(1.5rem+env(safe-area-inset-top,0px))] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]"
            >
              <SheetHeader className="p-0">
                <SheetTitle className="flex items-center gap-2.5 font-sans text-base font-semibold">
                  <img
                    src="/assets/logo-peradah.png"
                    alt="Logo Peradah Indonesia"
                    width={32}
                    height={32}
                    className="size-8 shrink-0 rounded-full object-contain"
                  />
                  Peradah Mamuju
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((link, index) => {
                  const isActive =
                    !link.href.startsWith("/#") &&
                    (pathname === link.href ||
                      pathname.startsWith(`${link.href}/`))
                  return (
                    <SheetClose
                      key={link.href}
                      render={
                        <Link
                          href={link.href}
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-secondary",
                            isActive
                              ? "bg-secondary font-semibold text-primary"
                              : "text-foreground"
                          )}
                        />
                      }
                    >
                      {index + 1}. {link.label}
                    </SheetClose>
                  )
                })}
                <SheetClose
                  render={
                    <Link
                      href="/#sosial"
                      className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                    />
                  }
                >
                  7. Media Sosial
                </SheetClose>
              </div>
              <SheetClose
                render={
                  <Button
                    render={<Link href="/#kontak" />}
                    size="lg"
                    className="h-11 w-full rounded-full"
                  />
                }
              >
                Gabung Bersama Kami
              </SheetClose>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  )
}
