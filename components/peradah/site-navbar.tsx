"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Volume2, VolumeX, X } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { GabungKaderDialog } from "@/components/peradah/gabung-kader-dialog"
import { Button } from "@/components/ui/button"
import { playSoftTap, useSoundEnabled } from "@/lib/beraksi-sound"
import { NAV_LINKS } from "@/lib/peradah-data"
import { cn } from "@/lib/utils"

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1]

export function SiteNavbar() {
  const pathname = usePathname()
  const reduced = Boolean(useReducedMotion())
  const [scrolled, setScrolled] = React.useState(false)
  const [openedPath, setOpenedPath] = React.useState<string | null>(null)
  const [joinOpen, setJoinOpen] = React.useState(false)
  const [soundEnabled, setSoundEnabled] = useSoundEnabled()

  const mobileOpen = openedPath === pathname
  const setMobileOpen = React.useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      setOpenedPath((prevPath) => {
        const prevOpen = prevPath === pathname
        const nextOpen = typeof next === "function" ? next(prevOpen) : next
        return nextOpen ? pathname : null
      })
    },
    [pathname]
  )

  const toggleSound = () => {
    const next = !soundEnabled
    setSoundEnabled(next)
    if (next) {
      playSoftTap()
    }
  }

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  React.useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [mobileOpen, setMobileOpen])

  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.08 : 0.16, ease: EASE_OUT }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-30 bg-black/20 backdrop-blur-[2px] md:hidden"
          />
        )}
      </AnimatePresence>

      <header className="pointer-events-none fixed inset-x-0 top-[calc(1rem+env(safe-area-inset-top,0px))] z-40 flex justify-center px-4 md:top-[calc(1.25rem+env(safe-area-inset-top,0px))]">
        <nav
          aria-label="Navigasi utama"
          className={cn(
            "pointer-events-auto w-full max-w-[920px] overflow-hidden border border-border/80 bg-background/94 backdrop-blur-md transition-[box-shadow,border-radius] duration-200 ease-(--ease-out)",
            mobileOpen ? "rounded-[26px] md:rounded-full" : "rounded-[28px] md:rounded-full",
            scrolled || mobileOpen
              ? "shadow-[0_18px_42px_rgba(18,5,5,0.12)]"
              : "shadow-[0_12px_32px_rgba(18,5,5,0.06)]"
          )}
        >
          <div className="flex items-center justify-between gap-4 py-1.5 pr-1.5 pl-4">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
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
                  (pathname === link.href ||
                    pathname.startsWith(`${link.href}/`))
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

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={toggleSound}
                aria-label={
                  soundEnabled
                    ? "Matikan suara gamelan"
                    : "Aktifkan suara gamelan"
                }
                aria-pressed={soundEnabled}
                title={soundEnabled ? "Suara aktif" : "Suara nonaktif"}
                className={cn(
                  "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border transition-colors duration-150 ease-(--ease-out) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.95]",
                  soundEnabled
                    ? "border-border/80 bg-secondary/70 text-foreground hover:border-primary/35 hover:text-primary"
                    : "border-transparent bg-transparent text-muted-foreground/65 hover:bg-secondary hover:text-foreground"
                )}
              >
                {soundEnabled ? (
                  <Volume2 className="size-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="size-4" aria-hidden="true" />
                )}
              </button>

              <Button
                type="button"
                size="lg"
                onClick={() => setJoinOpen(true)}
                className="hidden h-9 rounded-full px-5 text-[13px] md:inline-flex"
              >
                Gabung Kader
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                aria-label={
                  mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
                }
                aria-expanded={mobileOpen}
                aria-controls="mobile-navbar-menu"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="size-9 rounded-full md:hidden"
              >
                {mobileOpen ? (
                  <X className="size-4" aria-hidden="true" />
                ) : (
                  <Menu className="size-4" aria-hidden="true" />
                )}
              </Button>
            </div>
          </div>

          {/* Mobile: Expanding pill dropdown menu */}
          <AnimatePresence initial={false}>
            {mobileOpen && (
              <motion.div
                id="mobile-navbar-menu"
                initial={
                  reduced ? { opacity: 0 } : { height: 0, opacity: 0 }
                }
                animate={
                  reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }
                }
                exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{
                  duration: reduced ? 0.1 : 0.22,
                  ease: EASE_OUT,
                }}
                className="overflow-hidden md:hidden"
              >
                <div className="border-t border-border/75 px-3 pt-2.5 pb-3.5">
                  <div className="flex flex-col gap-0.5">
                    {NAV_LINKS.map((link) => {
                      const isActive =
                        !link.href.startsWith("/#") &&
                        (pathname === link.href ||
                          pathname.startsWith(`${link.href}/`))
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          aria-current={isActive ? "page" : undefined}
                          onClick={() => setMobileOpen(false)}
                          className={cn(
                            "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14.5px] font-medium transition-colors hover:bg-secondary",
                            isActive
                              ? "bg-secondary font-semibold text-primary"
                              : "text-foreground"
                          )}
                        >
                          <span>{link.label}</span>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="size-1.5 rounded-full bg-primary"
                            />
                          )}
                        </Link>
                      )
                    })}
                  </div>

                  <div className="mt-3 pt-2 border-t border-border/60">
                    <Button
                      type="button"
                      size="lg"
                      onClick={() => {
                        setMobileOpen(false)
                        setJoinOpen(true)
                      }}
                      className="h-10 w-full rounded-full text-[13.5px]"
                    >
                      Gabung Kader
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>

      <GabungKaderDialog open={joinOpen} onOpenChange={setJoinOpen} />
    </>
  )
}
