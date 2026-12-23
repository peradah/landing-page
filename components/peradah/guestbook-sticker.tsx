"use client"

import * as React from "react"
import { Heart, RotateCcw, Trash2 } from "lucide-react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type PanInfo,
} from "motion/react"

import { playStickerPeel, playStickerStick } from "@/lib/beraksi-sound"
import type { GuestbookNoteRecord } from "@/lib/cms/types"
import {
  GUESTBOOK_CANVAS_HEIGHT,
  GUESTBOOK_CANVAS_WIDTH,
  GUESTBOOK_PAPER_THEMES,
  resolveStickerStyle,
  resolveVinylShape,
  strokesToSvgPath,
} from "@/lib/guestbook"
import { cn } from "@/lib/utils"

interface BurstParticle {
  id: number
  dx: number
  dy: number
  rotate: number
  kind: "heart" | "petal"
  delay: number
}

interface GuestbookStickerProps {
  note: GuestbookNoteRecord
  canvasRef: React.RefObject<HTMLDivElement | null>
  zIndex: number
  isLiked: boolean
  isNew?: boolean
  isArranging?: boolean
  canModerate: boolean
  isDeleting: boolean
  onBringToFront: (id: string) => void
  onMoveEnd: (
    id: string,
    posX: number,
    posY: number,
    rotation?: number
  ) => void
  onToggleLike: (id: string) => void
  onDelete: (id: string) => void
}

function createBurstParticles(seed: number): BurstParticle[] {
  const angles = [-72, -48, -24, 0, 24, 48, 72]
  return angles.map((deg, idx) => {
    const rad = ((deg - 90) * Math.PI) / 180
    const dist = 46 + ((seed + idx * 17) % 28)
    return {
      id: seed * 10 + idx,
      dx: Math.round(Math.cos(rad) * dist),
      dy: Math.round(Math.sin(rad) * dist) - 10,
      rotate: ((idx % 2 === 0 ? 1 : -1) * (18 + ((seed + idx * 13) % 26))),
      kind: idx % 2 === 0 ? "heart" : "petal",
      delay: idx * 0.025,
    }
  })
}

