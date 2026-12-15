"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react"
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type PanInfo,
} from "motion/react"

import { playBeraksiChime, unlockBeraksiAudio } from "@/lib/beraksi-sound"
import { type BeraksiItem } from "@/lib/peradah-data"
import { cn } from "@/lib/utils"

interface BeraksiPenjorProps {
  items: BeraksiItem[]
}

interface PillarEnrichment {
  aksara: string
  aksaraReading: string
  division: string
  actionLabel: string
  href: string
  image: string
}

const PILLAR_ENRICHMENT: Record<string, PillarEnrichment> = {
  berkarakter: {
    aksara: "ᬩᭂᬃ",
    aksaraReading: "ber",
    division: "Agama, Seni & Budaya",
    actionLabel: "Pembinaan Dharma, Pasraman & Literasi Lontar",
    href: "/program#agama-seni-budaya",
    image: "/assets/pura-dawn.jpg",
  },
  aktif: {
    aksara: "ᬅ",
    aksaraReading: "a",
    division: "Sosial Kemasyarakatan",
    actionLabel: "Bhakti Sosial, Tanggap Bencana & Pelayanan Umat",
    href: "/program#sosial",
    image: "/assets/aksi-hijau.jpg",
  },
  kolaboratif: {
    aksara: "ᬓ",
    aksaraReading: "ka",
    division: "Organisasi & Keanggotaan",
    actionLabel: "Sinergi 11 Kecamatan, Adat & Lintas Iman",
    href: "/program#organisasi",
    image: "/assets/kader-forum.jpg",
  },
  solutif: {
    aksara: "ᬲ",
    aksaraReading: "sa",
    division: "Ekonomi & Kewirausahaan",
    actionLabel: "Sekolah Bisnis Pemuda & Kemandirian UMKM Hindu",
    href: "/program#ekonomi",
    image: "/assets/mamuju-highland.jpg",
  },
  inspiratif: {
    aksara: "ᬇ",
    aksaraReading: "i",
    division: "Pendidikan & SDM",
    actionLabel: "Peradah Mengajar, Beasiswa & Kepemimpinan Muda",
    href: "/program#pendidikan-sdm",
    image: "/assets/kader-forum.jpg",
  },
}

const FALLBACK_ENRICHMENT: PillarEnrichment = {
  aksara: "ᬒᬁ",
  aksaraReading: "om",
  division: "Program Kerja 2026–2029",
  actionLabel: "Aksi Nyata Pemuda Hindu Kabupaten Mamuju",
  href: "/program",
  image: "/assets/pura-dawn.jpg",
}

const AUTO_CYCLE_MS = 3800
const CONNECTOR_HEIGHT = 60
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1]
const CONNECTOR_SPRING = { stiffness: 440, damping: 34, mass: 0.55 } as const
const PENJOR_SPRING = { stiffness: 120, damping: 14, mass: 0.9 } as const
const SWIPE_OFFSET_PX = 48
const SWIPE_VELOCITY_PX = 360

