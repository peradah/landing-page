"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@ui-sdk/react/button"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/react/dialog"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control"
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  X,
} from "lucide-react"

import { SiteFooter } from "@/components/peradah/site-footer"
import { SiteNavbar } from "@/components/peradah/site-navbar"
import { GALLERY, type GalleryFilterKey } from "@/lib/peradah-data"
import { cn } from "@/lib/utils"

const FILTERS: { value: GalleryFilterKey; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "Dharma", label: "Dharma" },
  { value: "Kaderisasi", label: "Kaderisasi" },
  { value: "Sosial", label: "Sosial & Alam" },
  { value: "Budaya", label: "Budaya" },
]

function getTileSpan(index: number, isAll: boolean) {
  if (!isAll) return "aspect-[4/3] md:col-span-4"
  const pattern = [
    "aspect-[16/10] md:col-span-7",
    "aspect-[4/3] md:col-span-5",
    "aspect-[4/3] md:col-span-4",
    "aspect-[4/3] md:col-span-4",
    "aspect-[4/3] md:col-span-4",
    "aspect-[4/3] md:col-span-5",
    "aspect-[16/10] md:col-span-7",
    "aspect-[21/9] md:col-span-12",
  ]
  return pattern[index % pattern.length]
}

export function DokumentasiGallery() {
  const searchParams = useSearchParams()
  const initialFotoId = searchParams.get("foto")

  const [filter, setFilter] = React.useState<GalleryFilterKey>("all")
  const [viewerOpen, setViewerOpen] = React.useState(() =>
    Boolean(initialFotoId && GALLERY.some((item) => item.id === initialFotoId))
  )
  const [activeId, setActiveId] = React.useState<string>(() => {
    if (initialFotoId && GALLERY.some((item) => item.id === initialFotoId)) {
      return initialFotoId
    }
    return GALLERY[0].id
  })

  const thumbRefs = React.useRef<Record<string, HTMLButtonElement | null>>({})

  const items = React.useMemo(
    () =>
      filter === "all"
        ? GALLERY
        : GALLERY.filter((item) => item.category === filter),
    [filter]
  )

  const activeIndex = React.useMemo(() => {
    const idx = items.findIndex((item) => item.id === activeId)
    return idx >= 0 ? idx : 0
  }, [items, activeId])

  const activeItem = items[activeIndex] ?? GALLERY[0]

  const openPhoto = (id: string) => {
    setActiveId(id)
    setViewerOpen(true)
  }

  const goPrev = React.useCallback(() => {
    if (items.length <= 1) return
    const prevIdx = (activeIndex - 1 + items.length) % items.length
    setActiveId(items[prevIdx].id)
  }, [items, activeIndex])

  const goNext = React.useCallback(() => {
    if (items.length <= 1) return
    const nextIdx = (activeIndex + 1) % items.length
    setActiveId(items[nextIdx].id)
  }, [items, activeIndex])

  React.useEffect(() => {
    if (!viewerOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        goPrev()
      } else if (event.key === "ArrowRight") {
        event.preventDefault()
        goNext()
      } else if (event.key === "Home" && items.length > 0) {
        event.preventDefault()
        setActiveId(items[0].id)
      } else if (event.key === "End" && items.length > 0) {
        event.preventDefault()
        setActiveId(items[items.length - 1].id)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [viewerOpen, goPrev, goNext, items])

  React.useEffect(() => {
    if (!viewerOpen || !activeItem) return
    const el = thumbRefs.current[activeItem.id]
    el?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" })
  }, [viewerOpen, activeItem])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNavbar />

      <main className="pt-32 md:pt-36">
        <section className="mx-auto flex max-w-[1140px] flex-col gap-10 px-5 md:px-7">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h1 className="font-serif text-[clamp(38px,4.8vw,56px)] leading-[1.06] font-normal tracking-[-0.025em]">
              Dokumentasi <em className="text-primary italic">Kegiatan</em>
            </h1>

            <SegmentedControl
              aria-label="Filter kategori dokumentasi"
              value={filter}
              onValueChange={(next) => {
                if (
                  next === "all" ||
                  next === "Dharma" ||
                  next === "Kaderisasi" ||
                  next === "Sosial" ||
                  next === "Budaya"
                ) {
                  setFilter(next)
                }
              }}
              className="org-segmented flex flex-wrap rounded-full border border-border bg-secondary p-1"
            >
              <SegmentedControlIndicator />
              {FILTERS.map((f) => (
                <SegmentedControlItem
                  key={f.value}
                  value={f.value}
                  className="inline-flex h-8 cursor-pointer items-center rounded-full px-3.5 text-xs font-semibold text-muted-foreground transition-colors data-checked:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {f.label}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </div>

          <div className="grid grid-cols-12 gap-4">
            {items.map((item, index) => (
              <Button
                key={item.id}
                aria-label={`Lihat foto ${item.title}`}
                onClick={() => openPhoto(item.id)}
                className={cn(
                  "group relative col-span-12 cursor-pointer overflow-hidden rounded-[20px] border border-border bg-secondary text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  getTileSpan(index, filter === "all")
                )}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-b from-foreground/5 via-foreground/10 to-foreground/78 p-5 text-background">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-background/92 px-3 py-1 text-[11px] font-semibold text-foreground backdrop-blur-xs">
                      {item.category}
                    </span>
                    <span
                      aria-hidden="true"
                      className="grid size-8 place-items-center rounded-full bg-background/90 text-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    >
                      <Expand className="size-3.5" />
                    </span>
                  </div>
                  <div>
                    <h2 className="text-base leading-snug font-semibold text-white sm:text-[17px]">
                      {item.title}
                    </h2>
                    <span className="mt-0.5 block text-xs text-white/80">
                      {item.location} · {item.date}
                    </span>
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />

      <Dialog open={viewerOpen} onOpenChange={setViewerOpen}>
        <DialogBackdrop className="fixed inset-0 z-50 bg-[#0e0506]/92 backdrop-blur-md transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <DialogContent
          keepMounted
          initialFocus="content"
          className="fixed inset-0 z-50 flex h-dvh w-screen flex-col justify-between bg-transparent text-white outline-none transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0"
        >
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7">
            <div className="min-w-0 flex-1">
              <DialogTitle className="truncate font-serif text-xl font-medium text-white sm:text-2xl">
                {viewerOpen ? activeItem.title : "Penampil Galeri Dokumentasi"}
              </DialogTitle>
              <DialogDescription className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-white/70">
                <span className="inline-flex items-center gap-1">
                  <MapPin aria-hidden="true" className="size-3 text-primary" />
                  {activeItem.location}
                </span>
                <span>·</span>
                <span>{activeItem.date}</span>
              </DialogDescription>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tabular-nums text-white/90">
                {activeIndex + 1} / {items.length}
              </span>
              <DialogClose
                aria-label="Tutup penampil gambar"
                className="grid size-9 cursor-pointer place-items-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <X aria-hidden="true" className="size-4" />
              </DialogClose>
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-4 sm:px-16">
            <Button
              aria-label="Foto sebelumnya"
              onClick={goPrev}
              disabled={items.length <= 1}
              className="absolute left-3 z-10 grid size-10 cursor-pointer place-items-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-white/20 disabled:opacity-35 sm:left-6 sm:size-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </Button>

            <figure className="flex max-h-full max-w-[1040px] flex-col items-center gap-3">
              <img
                key={activeItem.id}
                src={activeItem.image}
                alt={activeItem.title}
                className="max-h-[58dvh] max-w-full rounded-2xl object-contain shadow-[0_24px_64px_rgba(0,0,0,0.6)]"
              />
              <figcaption className="max-w-[640px] text-center text-[13.5px] leading-5 text-white/75">
                {activeItem.desc}
              </figcaption>
            </figure>

            <Button
              aria-label="Foto berikutnya"
              onClick={goNext}
              disabled={items.length <= 1}
              className="absolute right-3 z-10 grid size-10 cursor-pointer place-items-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-white/20 disabled:opacity-35 sm:right-6 sm:size-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </Button>
          </div>

          <div className="shrink-0 border-t border-white/10 bg-black/35 px-4 py-3.5 backdrop-blur-md">
            <div className="mx-auto flex max-w-[960px] items-center justify-start gap-2.5 overflow-x-auto py-1 sm:justify-center">
              {items.map((item) => {
                const isActive = item.id === activeItem.id
                return (
                  <Button
                    key={item.id}
                    ref={(el: HTMLButtonElement | null) => {
                      thumbRefs.current[item.id] = el
                    }}
                    aria-label={`Pilih thumbnail ${item.title}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => setActiveId(item.id)}
                    className={cn(
                      "relative h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border transition-[opacity,transform,border-color,box-shadow] duration-150 sm:h-16 sm:w-24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      isActive
                        ? "scale-[1.03] border-primary opacity-100 ring-2 ring-primary ring-offset-2 ring-offset-[#0e0506]"
                        : "border-white/15 opacity-50 hover:opacity-85"
                    )}
                  >
                    <img
                      src={item.image}
                      alt=""
                      className="size-full object-cover"
                    />
                  </Button>
                )
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
