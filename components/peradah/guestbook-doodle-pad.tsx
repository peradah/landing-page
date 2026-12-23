"use client"

import * as React from "react"
import { Eraser, Undo2 } from "lucide-react"

import {
  GUESTBOOK_CANVAS_HEIGHT,
  GUESTBOOK_CANVAS_WIDTH,
  GUESTBOOK_INK_COLORS,
  strokesToSvgPath,
  type GuestbookStroke,
} from "@/lib/guestbook"
import { cn } from "@/lib/utils"

interface GuestbookDoodlePadProps {
  strokes: GuestbookStroke[]
  onChange: (next: GuestbookStroke[]) => void
  className?: string
}

export function GuestbookDoodlePad({
  strokes,
  onChange,
  className,
}: GuestbookDoodlePadProps) {
  const svgRef = React.useRef<SVGSVGElement | null>(null)
  const [inkColor, setInkColor] = React.useState<string>(
    GUESTBOOK_INK_COLORS[0].hex
  )
  const [penWidth, setPenWidth] = React.useState<number>(3)
  const [activeStroke, setActiveStroke] =
    React.useState<GuestbookStroke | null>(null)

  const getRelativePoint = (
    event: React.PointerEvent<SVGSVGElement>
  ): [number, number] | null => {
    const svg = svgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return null
    const x = Math.max(
      0,
      Math.min(
        GUESTBOOK_CANVAS_WIDTH,
        ((event.clientX - rect.left) / rect.width) * GUESTBOOK_CANVAS_WIDTH
      )
    )
    const y = Math.max(
      0,
      Math.min(
        GUESTBOOK_CANVAS_HEIGHT,
        ((event.clientY - rect.top) / rect.height) * GUESTBOOK_CANVAS_HEIGHT
      )
    )
    return [Number(x.toFixed(1)), Number(y.toFixed(1))]
  }

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (strokes.length >= 60) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const pt = getRelativePoint(event)
    if (!pt) return
    setActiveStroke({
      color: inkColor,
      width: penWidth,
      points: [pt],
    })
  }

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!activeStroke) return
    const pt = getRelativePoint(event)
    if (!pt) return

    setActiveStroke((prev) => {
      if (!prev || prev.points.length >= 480) return prev
      const last = prev.points[prev.points.length - 1]
      const dx = pt[0] - last[0]
      const dy = pt[1] - last[1]
      // Skip tiny jitter (< 2px) to keep payload compact & strokes smooth
      if (dx * dx + dy * dy < 4) return prev
      return { ...prev, points: [...prev.points, pt] }
    })
  }

  const finishStroke = () => {
    if (!activeStroke) return
    onChange([...strokes, activeStroke])
    setActiveStroke(null)
  }

  const allStrokes = activeStroke ? [...strokes, activeStroke] : strokes

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1.5"
            role="radiogroup"
            aria-label="Pilih warna tinta"
          >
            {GUESTBOOK_INK_COLORS.map((swatch) => {
              const selected = inkColor === swatch.hex
              return (
                <button
                  key={swatch.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={swatch.label}
                  onClick={() => setInkColor(swatch.hex)}
                  style={{ backgroundColor: swatch.hex }}
                  className={cn(
                    "size-5 cursor-pointer rounded-full border border-black/15 transition-transform",
                    selected
                      ? "scale-115 ring-2 ring-primary ring-offset-2 ring-offset-background"
                      : "hover:scale-105"
                  )}
                />
              )
            })}
          </div>

          <span aria-hidden="true" className="h-4 w-px bg-border" />

          <div className="flex items-center gap-1">
            {[
              { size: 2.5, label: "Tipis" },
              { size: 4.5, label: "Tebal" },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setPenWidth(opt.size)}
                className={cn(
                  "cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors",
                  penWidth === opt.size
                    ? "bg-foreground text-background"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={() => onChange(strokes.slice(0, -1))}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Batalkan goresan terakhir"
          >
            <Undo2 aria-hidden="true" className="size-3" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={() => onChange([])}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-destructive disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Bersihkan kanvas coretan"
          >
            <Eraser aria-hidden="true" className="size-3" />
            <span>Hapus</span>
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-dashed border-foreground/20 bg-white/75 dark:bg-black/20">
        {allStrokes.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-muted-foreground/75 select-none">
            Coret atau gambar sesuatu di sini...
          </div>
        )}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${GUESTBOOK_CANVAS_WIDTH} ${GUESTBOOK_CANVAS_HEIGHT}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          aria-label="Kanvas coretan buku tamu"
          className="block aspect-[16/9] w-full cursor-crosshair touch-none select-none"
        >
          {allStrokes.map((stroke, idx) => (
            <path
              key={idx}
              d={strokesToSvgPath(stroke.points)}
              fill="none"
              stroke={stroke.color}
              strokeWidth={stroke.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
      </div>
    </div>
  )
}
