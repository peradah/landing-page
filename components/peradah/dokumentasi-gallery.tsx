"use client"

import * as React from "react"
import { Button } from "@ui-sdk/react/button"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/react/dialog"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Input, InputClear, InputGroup } from "@ui-sdk/react/input"
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react"

import { SiteFooter } from "@/components/peradah/site-footer"
import { SiteNavbar } from "@/components/peradah/site-navbar"
import { GALLERY, type GalleryItem } from "@/lib/peradah-data"
import { cn } from "@/lib/utils"

const MIN_VIEWER_ZOOM = 1
const MAX_VIEWER_ZOOM = 3
const VIEWER_ZOOM_STEP = 0.5

function clampViewerZoom(value: number) {
  return Math.min(
    MAX_VIEWER_ZOOM,
    Math.max(MIN_VIEWER_ZOOM, Math.round(value * 100) / 100)
  )
}

function getTileSpan(index: number, useBento: boolean) {
  if (!useBento) return "col-span-1 aspect-[4/3] md:col-span-4"
  const pattern = [
    "col-span-2 aspect-[16/10] md:col-span-7",
    "col-span-1 aspect-[4/3] md:col-span-5",
    "col-span-1 aspect-[4/3] md:col-span-4",
    "col-span-1 aspect-[4/3] md:col-span-4",
    "col-span-1 aspect-[4/3] md:col-span-4",
    "col-span-1 aspect-[4/3] md:col-span-5",
    "col-span-1 aspect-[4/3] md:aspect-[16/10] md:col-span-7",
    "col-span-2 aspect-[16/9] md:aspect-[21/9] md:col-span-12",
  ]
  return pattern[index % pattern.length]
}

interface DokumentasiGalleryProps {
  gallery?: GalleryItem[]
}