const contentVariants = {
  enter: ({ dir, reduced }: { dir: number; reduced: boolean }) => ({
    opacity: 0,
    x: reduced ? 0 : dir * 18,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: ({ dir, reduced }: { dir: number; reduced: boolean }) => ({
    opacity: 0,
    x: reduced ? 0 : dir * -18,
  }),
}

export function BeraksiPenjor({ items }: BeraksiPenjorProps) {
  const prefersReducedMotion = useReducedMotion()
  const reduced = Boolean(prefersReducedMotion)

  const [[activeIndex, direction], setSelection] = React.useState<
    [number, number]
  >([0, 1])
  const [isPaused, setIsPaused] = React.useState(false)
  const [isInView, setIsInView] = React.useState(true)
  const [stageWidth, setStageWidth] = React.useState(0)

  const sectionRef = React.useRef<HTMLElement | null>(null)
  const tablistRef = React.useRef<HTMLDivElement | null>(null)
  const connectorRef = React.useRef<HTMLDivElement | null>(null)
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([])
  const hasMeasuredRef = React.useRef(false)
  const leftRustleTimerRef = React.useRef<number | null>(null)
  const rightRustleTimerRef = React.useRef<number | null>(null)
  const lastHoverChimeRef = React.useRef<{ index: number; at: number }>({
    index: -1,
    at: 0,
  })

  // Live curved connector geometry
  const rawStartX = useMotionValue(0)
  const endXVal = useMotionValue(0)
  const springStartX = useSpring(rawStartX, CONNECTOR_SPRING)

  const connectorPath = useTransform(
    [springStartX, endXVal],
    ([sx, ex]: number[]) => {
      const h = CONNECTOR_HEIGHT
      const yStart = 6
      const yEnd = h - 6
      const c1y = yStart + (yEnd - yStart) * 0.58
      const c2y = yStart + (yEnd - yStart) * 0.42
      return `M ${sx.toFixed(1)} ${yStart} C ${sx.toFixed(1)} ${c1y.toFixed(1)}, ${ex.toFixed(1)} ${c2y.toFixed(1)}, ${ex.toFixed(1)} ${yEnd}`
    }
  )

  // Scroll-linked Penjor gate bow + counter-parallax rise as hero text tucks behind mountains
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })
  const { scrollYProgress: enterProgress } = useScroll({
    target: sectionRef,
    offset: ["start 98%", "start 34%"],
  })
  const scrollBowRaw = useTransform(scrollYProgress, [0.08, 0.72], [-2.8, 2.2])
  const scrollBow = useSpring(scrollBowRaw, { stiffness: 140, damping: 24 })

  const contentRiseY = useTransform(enterProgress, [0, 1], [68, 0])
  const contentRiseOpacity = useTransform(enterProgress, [0, 0.75], [0.14, 1])
  const contentRiseScale = useTransform(enterProgress, [0, 1], [0.95, 1])
  const penjorRiseY = useTransform(enterProgress, [0, 1], [48, 0])
  const penjorRiseOpacity = useTransform(enterProgress, [0, 0.7], [0.35, 1])

  const leftImpulseRaw = useMotionValue(0)
  const rightImpulseRaw = useMotionValue(0)
  const leftImpulse = useSpring(leftImpulseRaw, PENJOR_SPRING)
  const rightImpulse = useSpring(rightImpulseRaw, PENJOR_SPRING)

  const leftPenjorRotate = useTransform(
    [scrollBow, leftImpulse],
    ([bow, imp]: number[]) => (reduced ? 0 : bow + imp)
  )
  const rightPenjorRotate = useTransform(
    [scrollBow, rightImpulse],
    ([bow, imp]: number[]) => (reduced ? 0 : bow + imp)
  )

  // Horizontal drag motion value for touch swipe
  const dragX = useMotionValue(0)

  const safeIndex = items.length > 0 ? activeIndex % items.length : 0
  const activeItem = items[safeIndex]

  const triggerPenjorRustle = React.useCallback(
    (index: number) => {
      if (reduced || items.length === 0) return
      const mid = (items.length - 1) / 2
      const pulseLeft = index <= mid
      const pulseRight = index >= mid

      if (pulseLeft) {
        if (leftRustleTimerRef.current !== null) {
          window.clearTimeout(leftRustleTimerRef.current)
        }
        const strength = index === 0 ? 1.55 : index === 1 ? 1.15 : 0.75
        leftImpulseRaw.set(strength)
        leftRustleTimerRef.current = window.setTimeout(() => {
          leftImpulseRaw.set(0)
          leftRustleTimerRef.current = null
        }, 150)
      }
      if (pulseRight) {
        if (rightRustleTimerRef.current !== null) {
          window.clearTimeout(rightRustleTimerRef.current)
        }
        const strength =
          index === items.length - 1
            ? 1.55
            : index === items.length - 2
              ? 1.15
              : 0.75
        rightImpulseRaw.set(strength)
        rightRustleTimerRef.current = window.setTimeout(() => {
          rightImpulseRaw.set(0)
          rightRustleTimerRef.current = null
        }, 150)
      }
    },
    [reduced, items.length, leftImpulseRaw, rightImpulseRaw]
  )

  React.useEffect(() => {
    const unlock = () => unlockBeraksiAudio()
    window.addEventListener("pointerdown", unlock, { once: true, passive: true })
    window.addEventListener("keydown", unlock, { once: true })

    const section = sectionRef.current
    let io: IntersectionObserver | null = null
    if (section && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry) setIsInView(entry.isIntersecting)
        },
        { threshold: 0.25 }
      )
      io.observe(section)
    }

    return () => {
      window.removeEventListener("pointerdown", unlock)
      window.removeEventListener("keydown", unlock)
      io?.disconnect()
      if (leftRustleTimerRef.current !== null) {
        window.clearTimeout(leftRustleTimerRef.current)
      }
      if (rightRustleTimerRef.current !== null) {
        window.clearTimeout(rightRustleTimerRef.current)
      }
    }
  }, [])

  const measureConnector = React.useCallback(
    (jump = false) => {
      const connector = connectorRef.current
      const activeTab = tabRefs.current[safeIndex]
      if (!connector || !activeTab) return

      const connectorRect = connector.getBoundingClientRect()
      const tabRect = activeTab.getBoundingClientRect()
      const layoutWidth = connector.offsetWidth || connectorRect.width
      if (layoutWidth <= 0 || connectorRect.width <= 0 || tabRect.width <= 0)
        return

      const scaleFactor = connectorRect.width / layoutWidth
      const nextStartX =
        (tabRect.left - connectorRect.left + tabRect.width / 2) / scaleFactor
      const nextEndX = layoutWidth / 2

      setStageWidth(layoutWidth)
      endXVal.set(nextEndX)

      if (jump || reduced || !hasMeasuredRef.current) {
        rawStartX.jump(nextStartX)
        springStartX.jump(nextStartX)
        hasMeasuredRef.current = true
      } else {
        rawStartX.set(nextStartX)
      }
    },
    [safeIndex, reduced, rawStartX, springStartX, endXVal]
  )

  // Measure on active index change (plus next frame after Allo variable weight settles)
  React.useLayoutEffect(() => {
    measureConnector(false)
    const raf = window.requestAnimationFrame(() => measureConnector(false))
    return () => window.cancelAnimationFrame(raf)
  }, [measureConnector])

  // Re-measure cleanly on resize and once Allo + Noto Serif Balinese finish loading
  React.useEffect(() => {
    const connector = connectorRef.current
    const tablist = tablistRef.current
    if (!connector) return

    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => measureConnector(false))
      ro.observe(connector)
      if (tablist) ro.observe(tablist)
    }

    let cancelled = false
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        if (!cancelled) measureConnector(true)
      })
    }

    return () => {
      cancelled = true
      ro?.disconnect()
    }
  }, [measureConnector])

  const selectIndex = React.useCallback(
    (
      nextIndex: number,
      options: { rustle?: boolean; sound?: boolean; volume?: number } = {}
    ) => {
      const { rustle = true, sound = true, volume } = options
      if (items.length === 0) return
      const normalized = (nextIndex + items.length) % items.length
      setSelection(([prev]) => {
        if (normalized === prev) return [prev, 0]
        const dir = normalized > prev ? 1 : -1
        return [normalized, dir]
      })
      if (rustle) triggerPenjorRustle(normalized)
      if (sound) playBeraksiChime(normalized, volume ? { volume } : undefined)
    },
    [items.length, triggerPenjorRustle]
  )

  const stepBy = React.useCallback(
    (delta: number, options: { sound?: boolean; volume?: number } = {}) => {
      const { sound = true, volume } = options
      if (items.length === 0) return
      const next = (safeIndex + delta + items.length) % items.length
      setSelection([next, delta > 0 ? 1 : -1])
      triggerPenjorRustle(next)
      if (sound) playBeraksiChime(next, volume ? { volume } : undefined)
    },
    [items.length, safeIndex, triggerPenjorRustle]
  )

  // Gentle auto-cycle unless hovered, focused, off-screen, or reduced-motion
  React.useEffect(() => {
    if (reduced || isPaused || !isInView || items.length <= 1) return
    const timer = window.setInterval(() => {
      const next = (safeIndex + 1) % items.length
      setSelection([next, 1])
      triggerPenjorRustle(next)
      playBeraksiChime(next, { volume: 0.048, onlyIfUnlocked: true })
    }, AUTO_CYCLE_MS)
    return () => window.clearInterval(timer)
  }, [reduced, isPaused, isInView, items.length, safeIndex, triggerPenjorRustle])

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (items.length === 0) return
    let target: number | null = null
    if (event.key === "ArrowRight") {
      target = (index + 1) % items.length
    } else if (event.key === "ArrowLeft") {
      target = (index - 1 + items.length) % items.length
    } else if (event.key === "Home") {
      target = 0
    } else if (event.key === "End") {
      target = items.length - 1
    }
    if (target !== null) {
      event.preventDefault()
      selectIndex(target, { sound: true })
      tabRefs.current[target]?.focus()
    }
  }

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const swipedLeft =
      info.offset.x < -SWIPE_OFFSET_PX || info.velocity.x < -SWIPE_VELOCITY_PX
    const swipedRight =
      info.offset.x > SWIPE_OFFSET_PX || info.velocity.x > SWIPE_VELOCITY_PX

    if (swipedLeft) {
      dragX.jump(0)
      stepBy(1)
    } else if (swipedRight) {
      dragX.jump(0)
      stepBy(-1)
    } else {
      animate(dragX, 0, {
        type: "spring",
        duration: 0.35,
        bounce: 0.16,
        velocity: info.velocity.x,
      })
    }
  }

  if (!activeItem) return null

  const activeProof =
    PILLAR_ENRICHMENT[activeItem.id] ?? FALLBACK_ENRICHMENT
  const stepLabel = String(safeIndex + 1).padStart(2, "0")
  const totalLabel = String(items.length).padStart(2, "0")

  return (
    <section
      ref={sectionRef}
      aria-label="Nilai Tagline BERAKSI"
      className="relative z-20 -mt-12 w-full overflow-x-clip pt-20 pb-14 sm:pt-24 md:-mt-16 md:pt-28 md:pb-20 lg:-mt-28 lg:pt-24 lg:pb-24 xl:-mt-32 xl:pt-28"
    >
      {/* Full-bleed edge-emerging Balinese Penjors with scroll-linked rise, gate bow + breeze rustle */}
      <motion.div
        aria-hidden="true"
        style={reduced ? undefined : { y: penjorRiseY, opacity: penjorRiseOpacity }}
        className="pointer-events-none absolute top-0 -left-2 z-10 w-[138px] select-none will-change-transform sm:w-[195px] md:w-[240px] lg:w-[300px] xl:w-[365px] 2xl:w-[415px]"
      >
        <motion.div
          style={{
            rotate: leftPenjorRotate,
            transformOrigin: "0% 94%",
          }}
        >
          <img
            src="/assets/penjor-galungan.png"
            width={920}
            height={847}
            alt=""
            className="penjor-sway-left h-auto w-full object-contain"
          />
        </motion.div>
      </motion.div>

      <motion.div
        aria-hidden="true"
        style={reduced ? undefined : { y: penjorRiseY, opacity: penjorRiseOpacity }}
        className="pointer-events-none absolute top-0 -right-2 z-10 w-[138px] -scale-x-100 select-none will-change-transform sm:w-[195px] md:w-[240px] lg:w-[300px] xl:w-[365px] 2xl:w-[415px]"
      >
        <motion.div
          style={{
            rotate: rightPenjorRotate,
            transformOrigin: "0% 94%",
          }}
        >
          <img
            src="/assets/penjor-galungan.png"
            width={920}
            height={847}
            alt=""
            className="penjor-sway-right h-auto w-full object-contain"
          />
        </motion.div>
      </motion.div>

      {/* Centered kinetic BERAKSI wordmark rising smoothly as the hero text hides behind the mountains */}
      <motion.div
        style={
          reduced
            ? undefined
            : {
                y: contentRiseY,
                opacity: contentRiseOpacity,
                scale: contentRiseScale,
              }
        }
        className="relative z-20 mx-auto flex max-w-[680px] flex-col items-center px-6 text-center will-change-transform"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsPaused(false)
          }
        }}
      >
        {/* Solid, zero-spacing Allo Display BERAKSI with Aksara Bali furigana floating above */}
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Pilih huruf BERAKSI"
          className="inline-flex items-end justify-center"
        >
          {items.map((item, index) => {
            const isActive = index === safeIndex
            const meta = PILLAR_ENRICHMENT[item.id] ?? FALLBACK_ENRICHMENT

            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[index] = el
                }}
                type="button"
                role="tab"
                id={`beraksi-tab-${item.id}`}
                aria-selected={isActive}
                aria-controls={`beraksi-panel-${item.id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => {
                  const justHoveredSame =
                    lastHoverChimeRef.current.index === index &&
                    Date.now() - lastHoverChimeRef.current.at < 300
                  selectIndex(index, { sound: !justHoveredSame })
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse" && index !== safeIndex) {
                    lastHoverChimeRef.current = { index, at: Date.now() }
                    selectIndex(index, { sound: true, volume: 0.06 })
                  }
                }}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className="group relative inline-flex cursor-pointer flex-col items-center px-0 py-0 outline-none select-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-primary/45 active:scale-[0.97]"
              >
                {/* Aksara Bali furigana ruby annotation above each letter group */}
                <motion.span
                  aria-hidden="true"
                  animate={{
                    y: isActive && !reduced ? -3 : 0,
                  }}
                  transition={{
                    duration: reduced ? 0.1 : 0.18,
                    ease: EASE_OUT,
                  }}
                  className={cn(
                    "font-balinese mb-1.5 text-[18px] leading-none font-normal transition-colors duration-150 ease-(--ease-out) sm:mb-2 sm:text-[22px] md:text-[26px]",
                    isActive
                      ? "text-primary"
                      : "text-[#8a704c]/45 group-hover:text-[#8a704c]/80"
                  )}
                >
                  {meta.aksara}
                </motion.span>

                {/* Allo Variable Display letter segment (weight swells smoothly on active) */}
                <span
                  style={{
                    fontVariationSettings: isActive
                      ? '"wght" 780'
                      : '"wght" 460',
                  }}
                  className={cn(
                    "block font-sans text-[clamp(60px,9.2vw,132px)] leading-[0.88] tracking-[-0.045em] transition-[color,font-variation-settings] duration-150 ease-(--ease-out)",
                    isActive
                      ? "text-primary"
                      : "text-foreground/18 group-hover:text-foreground/50"
                  )}
                >
                  {item.key}
                </span>
              </button>
            )
          })}
        </div>

        {/* Animated curved crimson connector linking the active letter directly to its word */}
        <div
          ref={connectorRef}
          aria-hidden="true"
          className="pointer-events-none relative mt-2.5 w-full"
          style={{ height: CONNECTOR_HEIGHT }}
        >
          {stageWidth > 0 && (
            <svg
              width={stageWidth}
              height={CONNECTOR_HEIGHT}
              viewBox={`0 0 ${stageWidth} ${CONNECTOR_HEIGHT}`}
              className="block size-full overflow-visible"
            >
              {/* Soft outer halo at the active letter anchor */}
              <motion.circle
                cx={springStartX}
                cy={6}
                r={7}
                fill="var(--primary)"
                fillOpacity="0.14"
              />
              {/* Curved crimson connector */}
              <motion.path
                d={connectorPath}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="1.75"
                strokeOpacity="0.72"
                strokeLinecap="round"
              />
              {/* Top anchor dot directly beneath the active letter */}
              <motion.circle
                cx={springStartX}
                cy={6}
                r={3.5}
                fill="var(--primary)"
              />
              {/* Bottom anchor dot pointing straight into the active expanded word */}
              <motion.circle
                cx={endXVal}
                cy={CONNECTOR_HEIGHT - 6}
                r={3}
                fill="var(--primary)"
              />
            </svg>
          )}
        </div>

        {/* Swipeable meaning stage + real Peradah program proof (zero boxes) */}
        <motion.div
          role="tabpanel"
          id={`beraksi-panel-${activeItem.id}`}
          aria-labelledby={`beraksi-tab-${activeItem.id}`}
          drag={reduced ? false : "x"}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.22}
          dragMomentum={false}
          style={{ x: dragX, touchAction: "pan-y" }}
          onDragEnd={handleDragEnd}
          className="relative mt-1.5 min-h-[208px] w-full max-w-[560px] cursor-grab active:cursor-grabbing sm:min-h-[196px]"
        >
          <AnimatePresence
            mode="popLayout"
            initial={false}
            custom={{ dir: direction, reduced }}
          >
            <motion.div
              key={activeItem.id}
              custom={{ dir: direction, reduced }}
              variants={contentVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: reduced ? 0.1 : 0.18,
                ease: EASE_OUT,
              }}
              className="flex flex-col items-center"
            >
              <h3 className="font-sans text-[28px] leading-tight font-semibold tracking-[-0.025em] text-foreground sm:text-[34px]">
                <strong className="font-bold text-primary">
                  {activeItem.prefix}
                </strong>
                {activeItem.rest}
              </h3>

              <p className="mt-2.5 max-w-[520px] font-sans text-[16px] leading-[1.6] font-normal text-muted-foreground sm:text-[17.5px]">
                {activeItem.desc}
              </p>

              {/* Real Peradah Mamuju program proof — airy editorial link, no heavy box */}
              <Link
                href={activeProof.href}
                draggable={false}
                onPointerDown={(e) => e.stopPropagation()}
                className="group/proof mt-6 inline-flex max-w-full cursor-pointer items-center gap-3.5 rounded-full py-1.5 pr-3.5 pl-1.5 text-left transition-colors duration-150 ease-(--ease-out) hover:bg-secondary/90 focus-visible:ring-2 focus-visible:ring-primary/45 focus-visible:outline-none"
              >
                <img
                  src={activeProof.image}
                  width={96}
                  height={96}
                  alt={activeProof.division}
                  draggable={false}
                  className="size-11 shrink-0 rounded-full object-cover ring-1 ring-border/80 transition-transform duration-200 ease-(--ease-out) group-hover/proof:scale-105 sm:size-12"
                />

                <span className="flex min-w-0 flex-col">
                  <span className="text-[11px] font-semibold tracking-[0.06em] text-primary uppercase">
                    {activeProof.division}
                  </span>
                  <span className="truncate text-[13.5px] font-medium text-foreground/90 sm:text-[14px]">
                    {activeProof.actionLabel}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-full border border-border/80 bg-background text-muted-foreground transition-[color,border-color,transform] duration-150 ease-(--ease-out) group-hover/proof:border-primary/40 group-hover/proof:text-primary"
                >
                  <ArrowUpRight className="size-3.5 transition-transform duration-150 ease-(--ease-out) group-hover/proof:translate-x-0.5 group-hover/proof:-translate-y-0.5" />
                </span>
              </Link>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Subtle chapter step controls & mobile swipe cue */}
        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => stepBy(-1, { sound: true })}
            aria-label="Nilai BERAKSI sebelumnya"
            className="grid size-8 cursor-pointer place-items-center rounded-full text-muted-foreground/70 transition-colors duration-150 ease-(--ease-out) hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/45 focus-visible:outline-none active:scale-[0.95]"
          >
            <ChevronLeft className="size-4" />
          </button>

          <span className="font-mono text-[11.5px] tracking-[0.14em] text-muted-foreground/75 tabular-nums select-none">
            <span className="font-semibold text-foreground">{stepLabel}</span>
            <span className="mx-1.5 text-border">/</span>
            {totalLabel}
          </span>

          <button
            type="button"
            onClick={() => stepBy(1, { sound: true })}
            aria-label="Nilai BERAKSI berikutnya"
            className="grid size-8 cursor-pointer place-items-center rounded-full text-muted-foreground/70 transition-colors duration-150 ease-(--ease-out) hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/45 focus-visible:outline-none active:scale-[0.95]"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </motion.div>
    </section>
  )
}