export function GuestbookSticker({
  note,
  canvasRef,
  zIndex,
  isLiked,
  isNew = false,
  isArranging = false,
  canModerate,
  isDeleting,
  onBringToFront,
  onMoveEnd,
  onToggleLike,
  onDelete,
}: GuestbookStickerProps) {
  const prefersReduced = useReducedMotion()
  const stickerRef = React.useRef<HTMLDivElement | null>(null)
  const sheenRef = React.useRef<HTMLDivElement | null>(null)
  const burstCounterRef = React.useRef(1)
  const lastHoverReplayRef = React.useRef(0)

  const [isDragging, setIsDragging] = React.useState(false)
  const [justDropped, setJustDropped] = React.useState(false)
  const [replayKey, setReplayKey] = React.useState(0)
  const [bursts, setBursts] = React.useState<BurstParticle[]>([])

  // 1:1 drag motion values (never spring-damped during track phase)
  const dragX = useMotionValue(0)
  const dragY = useMotionValue(0)

  // Physical pendulum swing driven by horizontal drag velocity
  const dragVelocityX = useVelocity(dragX)
  const rawSwing = useTransform(dragVelocityX, [-1200, 0, 1200], [10, 0, -10])
  const swingRotate = useSpring(rawSwing, { stiffness: 260, damping: 20 })

  // Subtle 3D tilt on pointer hover (zero React re-renders per move)
  const rawTiltX = useMotionValue(0)
  const rawTiltY = useMotionValue(0)
  const rotateX = useSpring(rawTiltX, { stiffness: 280, damping: 26 })
  const rotateY = useSpring(rawTiltY, { stiffness: 280, damping: 26 })

  const theme =
    GUESTBOOK_PAPER_THEMES[note.color] ?? GUESTBOOK_PAPER_THEMES.cream
  const stickerStyle = resolveStickerStyle(note.style, note.id)
  const vinylShape = resolveVinylShape(note.shape, note.id)
  const isFoilShimmer = note.color === "gold" || note.likes >= 3

  const triggerBurst = React.useCallback(() => {
    if (prefersReduced) return
    const seed = burstCounterRef.current++
    const particles = createBurstParticles(seed)
    setBursts(particles)
    window.setTimeout(() => {
      setBursts((prev) =>
        prev.filter((p) => !particles.some((np) => np.id === p.id))
      )
    }, 850)
  }, [prefersReduced])

  // Celebratory burst when newly slapped onto the wall
  React.useEffect(() => {
    if (isNew) {
      triggerBurst()
    }
  }, [isNew, triggerBurst])

  const updateSheen = (px: number, py: number, opacity: number) => {
    const sheen = sheenRef.current
    if (!sheen) return
    const angle = 115 + (px - 50) * 0.75
    sheen.style.opacity = String(opacity)
    sheen.style.background = isFoilShimmer
      ? `
      radial-gradient(circle at ${px}% ${py}%, rgba(255, 255, 255, 0.65) 0%, rgba(255, 244, 200, 0.22) 32%, transparent 60%),
      linear-gradient(${angle}deg,
        transparent 16%,
        rgba(255, 226, 148, 0.34) 38%,
        rgba(255, 198, 224, 0.26) 49%,
        rgba(186, 232, 255, 0.26) 59%,
        rgba(255, 245, 204, 0.28) 68%,
        transparent 82%
      )
    `
      : `
      radial-gradient(circle at ${px}% ${py}%, rgba(255, 255, 255, 0.52) 0%, rgba(255, 255, 255, 0.1) 34%, transparent 62%),
      linear-gradient(${angle}deg,
        transparent 22%,
        rgba(255, 255, 255, 0.28) 46%,
        rgba(255, 215, 230, 0.14) 52%,
        rgba(210, 240, 255, 0.14) 58%,
        transparent 76%
      )
    `
  }

  const clearSheen = () => {
    if (sheenRef.current) sheenRef.current.style.opacity = "0"
  }

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (
      prefersReduced ||
      isDragging ||
      !hasDrawing ||
      event.pointerType !== "mouse"
    ) {
      return
    }
    const now = Date.now()
    if (now - lastHoverReplayRef.current < 900) return
    lastHoverReplayRef.current = now
    setReplayKey((k) => k + 1)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || event.pointerType !== "mouse") return
    const el = stickerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const nx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
    const ny = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))

    rawTiltY.set((nx - 0.5) * 10)
    rawTiltX.set((0.5 - ny) * 10)
    updateSheen(
      Math.round(nx * 100),
      Math.round(ny * 100),
      isFoilShimmer ? 0.92 : 0.72
    )
  }

  const handlePointerLeave = () => {
    rawTiltX.set(0)
    rawTiltY.set(0)
    if (!isDragging) {
      clearSheen()
    }
  }

  const handleDragStart = () => {
    onBringToFront(note.id)
    setIsDragging(true)
    setJustDropped(false)
    updateSheen(48, 32, isFoilShimmer ? 0.95 : 0.82)
    playStickerPeel()
  }

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    setIsDragging(false)
    clearSheen()

    // Trigger crisp slap-down press settle
    if (!prefersReduced) {
      setJustDropped(true)
      window.setTimeout(() => setJustDropped(false), 160)
    }

    const canvas = canvasRef.current
    if (canvas) {
      const rect = canvas.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        const deltaXPct = (info.offset.x / rect.width) * 100
        const deltaYPct = (info.offset.y / rect.height) * 100
        const nextX = Math.max(2, Math.min(82, Math.round(note.posX + deltaXPct)))
        const nextY = Math.max(8, Math.min(82, Math.round(note.posY + deltaYPct)))

        // Organic micro-rotation shift when stuck back down by hand
        const velocitySign =
          Math.abs(info.velocity.x) > 40 ? Math.sign(info.velocity.x) : 0
        const nextRotation = Math.max(
          -6,
          Math.min(6, Math.round(note.rotation + velocitySign * -1))
        )

        dragX.set(0)
        dragY.set(0)
        onMoveEnd(note.id, nextX, nextY, nextRotation)
      }
    } else {
      dragX.set(0)
      dragY.set(0)
    }

    playStickerStick()
  }

  const handleLikeAction = () => {
    if (!isLiked) {
      triggerBurst()
    }
    onToggleLike(note.id)
  }

  const handleDoubleClick = () => {
    if (!isLiked) {
      triggerBurst()
      onToggleLike(note.id)
    } else {
      triggerBurst()
    }
  }

  const hasDrawing = note.strokes.length > 0
  const hasMessage = Boolean(note.message.trim())

  const renderDrawingAndMessage = () => (
    <>
      {hasDrawing && (
        <div className={cn(hasMessage ? "mb-1.5" : "my-1")}>
          <svg
            key={replayKey}
            viewBox={`0 0 ${GUESTBOOK_CANVAS_WIDTH} ${GUESTBOOK_CANVAS_HEIGHT}`}
            role="img"
            aria-label={`Coretan dari ${note.authorName}`}
            className="block aspect-[16/9] w-full"
          >
            {note.strokes.map((stroke, idx) =>
              replayKey > 0 && !prefersReduced ? (
                <motion.path
                  key={idx}
                  d={strokesToSvgPath(stroke.points)}
                  fill="none"
                  stroke={stroke.color}
                  strokeWidth={stroke.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    duration: Math.min(0.65, 0.22 + stroke.points.length * 0.008),
                    delay: idx * 0.14,
                    ease: "easeOut",
                  }}
                />
              ) : (
                <path
                  key={idx}
                  d={strokesToSvgPath(stroke.points)}
                  fill="none"
                  stroke={stroke.color}
                  strokeWidth={stroke.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )
            )}
          </svg>
        </div>
      )}

      {hasMessage && (
        <p
          className={cn(
            "font-handwriting whitespace-pre-line [overflow-wrap:anywhere]",
            hasDrawing
              ? "text-[23px] leading-[1.2] font-semibold"
              : "py-1 text-[27px] leading-[1.18] font-semibold"
          )}
        >
          {note.message}
        </p>
      )}
    </>
  )

  const isTaperedShape =
    stickerStyle === "vinyl" &&
    (vinylShape === "ellipse" ||
      vinylShape === "star" ||
      vinylShape === "octagon")

  const renderFooter = (onPolaroidWhite = false) => (
    <footer
      className={cn(
        "relative z-20 flex gap-2",
        isTaperedShape
          ? "mt-2 flex-col items-center justify-center gap-1.5 text-center"
          : "items-center justify-between",
        onPolaroidWhite
          ? "mt-2.5 px-1 text-[#231c18] dark:text-[#f5efe4]"
          : !isTaperedShape && "mt-2.5"
      )}
    >
      <span
        className={cn(
          "font-handwriting truncate text-[17px] leading-none font-medium opacity-75",
          isTaperedShape && "max-w-[140px]"
        )}
      >
        — {note.authorName}
      </span>

      <div
        className="flex shrink-0 items-center gap-1.5"
        onPointerDown={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        {hasDrawing && (
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            aria-label={`Putar ulang coretan dari ${note.authorName}`}
            title="Putar ulang coretan"
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full bg-background/65 opacity-0 transition-opacity group-hover:opacity-75 hover:text-primary hover:opacity-100 focus-visible:opacity-100"
          >
            <RotateCcw aria-hidden="true" className="size-3" />
          </button>
        )}

        <button
          type="button"
          onClick={handleLikeAction}
          aria-pressed={isLiked}
          aria-label={
            isLiked
              ? `Batal suka catatan dari ${note.authorName}`
              : `Suka catatan dari ${note.authorName}`
          }
          className={cn(
            "inline-flex cursor-pointer items-center gap-1 rounded-full bg-background/70 px-2 py-0.5 text-[11px] font-medium tabular-nums opacity-80 transition-[opacity,color,transform] hover:text-primary hover:opacity-100 active:scale-[0.92]",
            isLiked && "text-primary opacity-100"
          )}
        >
          <Heart
            aria-hidden="true"
            className={cn("size-3 transition-transform", isLiked && "scale-110 fill-current")}
          />
          {note.likes > 0 && <span>{note.likes}</span>}
        </button>

        {canModerate && (
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => onDelete(note.id)}
            aria-label={`Hapus catatan dari ${note.authorName}`}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full bg-background/65 text-destructive/75 opacity-75 transition-opacity hover:text-destructive hover:opacity-100 disabled:opacity-40"
          >
            <Trash2 aria-hidden="true" className="size-3" />
          </button>
        )}
      </div>
    </footer>
  )

  const isClippedVinyl =
    stickerStyle === "vinyl" &&
    (vinylShape === "octagon" || vinylShape === "star")
  const isCenteredVinyl = stickerStyle === "vinyl" && vinylShape !== "rounded"

  const targetScale = isDragging ? 1.06 : justDropped ? 0.965 : 1

  const stickerWidthClass =
    stickerStyle === "vinyl" && vinylShape === "star"
      ? "w-[258px] sm:w-[288px]"
      : stickerStyle === "vinyl" && vinylShape === "ellipse"
        ? "w-[252px] sm:w-[284px]"
        : "w-[225px] sm:w-[255px]"

  return (
    <motion.div
      ref={stickerRef}
      drag
      dragConstraints={canvasRef}
      dragElastic={0.14}
      dragMomentum={false}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onPointerDown={() => onBringToFront(note.id)}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onDoubleClick={handleDoubleClick}
      initial={
        prefersReduced
          ? { opacity: 1 }
          : isNew
            ? { opacity: 0, y: 54, scale: 1.2, rotate: note.rotation - 6 }
            : { opacity: 0, scale: 0.92, rotate: note.rotation - 3 }
      }
      animate={{
        opacity: 1,
        y: 0,
        scale: targetScale,
        rotate: isDragging ? 0 : note.rotation,
      }}
      whileHover={prefersReduced ? undefined : { scale: 1.025 }}
      transition={{
        type: "spring",
        stiffness: isNew ? 340 : 420,
        damping: isNew ? 22 : 25,
      }}
      style={{
        left: `${note.posX}%`,
        top: `${note.posY}%`,
        zIndex,
        x: dragX,
        y: dragY,
        rotateX: prefersReduced ? 0 : rotateX,
        rotateY: prefersReduced ? 0 : rotateY,
        transformPerspective: 900,
      }}
      className={cn(
        "group absolute cursor-grab touch-none select-none active:cursor-grabbing",
        stickerWidthClass,
        isArranging &&
          !isDragging &&
          "transition-[left,top] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        isDragging && "z-50"
      )}
    >
      {/* Floating heart & Kamboja petal burst on like / double-click */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-40 flex justify-center"
      >
        <AnimatePresence>
          {bursts.map((p) => (
            <motion.span
              key={p.id}
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.4, rotate: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                x: p.dx,
                y: p.dy,
                scale: [0.4, 1.15, 0.85],
                rotate: p.rotate,
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 0.72,
                delay: p.delay,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute"
            >
              {p.kind === "heart" ? (
                <Heart className="size-3.5 fill-[#c81920] text-[#c81920] drop-shadow-xs" />
              ) : (
                <span className="block size-2.5 rounded-tl-full rounded-br-full bg-[#f6c445] shadow-xs ring-1 ring-[#fffdf8]" />
              )}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {/* Inner wrapper applies physical velocity swing cleanly without fighting resting rotation */}
      <motion.div
        style={{ rotate: prefersReduced ? 0 : swingRotate }}
        className="relative"
      >
        {/* Style 1: Washi-Taped Matte Paper Note */}
        {stickerStyle === "washi" && (
          <div
            className={cn(
              "relative rounded-[8px] border transition-shadow duration-200",
              theme.cardClass,
              isDragging
                ? "shadow-[0_28px_52px_-12px_rgba(24,18,16,0.34),0_10px_20px_-6px_rgba(24,18,16,0.16)]"
                : "shadow-[0_10px_24px_-12px_rgba(24,18,16,0.24),0_2px_6px_rgba(24,18,16,0.08)] group-hover:shadow-[0_16px_32px_-12px_rgba(24,18,16,0.28)]"
            )}
          >
            {/* Translucent textured washi tape strip */}
            <div
              aria-hidden="true"
              className={cn(
                "sticker-washi-tape pointer-events-none absolute -top-3 left-1/2 z-20 h-6 w-20 -translate-x-1/2 -rotate-2 border border-black/5 shadow-xs backdrop-blur-[1px] transition-transform duration-200",
                theme.tapeClass,
                isDragging && "-translate-y-0.5 scale-x-105 opacity-75"
              )}
            />

            <div className="relative overflow-hidden rounded-[7px] px-4 pt-5 pb-3">
              <div
                aria-hidden="true"
                className="sticker-paper-grain pointer-events-none absolute inset-0 z-10"
              />
              <div
                ref={sheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-200"
              />
              {renderDrawingAndMessage()}
              {renderFooter()}
            </div>

            {/* Subtle interactive corner-peel hint on hover */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 z-20 size-5 origin-bottom-right rounded-tl-[8px] bg-gradient-to-tl from-black/12 via-white/60 to-transparent opacity-0 transition-all duration-200 group-hover:scale-115 group-hover:opacity-100"
            />
          </div>
        )}

        {/* Style 2: Perforated Postage Stamp */}
        {stickerStyle === "stamp" && (
          <div
            className={cn(
              "relative rounded-[8px] bg-white p-[9px] transition-shadow duration-200 dark:bg-zinc-900",
              isDragging
                ? "shadow-[0_28px_52px_-12px_rgba(24,18,16,0.34),0_10px_20px_-6px_rgba(24,18,16,0.16)]"
                : "shadow-[0_10px_24px_-12px_rgba(24,18,16,0.24),0_2px_6px_rgba(24,18,16,0.08)] group-hover:shadow-[0_16px_32px_-12px_rgba(24,18,16,0.28)]"
            )}
          >
            {/* Perforated stamp dots along the white rim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[3px] rounded-[5px] border border-dashed border-foreground/22"
            />

            <div
              className={cn(
                "relative overflow-hidden rounded-[4px] border px-3.5 pt-4 pb-2.5",
                theme.cardClass
              )}
            >
              <div
                aria-hidden="true"
                className="sticker-paper-grain pointer-events-none absolute inset-0 z-10"
              />
              <div
                ref={sheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-200"
              />

              {/* Subtle postmark header */}
              <div
                aria-hidden="true"
                className="mb-1.5 flex items-center justify-between text-[8px] font-semibold tracking-[0.16em] uppercase opacity-40"
              >
                <span>PERADAH · MAMUJU</span>
                <span>POSTMARK</span>
              </div>

              {renderDrawingAndMessage()}
              {renderFooter()}
            </div>
          </div>
        )}

        {/* Style 3: Polaroid / Postcard Frame */}
        {stickerStyle === "polaroid" && (
          <div
            className={cn(
              "relative rounded-[12px] border border-black/6 bg-white p-2.5 pb-3 transition-shadow duration-200 dark:border-white/10 dark:bg-zinc-900",
              isDragging
                ? "shadow-[0_28px_52px_-12px_rgba(24,18,16,0.34),0_10px_20px_-6px_rgba(24,18,16,0.16)]"
                : "shadow-[0_10px_24px_-12px_rgba(24,18,16,0.24),0_2px_6px_rgba(24,18,16,0.08)] group-hover:shadow-[0_16px_32px_-12px_rgba(24,18,16,0.28)]"
            )}
          >
            <div
              className={cn(
                "relative overflow-hidden rounded-[7px] border px-3.5 py-3.5",
                theme.cardClass
              )}
            >
              <div
                aria-hidden="true"
                className="sticker-paper-grain pointer-events-none absolute inset-0 z-10"
              />
              <div
                ref={sheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-200"
              />
              {renderDrawingAndMessage()}
            </div>
            {renderFooter(true)}
          </div>
        )}

        {/* Style 4: Die-Cut Glossy Vinyl Sticker in 5 Shapes */}
        {stickerStyle === "vinyl" && (
          <div
            className={cn(
              "transition-[filter,box-shadow] duration-200",
              isClippedVinyl &&
                (isDragging
                  ? "drop-shadow-[0_24px_26px_rgba(24,18,16,0.28)]"
                  : "drop-shadow-[0_8px_14px_rgba(24,18,16,0.16)] group-hover:drop-shadow-[0_14px_20px_rgba(24,18,16,0.22)]")
            )}
          >
            <div
              className={cn(
                "relative overflow-hidden bg-white transition-shadow duration-200 dark:bg-zinc-900",
                vinylShape === "rounded" && "rounded-[24px] p-[7px]",
                vinylShape === "ellipse" && "rounded-[50%] p-[8px]",
                vinylShape === "arch" &&
                  "rounded-t-[130px] rounded-b-[24px] p-[7px]",
                vinylShape === "octagon" && "sticker-clip-octagon p-[8px]",
                vinylShape === "star" &&
                  "sticker-clip-star aspect-square p-[10px]",
                !isClippedVinyl &&
                  (isDragging
                    ? "shadow-[0_28px_52px_-12px_rgba(24,18,16,0.34),0_10px_20px_-6px_rgba(24,18,16,0.16)]"
                    : "shadow-[0_10px_24px_-12px_rgba(24,18,16,0.24),0_2px_6px_rgba(24,18,16,0.08)] group-hover:shadow-[0_16px_32px_-12px_rgba(24,18,16,0.28)]")
              )}
            >
              <div
                className={cn(
                  "relative overflow-hidden border",
                  theme.cardClass,
                  vinylShape === "rounded" && "rounded-[18px] px-4 pt-4 pb-3",
                  vinylShape === "ellipse" &&
                    "rounded-[50%] px-10 pt-7 pb-6 text-center",
                  vinylShape === "arch" &&
                    "rounded-t-[122px] rounded-b-[18px] px-5 pt-7 pb-3.5 text-center",
                  vinylShape === "octagon" &&
                    "sticker-clip-octagon border-0 px-8 py-6 text-center",
                  vinylShape === "star" &&
                    "sticker-clip-star flex h-full w-full flex-col justify-center border-0 px-12 py-11 text-center"
                )}
              >
                <div
                  aria-hidden="true"
                  className="sticker-paper-grain pointer-events-none absolute inset-0 z-10"
                />
                <div
                  ref={sheenRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-200"
                />
                <div className={cn(isCenteredVinyl && "mx-auto w-full")}>
                  {renderDrawingAndMessage()}
                  {renderFooter()}
                </div>
              </div>

              {/* Interactive vinyl corner-peel curl on hover (rounded & arch shapes) */}
              {(vinylShape === "rounded" || vinylShape === "arch") && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[7px] bottom-[7px] z-20 size-6 origin-bottom-right rounded-tl-[12px] rounded-br-[17px] bg-gradient-to-tl from-black/14 via-white/75 to-transparent opacity-0 transition-all duration-200 group-hover:scale-110 group-hover:opacity-100"
                />
              )}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