export function DokumentasiGallery({
  gallery = GALLERY,
}: DokumentasiGalleryProps = {}) {
  const [query, setQuery] = React.useState("")
  const [viewerOpen, setViewerOpen] = React.useState(false)
  const [activeId, setActiveId] = React.useState<string>(gallery[0]?.id ?? "")
  const [zoom, setZoom] = React.useState(1)
  const [pan, setPan] = React.useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = React.useState(false)

  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const panDragRef = React.useRef<{
    pointerId: number
    startX: number
    startY: number
    originX: number
    originY: number
  } | null>(null)

  const resetZoom = React.useCallback(() => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
    setIsPanning(false)
    panDragRef.current = null
  }, [])

  const zoomIn = React.useCallback(() => {
    setZoom((current) => clampViewerZoom(current + VIEWER_ZOOM_STEP))
  }, [])

  const zoomOut = React.useCallback(() => {
    setZoom((current) => {
      const next = clampViewerZoom(current - VIEWER_ZOOM_STEP)
      if (next <= 1) {
        setPan({ x: 0, y: 0 })
        setIsPanning(false)
        panDragRef.current = null
      }
      return next
    })
  }, [])

  const toggleQuickZoom = React.useCallback(() => {
    setZoom((current) => {
      if (current > 1) {
        setPan({ x: 0, y: 0 })
        setIsPanning(false)
        panDragRef.current = null
        return 1
      }
      return 2
    })
  }, [])

  const handleViewerOpenChange = React.useCallback(
    (open: boolean) => {
      setViewerOpen(open)
      if (!open) {
        resetZoom()
      }
    },
    [resetZoom]
  )

  const selectPhoto = React.useCallback(
    (id: string) => {
      setActiveId(id)
      resetZoom()
    },
    [resetZoom]
  )

  React.useEffect(() => {
    const fotoId = new URLSearchParams(window.location.search).get("foto")
    if (!fotoId || !gallery.some((item) => item.id === fotoId)) return
    const frameId = window.requestAnimationFrame(() => {
      selectPhoto(fotoId)
      setViewerOpen(true)
    })
    return () => window.cancelAnimationFrame(frameId)
  }, [gallery, selectPhoto])

  const thumbRefs = React.useRef<Record<string, HTMLButtonElement | null>>({})

  const normalizedQuery = query.trim().toLowerCase()

  const items = React.useMemo(() => {
    return gallery.filter((item) => {
      if (!normalizedQuery) return true
      const haystack =
        `${item.title} ${item.category} ${item.location} ${item.date} ${item.meta} ${item.desc}`.toLowerCase()
      return haystack.includes(normalizedQuery)
    })
  }, [gallery, normalizedQuery])

  const activeIndex = React.useMemo(() => {
    const idx = items.findIndex((item) => item.id === activeId)
    return idx >= 0 ? idx : 0
  }, [items, activeId])

  const activeItem = items[activeIndex] ?? gallery[0]

  const openPhoto = (id: string) => {
    selectPhoto(id)
    setViewerOpen(true)
  }

  const goPrev = React.useCallback(() => {
    if (items.length <= 1) return
    const prevIdx = (activeIndex - 1 + items.length) % items.length
    selectPhoto(items[prevIdx].id)
  }, [items, activeIndex, selectPhoto])

  const goNext = React.useCallback(() => {
    if (items.length <= 1) return
    const nextIdx = (activeIndex + 1) % items.length
    selectPhoto(items[nextIdx].id)
  }, [items, activeIndex, selectPhoto])

  const handleStagePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return
    if (event.button !== 0 && event.pointerType === "mouse") return
    event.currentTarget.setPointerCapture(event.pointerId)
    panDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: pan.x,
      originY: pan.y,
    }
    setIsPanning(true)
  }

  const handleStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = panDragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const rect = stageRef.current?.getBoundingClientRect()
    const maxOffsetX = rect ? (rect.width * (zoom - 1)) / 2 : 240
    const maxOffsetY = rect ? (rect.height * (zoom - 1)) / 2 : 180
    const nextX = Math.max(
      -maxOffsetX,
      Math.min(maxOffsetX, drag.originX + (event.clientX - drag.startX))
    )
    const nextY = Math.max(
      -maxOffsetY,
      Math.min(maxOffsetY, drag.originY + (event.clientY - drag.startY))
    )
    setPan({ x: nextX, y: nextY })
  }

  const handleStagePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = panDragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    panDragRef.current = null
    setIsPanning(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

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
        selectPhoto(items[0].id)
      } else if (event.key === "End" && items.length > 0) {
        event.preventDefault()
        selectPhoto(items[items.length - 1].id)
      } else if (event.key === "+" || event.key === "=") {
        event.preventDefault()
        zoomIn()
      } else if (event.key === "-" || event.key === "_") {
        event.preventDefault()
        zoomOut()
      } else if (event.key === "0") {
        event.preventDefault()
        resetZoom()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [viewerOpen, goPrev, goNext, items, selectPhoto, zoomIn, zoomOut, resetZoom])

  React.useEffect(() => {
    if (!viewerOpen || !activeItem) return
    const el = thumbRefs.current[activeItem.id]
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: reduced ? "auto" : "smooth",
    })
  }, [viewerOpen, activeItem])

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteNavbar />

      <main className="pt-32 md:pt-36">
        <section className="mx-auto flex max-w-[1140px] flex-col gap-8 px-5 md:px-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h1 className="font-serif text-[clamp(38px,4.8vw,56px)] leading-[1.06] font-normal tracking-[-0.025em]">
              Dokumentasi <em className="text-primary italic">Kegiatan</em>
            </h1>

            <Field className="flex w-full sm:max-w-[340px]">
              <FieldLabel className="sr-only">Cari dokumentasi</FieldLabel>
              <InputGroup className="flex h-11 w-full items-center gap-2.5 rounded-xl border border-border bg-secondary/50 px-3.5 focus-within:border-primary focus-within:bg-background focus-within:ring-2 focus-within:ring-primary/15">
                <Search
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
                <Input
                  type="search"
                  enterKeyHint="search"
                  value={query}
                  onValueChange={setQuery}
                  placeholder="Cari judul foto, lokasi, atau kegiatan..."
                  className="w-full bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none md:text-[14px]"
                />
                <InputClear
                  aria-label="Hapus pencarian dokumentasi"
                  className="grid size-6 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </InputClear>
              </InputGroup>
            </Field>
          </div>

          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-secondary/40 px-6 py-14 text-center">
              <p className="text-sm font-medium text-foreground">
                {normalizedQuery
                  ? `Tidak ada dokumentasi yang cocok dengan “${query.trim()}”.`
                  : "Belum ada dokumentasi kegiatan yang dipublikasikan."}
              </p>
              {normalizedQuery && (
                <Button
                  onClick={() => setQuery("")}
                  className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-border bg-background px-4 text-xs font-semibold text-foreground transition-[background-color,border-color,transform] duration-150 ease-(--ease-out) hover:border-primary/40 hover:bg-secondary active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  Tampilkan Semua Foto
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-4">
              {items.map((item, index) => (
                <Button
                  key={item.id}
                  aria-label={`Lihat foto ${item.title}`}
                  onClick={() => openPhoto(item.id)}
                  className={cn(
                    "group relative cursor-pointer overflow-hidden rounded-[16px] border border-border bg-secondary text-left transition-transform duration-150 ease-(--ease-out) active:scale-[0.985] motion-reduce:transition-none motion-reduce:active:scale-100 md:rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                    getTileSpan(index, !normalizedQuery)
                  )}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="size-full object-cover transition-transform duration-250 ease-(--ease-out) group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-b from-transparent via-foreground/10 to-foreground/78 p-3 text-background sm:p-4 md:p-5">
                    <div className="flex justify-end">
                      <span
                        aria-hidden="true"
                        className="hidden size-8 place-items-center rounded-full bg-background/90 text-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:grid"
                      >
                        <Expand className="size-3.5" />
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h2 className="line-clamp-2 text-[13px] leading-snug font-semibold text-white [overflow-wrap:anywhere] sm:text-base md:text-[17px]">
                        {item.title}
                      </h2>
                      <span className="mt-0.5 block truncate text-[11px] text-white/80 sm:text-xs">
                        {item.location} · {item.date}
                      </span>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />

      <Dialog open={viewerOpen} onOpenChange={handleViewerOpenChange}>
        <DialogBackdrop className="fixed inset-0 z-50 bg-[#0e0506]/92 backdrop-blur-md transition-opacity duration-200 ease-(--ease-out) motion-reduce:transition-none data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <DialogContent
          keepMounted
          initialFocus="content"
          className="fixed inset-0 z-50 flex h-dvh w-full flex-col justify-between bg-transparent text-white outline-none transition-[opacity,transform] duration-200 ease-(--ease-out) motion-reduce:transition-none motion-reduce:scale-100 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0"
        >
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-5 pt-[calc(1rem+env(safe-area-inset-top,0px))] pb-4 sm:px-7">
            <div className="min-w-0 flex-1">
              <DialogTitle className="truncate font-serif text-xl font-medium text-white sm:text-2xl">
                {viewerOpen && activeItem
                  ? activeItem.title
                  : "Penampil Galeri Dokumentasi"}
              </DialogTitle>
              {activeItem && (
                <DialogDescription className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-white/70">
                  <span className="inline-flex items-center gap-1">
                    <MapPin aria-hidden="true" className="size-3 text-primary" />
                    {activeItem.location}
                  </span>
                  <span>·</span>
                  <span>{activeItem.date}</span>
                </DialogDescription>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
              <span className="min-w-[5ch] rounded-full bg-white/10 px-3 py-1 text-center text-xs font-semibold tabular-nums text-white/90">
                {items.length > 0 ? `${activeIndex + 1} / ${items.length}` : "0 / 0"}
              </span>
              <DialogClose
                aria-label="Tutup penampil gambar"
                className="grid size-9 cursor-pointer place-items-center rounded-full bg-white/12 text-white transition-[background-color,transform] duration-150 ease-(--ease-out) hover:bg-white/22 active:scale-[0.95] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
              className="absolute left-3 z-20 grid size-10 cursor-pointer place-items-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-sm transition-[background-color,transform] duration-150 ease-(--ease-out) hover:bg-white/20 active:scale-[0.95] motion-reduce:transition-none disabled:opacity-35 sm:left-6 sm:size-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </Button>

            <figure className="flex max-h-full w-full max-w-[1040px] flex-col items-center gap-3">
              <div
                ref={stageRef}
                onDoubleClick={toggleQuickZoom}
                onPointerDown={handleStagePointerDown}
                onPointerMove={handleStagePointerMove}
                onPointerUp={handleStagePointerEnd}
                onPointerCancel={handleStagePointerEnd}
                className={cn(
                  "relative flex max-h-[54dvh] w-full items-center justify-center overflow-hidden rounded-2xl select-none",
                  zoom > 1
                    ? isPanning
                      ? "touch-none cursor-grabbing"
                      : "touch-none cursor-grab"
                    : "cursor-zoom-in"
                )}
              >
                {activeItem && (
                  <img
                    key={activeItem.id}
                    src={activeItem.image}
                    alt={activeItem.title}
                    draggable={false}
                    style={{
                      transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                    }}
                    className={cn(
                      "max-h-[54dvh] max-w-full rounded-2xl object-contain shadow-[0_24px_64px_rgba(0,0,0,0.6)] will-change-transform",
                      !isPanning &&
                        "transition-transform duration-200 ease-(--ease-out) motion-reduce:transition-none"
                    )}
                  />
                )}
              </div>

              <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/55 p-1 backdrop-blur-md">
                <Button
                  aria-label="Perkecil gambar"
                  onClick={zoomOut}
                  disabled={zoom <= MIN_VIEWER_ZOOM}
                  className="grid size-8 cursor-pointer place-items-center rounded-full text-white transition-[background-color,transform] duration-150 ease-(--ease-out) hover:bg-white/18 active:scale-[0.94] disabled:cursor-not-allowed disabled:opacity-35 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <ZoomOut aria-hidden="true" className="size-4" />
                </Button>
                <Button
                  aria-label="Reset zoom gambar"
                  onClick={resetZoom}
                  className="min-w-[54px] cursor-pointer rounded-full px-2.5 py-1 text-center text-xs font-semibold tabular-nums text-white/95 transition-[background-color,transform] duration-150 ease-(--ease-out) hover:bg-white/18 active:scale-[0.96] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {Math.round(zoom * 100)}%
                </Button>
                <Button
                  aria-label="Perbesar gambar"
                  onClick={zoomIn}
                  disabled={zoom >= MAX_VIEWER_ZOOM}
                  className="grid size-8 cursor-pointer place-items-center rounded-full text-white transition-[background-color,transform] duration-150 ease-(--ease-out) hover:bg-white/18 active:scale-[0.94] disabled:cursor-not-allowed disabled:opacity-35 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <ZoomIn aria-hidden="true" className="size-4" />
                </Button>
              </div>

              {activeItem && (
                <figcaption className="max-h-14 max-w-[640px] overflow-y-auto text-center text-[13px] leading-5 text-white/75 [overflow-wrap:anywhere] [overscroll-behavior:contain] sm:text-[13.5px]">
                  {activeItem.desc}
                </figcaption>
              )}
            </figure>

            <Button
              aria-label="Foto berikutnya"
              onClick={goNext}
              disabled={items.length <= 1}
              className="absolute right-3 z-20 grid size-10 cursor-pointer place-items-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-sm transition-[background-color,transform] duration-150 ease-(--ease-out) hover:bg-white/20 active:scale-[0.95] motion-reduce:transition-none disabled:opacity-35 sm:right-6 sm:size-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </Button>
          </div>

          <div className="shrink-0 border-t border-white/10 bg-black/35 px-4 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] backdrop-blur-md">
            <div className="mx-auto flex max-w-[960px] touch-pan-x items-center justify-start gap-2.5 overflow-x-auto py-1 [overscroll-behavior-x:contain] sm:justify-center">
              {items.map((item) => {
                const isActive = item.id === activeItem?.id
                return (
                  <Button
                    key={item.id}
                    ref={(el: HTMLButtonElement | null) => {
                      thumbRefs.current[item.id] = el
                    }}
                    aria-label={`Pilih thumbnail ${item.title}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => selectPhoto(item.id)}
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
