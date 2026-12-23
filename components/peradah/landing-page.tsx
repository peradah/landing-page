"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Mail,
  MapPin,
  Phone,
} from "lucide-react"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react"

import { AksaraHeading } from "@/components/peradah/aksara-heading"
import { BeraksiPenjor } from "@/components/peradah/beraksi-penjor"
import { JejaringSection } from "@/components/peradah/jejaring-section"
import { NewsCardStats } from "@/components/peradah/news-card-stats"
import { SiteFooter } from "@/components/peradah/site-footer"
import { SiteNavbar } from "@/components/peradah/site-navbar"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  playConfirmChime,
  playDivisionTick,
  playSoftTap,
  playSuccessChord,
} from "@/lib/beraksi-sound"
import {
  DEFAULT_SITE_SETTINGS,
  type SiteContentSettings,
} from "@/lib/cms/types"
import { DEFAULT_LOCAL_UNITS, type LocalUnit } from "@/lib/jejaring-data"
import {
  AGENDAS,
  DISTRICTS,
  GALLERY,
  NEWS,
  PURPOSES,
  type AgendaItem,
  type GalleryItem,
  type NewsItem,
} from "@/lib/peradah-data"
import {
  PROGRAM_DIVISIONS,
  type ProgramDivision,
} from "@/lib/program-data"
import { cn } from "@/lib/utils"
import { buildSubmissionWhatsAppUrl } from "@/lib/whatsapp"

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1]

function SocialIcon({ id }: { id: string }) {
  switch (id) {
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      )
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      )
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4" aria-hidden="true">
          <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
          <path d="M10 9.5l5 2.5-5 2.5v-5z" fill="currentColor" stroke="none" />
        </svg>
      )
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
          <path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2V3z" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
          <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.5-5.2A8.5 8.5 0 1 1 21 11.5z" />
        </svg>
      )
  }
}

interface PeradahLandingPageProps {
  news?: NewsItem[]
  agendas?: AgendaItem[]
  gallery?: GalleryItem[]
  programDivisions?: ProgramDivision[]
  localUnits?: LocalUnit[]
  settings?: SiteContentSettings
}

export function PeradahLandingPage({
  news = NEWS,
  agendas = AGENDAS,
  gallery = GALLERY,
  programDivisions = PROGRAM_DIVISIONS,
  localUnits = DEFAULT_LOCAL_UNITS,
  settings = DEFAULT_SITE_SETTINGS,
}: PeradahLandingPageProps = {}) {
  const reduced = Boolean(useReducedMotion())

  const [nama, setNama] = React.useState("")
  const [kecamatan, setKecamatan] = React.useState<string>(DISTRICTS[0])
  const [kontak, setKontak] = React.useState("")
  const [keperluan, setKeperluan] = React.useState<string>(PURPOSES[0])
  const [pesan, setPesan] = React.useState("")
  const [formState, setFormState] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
    whatsappUrl?: string
  }>({ kind: "idle", message: "" })
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const [activeDivisionId, setActiveDivisionId] = React.useState(
    programDivisions[0]?.id ?? ""
  )
  const [hoveredGalleryId, setHoveredGalleryId] = React.useState<string | null>(
    null
  )
  const [copiedField, setCopiedField] = React.useState<
    "email" | "phone" | null
  >(null)
  const copyTimerRef = React.useRef<number | null>(null)

  const activeDivision =
    programDivisions.find((d) => d.id === activeDivisionId) ??
    programDivisions[0]
  const totalProgramCount = programDivisions.reduce(
    (sum, div) => sum + div.items.length,
    0
  )

  const hasNews = news.length > 0
  const hasAgendas = agendas.length > 0
  const hasGallery = gallery.length > 0
  const hasAddress = Boolean(settings.contactAddress.trim())
  const hasEmail = Boolean(settings.contactEmail.trim())
  const hasPhone = Boolean(settings.contactPhoneLabel.trim())
  const hasHours = Boolean(settings.contactHours.trim())
  const hasAnyContactInfo = hasAddress || hasEmail || hasPhone || hasHours
  const hasSocialLinks = settings.socialLinks.length > 0

  const nameInputRef = React.useRef<HTMLInputElement>(null)
  const heroRef = React.useRef<HTMLElement>(null)
  const heroBgRef = React.useRef<HTMLImageElement>(null)
  const heroFgRef = React.useRef<HTMLImageElement>(null)
  const heroTextRef = React.useRef<HTMLDivElement>(null)
  const profilImageRef = React.useRef<HTMLDivElement>(null)

  const { scrollYProgress: profilScroll } = useScroll({
    target: profilImageRef,
    offset: ["start end", "end start"],
  })
  const profilParallaxY = useTransform(profilScroll, [0, 1], [-18, 18])

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  React.useEffect(() => {
    const hero = heroRef.current
    const bg = heroBgRef.current
    const fg = heroFgRef.current
    const text = heroTextRef.current
    if (!hero || !bg) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (reducedMotion.matches) return

    let scrollRaf: number | null = null
    const updateHeroScroll = () => {
      scrollRaf = null
      if (!text) return
      const heroH = hero.offsetHeight || 700
      const scrollY = Math.max(0, window.scrollY)
      const progress = Math.min(1, scrollY / (heroH * 0.65))
      const sinkY = Math.min(heroH * 0.56, scrollY * 0.78)
      const scale = 1 - progress * 0.045
      text.style.transform = `translate3d(0px, ${sinkY.toFixed(1)}px, 0px) scale(${scale.toFixed(4)})`
      text.style.opacity = String(Math.max(0.12, 1 - progress * 0.82))
    }

    const onScroll = () => {
      if (scrollRaf === null) {
        scrollRaf = window.requestAnimationFrame(updateHeroScroll)
      }
    }

    updateHeroScroll()
    window.addEventListener("scroll", onScroll, { passive: true })

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)")
    let rafId: number | null = null
    let onPointerMove: ((e: PointerEvent) => void) | null = null
    let onPointerLeave: (() => void) | null = null

    if (finePointer.matches) {
      const MAX_X = 24
      const MAX_Y = 14
      const SCALE = 1.07

      let targetX = 0
      let targetY = 0
      let currentX = 0
      let currentY = 0
      let lastTime = 0

      const applyParallax = (x: number, y: number) => {
        const transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0px) scale(${SCALE})`
        bg.style.transform = transform
        if (fg) fg.style.transform = transform
      }

      applyParallax(0, 0)

      const tick = (now: number) => {
        const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60
        lastTime = now

        const alpha = 1 - Math.exp(-7.5 * dt)
        currentX += (targetX - currentX) * alpha
        currentY += (targetY - currentY) * alpha

        if (
          Math.abs(targetX - currentX) < 0.04 &&
          Math.abs(targetY - currentY) < 0.04
        ) {
          currentX = targetX
          currentY = targetY
          applyParallax(currentX, currentY)
          rafId = null
          lastTime = 0
          return
        }

        applyParallax(currentX, currentY)
        rafId = window.requestAnimationFrame(tick)
      }

      const start = () => {
        if (rafId === null) {
          lastTime = 0
          rafId = window.requestAnimationFrame(tick)
        }
      }

      onPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return
        const rect = hero.getBoundingClientRect()
        if (rect.bottom <= 0 || rect.top >= window.innerHeight) return

        const nx = Math.max(
          -1,
          Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2)
        )
        const ny = Math.max(
          -1,
          Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2)
        )

        targetX = nx * MAX_X
        targetY = ny * MAX_Y
        start()
      }

      onPointerLeave = () => {
        targetX = 0
        targetY = 0
        start()
      }

      window.addEventListener("pointermove", onPointerMove, { passive: true })
      document.documentElement.addEventListener("mouseleave", onPointerLeave)
    }

    return () => {
      window.removeEventListener("scroll", onScroll)
      if (onPointerMove) window.removeEventListener("pointermove", onPointerMove)
      if (onPointerLeave) {
        document.documentElement.removeEventListener(
          "mouseleave",
          onPointerLeave
        )
      }
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      if (scrollRaf !== null) window.cancelAnimationFrame(scrollRaf)
      bg.style.transform = ""
      if (fg) fg.style.transform = ""
      if (text) {
        text.style.transform = ""
        text.style.opacity = ""
      }
    }
  }, [])

  const handleCopyContact = async (
    field: "email" | "phone",
    value: string
  ) => {
    try {
      await navigator.clipboard?.writeText(value)
    } catch {
      // Fallback silently if clipboard permission is denied
    }
    playConfirmChime()
    setCopiedField(field)
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedField(null)
      copyTimerRef.current = null
    }, 2000)
  }

  const handleAgendaRsvp = (agendaTitle: string) => {
    playConfirmChime()
    setKeperluan("Pendaftaran Agenda Kegiatan")
    setPesan(
      `Om Swastyastu, saya ingin mendaftar untuk agenda: ${agendaTitle}.`
    )
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    document
      .getElementById("kontak")
      ?.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" })
    window.setTimeout(
      () => nameInputRef.current?.focus(),
      prefersReduced ? 0 : 450
    )
  }

  const handleContactSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()
    if (isSubmitting) return

    const submittedName = nama.trim()
    const submittedContact = kontak.trim()
    const submittedMessage = pesan.trim()

    if (!submittedName || !submittedContact || !submittedMessage) {
      setFormState({
        kind: "error",
        message:
          "Mohon lengkapi nama lengkap, nomor WhatsApp/surel, dan pesan singkat Anda terlebih dahulu.",
      })
      return
    }

    const payload = {
      type: "kontak" as const,
      nama: submittedName,
      kecamatan,
      kontak: submittedContact,
      topik: keperluan,
      pesan: submittedMessage,
    }

    setIsSubmitting(true)
    let whatsappUrl = buildSubmissionWhatsAppUrl(
      payload,
      settings.contactPhoneHref
    )

    try {
      const res = await fetch("/api/cms/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string
        } | null
        setFormState({
          kind: "error",
          message:
            data?.error ??
            "Gagal mengirim pesan. Mohon periksa kembali data yang Anda isi.",
        })
        setIsSubmitting(false)
        return
      }

      const data = (await res.json().catch(() => null)) as {
        whatsappUrl?: string
      } | null
      if (data?.whatsappUrl) {
        whatsappUrl = data.whatsappUrl
      }
    } catch {
      // Keep graceful client confirmation & WhatsApp forwarding even if offline
    } finally {
      setIsSubmitting(false)
    }

    window.open(whatsappUrl, "_blank", "noopener,noreferrer")
    playSuccessChord()
    setFormState({
      kind: "success",
      message: `Om Swastyastu ${submittedName}, pesan Anda untuk "${keperluan}" (${kecamatan}) telah kami terima dan diteruskan ke WhatsApp Sekretariat Peradah Mamuju.`,
      whatsappUrl,
    })
    setNama("")
    setKontak("")
    setPesan("")
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteNavbar />

      <main id="beranda">
        {/* Hero with sacred Aksara Bali opening & mountain parallax */}
        <section
          ref={heroRef}
          className="relative flex min-h-[480px] flex-col justify-start overflow-hidden bg-background pt-26 pb-[180px] sm:min-h-[560px] sm:pt-30 sm:pb-[215px] md:min-h-[clamp(660px,88svh,880px)] md:pt-34 md:pb-[285px] lg:pt-38 lg:pb-[320px]"
        >
          <div
            className="hero-horizon-mask pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[370px] overflow-hidden sm:h-[450px] md:inset-0 md:h-full"
            aria-hidden="true"
          >
            <img
              ref={heroBgRef}
              src="/assets/hero-horizon.jpg"
              alt=""
              className="relative z-0 size-full object-cover object-bottom will-change-transform"
            />
          </div>

          <div
            ref={heroTextRef}
            className="relative z-10 mx-auto flex max-w-[740px] flex-col items-center px-6 pt-3 text-center will-change-transform"
          >
            <motion.span
              aria-hidden="true"
              title="Om Swastyastu"
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0.1 : 0.45, ease: EASE_OUT }}
              className="font-balinese mb-3 text-[19px] leading-none text-[#8d704a]/85 select-none sm:text-[23px]"
            >
              ᬒᬁ ᬲ᭄ᬯᬲ᭄ᬢ᭄ᬬᬲ᭄ᬢᬸ
            </motion.span>

            <h1
              style={{ fontVariationSettings: '"wght" 720' }}
              className="font-sans text-[clamp(34px,8.6vw,76px)] leading-[1.05] font-bold tracking-[-0.04em] text-foreground md:leading-[1.04]"
            >
              {settings.heroTitlePrefix}
              <br />
              Bergerak &amp;{" "}
              <span
                style={{ fontVariationSettings: '"wght" 860' }}
                className="font-sans font-extrabold tracking-[-0.045em] text-primary"
              >
                {settings.heroTitleHighlight}
              </span>
            </h1>

            <p className="mt-4 max-w-[540px] font-serif text-[clamp(16.5px,4.1vw,24px)] leading-[1.42] text-foreground/85 italic sm:mt-5">
              &ldquo;{settings.heroMotto}&rdquo;
            </p>
          </div>

          <div
            className="hero-mountains-fg pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[370px] overflow-hidden sm:h-[450px] md:inset-0 md:h-full"
            aria-hidden="true"
          >
            <img
              ref={heroFgRef}
              src="/assets/hero-mountains-cutout.png"
              alt=""
              className="relative z-1 size-full object-cover object-bottom will-change-transform"
            />
          </div>
        </section>

        {settings.beraksi.length > 0 && (
          <BeraksiPenjor items={settings.beraksi} />
        )}

        {/* Profil — Aksara Bali heading + de-boxed parallax Pura Dawn */}
        <section id="profil" className="pt-20 md:pt-28">
          <div className="mx-auto max-w-[1140px] px-5 md:px-7">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="flex flex-col gap-5">
                <AksaraHeading
                  aksara="ᬥᬃᬫ ᬮᬦ᭄ ᬪᬓ᭄ᬢᬶ"
                  aksaraTitle="Dharma lan Bhakti"
                >
                  {settings.profilHeadlinePrefix}{" "}
                  <em className="text-primary italic">
                    {settings.profilHeadlineHighlight}
                  </em>{" "}
                  {settings.profilHeadlineSuffix}
                </AksaraHeading>

                <p className="text-[15.5px] leading-[1.68] text-muted-foreground">
                  <strong className="font-semibold text-foreground">
                    DPK Peradah Indonesia Kabupaten Mamuju
                  </strong>{" "}
                  {settings.profilSummary}
                </p>

                <div className="mt-1 flex flex-wrap items-center gap-5">
                  <Button
                    render={<Link href="/profil" />}
                    size="lg"
                    className="h-10 rounded-full px-5 text-[13px]"
                  >
                    Lihat Profil Lengkap
                    <ArrowRight className="size-3.5" />
                  </Button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-5 border-t border-border/70 pt-5">
                  <img
                    src="/assets/logo-peradah-42.png"
                    alt="42 Tahun Peradah Indonesia — Digdaya Peradah Merawat Indonesia"
                    width={728}
                    height={919}
                    loading="lazy"
                    decoding="async"
                    className="h-12 w-auto object-contain select-none sm:h-14"
                  />
                  <span
                    aria-hidden="true"
                    className="h-8 w-px shrink-0 bg-border/80"
                  />
                  <img
                    src="/assets/logo-spirit-of-hindu.png"
                    alt="Spirit of Hindu — Peradah Indonesia"
                    width={605}
                    height={374}
                    loading="lazy"
                    decoding="async"
                    className="h-9 w-auto object-contain select-none sm:h-10"
                  />
                </div>
              </div>

              <div
                ref={profilImageRef}
                className="hidden overflow-hidden rounded-[24px] bg-secondary/40 lg:block"
              >
                <motion.img
                  src={settings.profilImage}
                  alt="Ilustrasi Pura di perbukitan Mamuju menghadap fajar pesisir Sulawesi Barat"
                  style={
                    reduced ? undefined : { y: profilParallaxY, scale: 1.08 }
                  }
                  className="aspect-[4/3] w-full object-cover will-change-transform"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Program Kerja — Aksara Bali heading + crossfade preview + musical division rows */}
        {activeDivision && (
          <section id="program" className="pt-24 md:pt-32">
            <div className="mx-auto max-w-[1140px] px-5 md:px-7">
              <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
                <div className="flex flex-col gap-6 lg:sticky lg:top-28">
                  <div className="flex flex-col gap-3">
                    <AksaraHeading
                      aksara="ᬓᬃᬬ · ᬧ᭄ᬭᭀᬕ᭄ᬭᬫ᭄"
                      aksaraTitle="Karya · Program"
                    >
                      Program Kerja{" "}
                      <em className="text-primary italic">
                        {settings.gbhkPeriod}
                      </em>
                    </AksaraHeading>
                    <p className="text-[14.5px] leading-6 text-muted-foreground">
                      {settings.gbhkVision}
                    </p>
                  </div>

                  {/* Smooth AnimatePresence crossfade on the sticky division showcase */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-secondary">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div
                        key={activeDivision.id}
                        initial={{ opacity: 0, scale: reduced ? 1 : 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: reduced ? 0.1 : 0.26,
                          ease: EASE_OUT,
                        }}
                        className="absolute inset-0"
                      >
                        <img
                          src={activeDivision.image}
                          alt={activeDivision.name}
                          className="size-full object-cover"
                        />
                        <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-foreground/82 via-foreground/22 to-transparent p-5 text-white">
                          <span className="font-mono text-[11px] font-medium tracking-[0.06em] text-white/75 uppercase">
                            {activeDivision.num} ·{" "}
                            {activeDivision.items.length} Program Kerja
                          </span>
                          <div className="mt-1 font-serif text-xl leading-snug font-medium">
                            {activeDivision.shortName}
                          </div>
                          <div className="mt-1 text-xs text-white/80">
                            {activeDivision.wakilKetuaName} &amp;{" "}
                            {activeDivision.koordinatorName}
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div>
                    <Button
                      render={<Link href="/program" />}
                      size="lg"
                      className="h-10 rounded-full px-5 text-[13px]"
                    >
                      Lihat Seluruh {totalProgramCount} Program
                      <ArrowUpRight className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="divide-y divide-border/80 border-t border-b border-border/80">
                  {programDivisions.map((division, index) => {
                    const isActive = division.id === activeDivision.id
                    return (
                      <Link
                        key={division.id}
                        href={`/program#${division.id}`}
                        onPointerEnter={(e) => {
                          if (
                            e.pointerType === "mouse" &&
                            division.id !== activeDivisionId
                          ) {
                            setActiveDivisionId(division.id)
                            playDivisionTick(index)
                          }
                        }}
                        onFocus={() => setActiveDivisionId(division.id)}
                        className={cn(
                          "group relative grid grid-cols-[36px_minmax(0,1fr)_auto] items-baseline gap-4 px-3.5 py-5 transition-colors duration-150 ease-(--ease-out) sm:gap-6 sm:px-5",
                          isActive ? "bg-secondary/75" : "hover:bg-secondary/45"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="program-active-rail"
                            transition={
                              reduced
                                ? { duration: 0.1 }
                                : { type: "spring", duration: 0.28, bounce: 0.08 }
                            }
                            aria-hidden="true"
                            className="absolute inset-y-3 left-0 w-[2.5px] rounded-full bg-primary"
                          />
                        )}

                        <span
                          className={cn(
                            "font-serif text-xl leading-none italic transition-colors",
                            isActive
                              ? "text-primary"
                              : "text-muted-foreground/70 group-hover:text-primary"
                          )}
                        >
                          {division.num}
                        </span>

                        <div className="flex min-w-0 flex-col gap-1">
                          <h3 className="text-[17px] leading-snug font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                            {division.shortName}
                          </h3>
                          <p className="text-[13.5px] leading-5 text-muted-foreground">
                            {division.items
                              .map((item) => item.title)
                              .slice(0, 2)
                              .join(" · ")}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 text-xs font-medium text-muted-foreground">
                          <span className="hidden tabular-nums sm:inline">
                            {division.items.length} program
                          </span>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="size-4 text-muted-foreground transition-transform duration-150 ease-(--ease-out) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                          />
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Berita & Agenda — hidden when both empty; adapts cleanly when only one has content */}
        {(hasNews || hasAgendas) && (
          <section id="berita" className="pt-24 md:pt-32">
            <div className="mx-auto flex max-w-[1140px] flex-col gap-10 px-5 md:px-7">
              <div className="flex flex-wrap items-end justify-between gap-4">
                {hasNews && hasAgendas ? (
                  <AksaraHeading
                    aksara="ᬯᬃᬢ · ᬅᬕᬾᬦ᭄ᬤ"
                    aksaraTitle="Warta · Agenda"
                  >
                    Kabar Terbaru &amp;{" "}
                    <em className="text-primary italic">Jadwal Aksi</em>
                  </AksaraHeading>
                ) : hasNews ? (
                  <AksaraHeading aksara="ᬯᬃᬢ" aksaraTitle="Warta">
                    Kabar <em className="text-primary italic">Terbaru</em>
                  </AksaraHeading>
                ) : (
                  <AksaraHeading aksara="ᬅᬕᬾᬦ᭄ᬤ" aksaraTitle="Agenda">
                    Jadwal <em className="text-primary italic">Aksi</em>
                  </AksaraHeading>
                )}

                {hasNews && (
                  <Button
                    render={<Link href="/berita" />}
                    variant="outline"
                    className="h-10 rounded-full px-4 text-[13px]"
                  >
                    Semua Berita
                    <ArrowUpRight className="size-3.5" />
                  </Button>
                )}
              </div>

              <div
                className={cn(
                  "grid grid-cols-1 items-start gap-12",
                  hasNews && hasAgendas
                    ? "lg:grid-cols-[1.2fr_0.8fr] lg:gap-14"
                    : "max-w-[820px]"
                )}
              >
                {hasNews && (
                  <div className="divide-y divide-border/80 border-t border-b border-border/80">
                    {news.slice(0, 3).map((item) => (
                      <Link
                        key={item.id}
                        href={`/berita/${item.slug}`}
                        className="group block px-2 py-5 transition-colors duration-150 ease-(--ease-out) hover:bg-secondary/50 sm:px-3"
                      >
                        <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-[184px_minmax(0,1fr)]">
                          <div className="h-36 overflow-hidden rounded-2xl bg-secondary">
                            <img
                              src={item.image}
                              alt={item.title}
                              className="size-full object-cover transition-transform duration-300 ease-(--ease-out) group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                            />
                          </div>
                          <div className="flex min-w-0 flex-col gap-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              <span className="font-semibold text-primary">
                                {item.category}
                              </span>
                              <span>·</span>
                              <span>{item.date}</span>
                              <span>·</span>
                              <span>{item.readTime}</span>
                            </div>
                            <h3 className="line-clamp-2 text-[17.5px] leading-[24px] font-semibold tracking-tight text-foreground transition-colors [overflow-wrap:anywhere] group-hover:text-primary">
                              {item.title}
                            </h3>
                            <p className="line-clamp-2 text-[13.5px] leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                              {item.excerpt}
                            </p>
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                              <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-foreground transition-colors group-hover:text-primary">
                                Baca selengkapnya
                                <ArrowRight className="size-3.5 transition-transform duration-150 ease-(--ease-out) group-hover:translate-x-0.5" />
                              </span>
                              <NewsCardStats
                                likesCount={item.likesCount}
                                commentsCount={item.commentsCount}
                              />
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {hasAgendas && (
                  <div className="flex flex-col gap-5">
                    {hasNews && (
                      <div className="flex flex-col gap-1">
                        <span
                          aria-hidden="true"
                          className="font-balinese text-[15px] leading-none text-[#8d704a]/80 select-none"
                        >
                          ᬅᬕᬾᬦ᭄ᬤ
                        </span>
                        <h3 className="font-serif text-[28px] leading-tight font-medium text-foreground">
                          Agenda Mendatang
                        </h3>
                      </div>
                    )}

                    <div className="divide-y divide-border/80 border-t border-b border-border/80">
                      {agendas.map((agenda) => (
                        <div
                          key={agenda.id}
                          className="grid grid-cols-[54px_minmax(0,1fr)] items-start gap-4 py-4.5"
                        >
                          <div className="rounded-xl border border-[#ecd1d3] bg-linear-to-br from-[#fdf2f2] to-[#f7e2e4] px-1 py-2 text-center tabular-nums">
                            <span className="block text-[18px] leading-tight font-semibold text-foreground">
                              {agenda.day}
                            </span>
                            <span className="mt-0.5 block text-[10px] font-semibold tracking-[0.06em] text-primary uppercase">
                              {agenda.month}
                            </span>
                          </div>
                          <div className="flex min-w-0 flex-col gap-1.5">
                            <h4 className="text-[15px] leading-5 font-semibold text-foreground [overflow-wrap:anywhere]">
                              {agenda.title}
                            </h4>
                            <p className="text-[13px] text-muted-foreground [overflow-wrap:anywhere]">
                              {agenda.location}
                            </p>
                            <div className="mt-1 flex items-center justify-between gap-2">
                              <Badge
                                variant="secondary"
                                className="h-auto shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-accent-foreground"
                              >
                                {agenda.status}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="xs"
                                className="h-auto cursor-pointer px-0 text-xs font-semibold text-foreground hover:bg-transparent hover:text-primary"
                                onClick={() => handleAgendaRsvp(agenda.title)}
                              >
                                Daftar
                                <ArrowRight data-icon="inline-end" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Dokumentasi — hidden when gallery is empty */}
        {hasGallery && (
          <section id="dokumentasi" className="pt-24 md:pt-32">
            <div className="mx-auto flex max-w-[1140px] flex-col gap-10 px-5 md:px-7">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <AksaraHeading
                  aksara="ᬕᬮᬾᬭᬶ · ᬓᭂᬩᭂᬃᬲᬫᬵᬦ᭄"
                  aksaraTitle="Galeri · Kebersamaan"
                >
                  Jejak Langkah &amp;{" "}
                  <em className="text-primary italic">Kebersamaan</em>
                </AksaraHeading>

                <Button
                  render={<Link href="/dokumentasi" />}
                  variant="outline"
                  className="h-10 rounded-full px-4 text-[13px]"
                >
                  Buka Galeri
                  <ArrowUpRight className="size-3.5" />
                </Button>
              </div>

              <div
                className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-4"
                onMouseLeave={() => setHoveredGalleryId(null)}
              >
                {gallery.slice(0, 5).map((item, index) => {
                  const isWide = item.wide
                  const isMobileFeatured = index === 0
                  const isDimmed =
                    hoveredGalleryId !== null && hoveredGalleryId !== item.id
                  return (
                    <Link
                      key={item.id}
                      href={`/dokumentasi?foto=${item.id}`}
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") {
                          setHoveredGalleryId(item.id)
                        }
                      }}
                      onClick={() => playSoftTap()}
                      className={cn(
                        "group relative overflow-hidden rounded-[18px] bg-secondary text-left transition-opacity duration-250 ease-(--ease-out) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:rounded-[22px]",
                        isMobileFeatured
                          ? "col-span-2 aspect-[16/10]"
                          : "col-span-1 aspect-[4/3]",
                        isWide
                          ? "md:col-span-6 md:aspect-[16/10]"
                          : "md:col-span-4 md:aspect-[4/3]",
                        isDimmed && "opacity-75"
                      )}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="size-full object-cover transition-transform duration-300 ease-(--ease-out) group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                      <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-b from-transparent via-foreground/12 to-foreground/80 p-3 text-background sm:p-4 md:p-5">
                        <h3 className="line-clamp-2 text-[13px] leading-snug font-semibold transition-transform duration-200 ease-(--ease-out) group-hover:-translate-y-0.5 sm:text-sm md:text-base">
                          {item.title}
                        </h3>
                        <span className="mt-0.5 block truncate text-[11px] text-background/85 md:text-xs">
                          {item.meta}
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {/* Jejaring Basis — Komisariat Kecamatan, Peradah Desa & STT */}
        <JejaringSection units={localUnits} />

        {/* Buku Tamu / Dinding Jejak — understated editorial strip */}
        <section className="pt-14 md:pt-16">
          <div className="mx-auto max-w-[1140px] px-5 md:px-7">
            <div className="flex flex-col justify-between gap-3 border-y border-border/70 py-5 sm:flex-row sm:items-center md:py-6">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2.5">
                <span className="font-serif text-[17px] font-medium text-foreground">
                  Buku Tamu
                </span>
                <span
                  aria-hidden="true"
                  className="hidden text-muted-foreground/50 sm:inline"
                >
                  ·
                </span>
                <p className="text-[13.5px] leading-relaxed text-muted-foreground">
                  Tinggalkan pesan singkat atau coretan kecil di dinding jejak
                  Peradah Mamuju.
                </p>
              </div>
              <Link
                href="/buku-tamu"
                onClick={() => playSoftTap()}
                className="group inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-foreground/80 transition-colors hover:text-primary"
              >
                <span>Buka Buku Tamu</span>
                <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
              </Link>
            </div>
          </div>
        </section>

        {/* Kontak — Aksara Bali heading + de-boxed click-to-copy ledger + folded social icon pills */}
        <section id="kontak" className="pt-24 md:pt-32">
          <div className="mx-auto max-w-[1140px] px-5 md:px-7">
            <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
              <div className="flex flex-col gap-7">
                <AksaraHeading
                  aksara="ᬲᬫ᭄ᬩᬸᬗ᭄ · ᬓᭀᬦ᭄ᬢᬓ᭄"
                  aksaraTitle="Sambung · Kontak"
                >
                  Terhubung &amp;{" "}
                  <em className="text-primary italic">Berkolaborasi</em>
                </AksaraHeading>

                {/* De-boxed editorial contact ledger with tactile click-to-copy */}
                {hasAnyContactInfo && (
                  <div className="divide-y divide-border/80 border-t border-b border-border/80">
                    {hasAddress && (
                      <div className="grid grid-cols-[24px_minmax(0,1fr)] items-start gap-4 py-4">
                        <MapPin
                          aria-hidden="true"
                          className="mt-0.5 size-4 text-primary"
                        />
                        <div className="min-w-0">
                          <h3 className="text-[12.5px] font-semibold tracking-[0.02em] text-foreground">
                            {settings.contactAddressTitle}
                          </h3>
                          <p className="mt-1 text-[14px] leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                            {settings.contactAddress}
                          </p>
                        </div>
                      </div>
                    )}

                    {hasEmail && (
                      <div className="grid grid-cols-[24px_minmax(0,1fr)_auto] items-start gap-4 py-4">
                        <Mail
                          aria-hidden="true"
                          className="mt-0.5 size-4 text-primary"
                        />
                        <div className="min-w-0">
                          <h3 className="text-[12.5px] font-semibold tracking-[0.02em] text-foreground">
                            Surel Resmi
                          </h3>
                          <a
                            href={`mailto:${settings.contactEmail}`}
                            className="mt-1 block text-[14px] text-muted-foreground transition-colors [overflow-wrap:anywhere] hover:text-primary"
                          >
                            {settings.contactEmail}
                          </a>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyContact("email", settings.contactEmail)
                          }
                          aria-label="Salin alamat surel resmi"
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border/80 px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground transition-colors duration-150 ease-(--ease-out) hover:border-primary/40 hover:text-primary active:scale-[0.96]"
                        >
                          {copiedField === "email" ? (
                            <>
                              <Check className="size-3 text-primary" />
                              <span className="text-primary">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="size-3" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {hasPhone && (
                      <div className="grid grid-cols-[24px_minmax(0,1fr)_auto] items-start gap-4 py-4">
                        <Phone
                          aria-hidden="true"
                          className="mt-0.5 size-4 text-primary"
                        />
                        <div className="min-w-0">
                          <h3 className="text-[12.5px] font-semibold tracking-[0.02em] text-foreground">
                            Narahubung &amp; WhatsApp Sekretariat
                          </h3>
                          <a
                            href={settings.contactPhoneHref}
                            target={
                              settings.contactPhoneHref.startsWith("http")
                                ? "_blank"
                                : undefined
                            }
                            rel={
                              settings.contactPhoneHref.startsWith("http")
                                ? "noopener noreferrer"
                                : undefined
                            }
                            className="mt-1 block text-[14px] text-muted-foreground transition-colors [overflow-wrap:anywhere] hover:text-primary"
                          >
                            {settings.contactPhoneLabel}
                          </a>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyContact("phone", settings.contactPhoneLabel)
                          }
                          aria-label="Salin nomor WhatsApp sekretariat"
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border/80 px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground transition-colors duration-150 ease-(--ease-out) hover:border-primary/40 hover:text-primary active:scale-[0.96]"
                        >
                          {copiedField === "phone" ? (
                            <>
                              <Check className="size-3 text-primary" />
                              <span className="text-primary">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="size-3" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {hasHours && (
                      <div className="grid grid-cols-[24px_minmax(0,1fr)] items-start gap-4 py-4">
                        <Clock
                          aria-hidden="true"
                          className="mt-0.5 size-4 text-primary"
                        />
                        <div className="min-w-0">
                          <h3 className="text-[12.5px] font-semibold tracking-[0.02em] text-foreground">
                            Jam Layanan Sekretariat
                          </h3>
                          <p className="mt-1 text-[14px] leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                            {settings.contactHours}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Folded social media pills — hidden when no social links configured */}
                {hasSocialLinks && (
                  <div id="sosial" className="flex flex-col gap-3 pt-1">
                    <span className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground/80 uppercase">
                      Ikuti Gerak Peradah Mamuju
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {settings.socialLinks.map((item) => (
                        <a
                          key={item.id}
                          href={item.href}
                          target={item.external ? "_blank" : undefined}
                          rel={item.external ? "noopener noreferrer" : undefined}
                          onClick={() => playSoftTap()}
                          title={`${item.name} · ${item.handle}`}
                          className="group inline-flex items-center gap-2 rounded-full border border-border/85 bg-background px-3.5 py-2 text-[13px] font-medium text-foreground transition-[border-color,background-color,color] duration-150 ease-(--ease-out) hover:border-primary/40 hover:bg-secondary/80 hover:text-primary active:scale-[0.97]"
                        >
                          <SocialIcon id={item.id} />
                          <span>{item.name}</span>
                          <ArrowUpRight className="size-3.5 text-muted-foreground/70 transition-transform duration-150 ease-(--ease-out) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Clean, calm secretariat message form */}
              <div className="rounded-[24px] border border-border/85 bg-background p-6 sm:p-8">
                <div className="flex flex-col gap-1">
                  <span
                    aria-hidden="true"
                    className="font-balinese text-[15px] leading-none text-[#8d704a]/80 select-none"
                  >
                    ᬲᬧ · ᬲᭂᬓ᭄ᬭᭂᬢᬭᬶᬬᬢ᭄
                  </span>
                  <h3 className="font-serif text-[30px] leading-tight font-medium text-foreground">
                    Sapa Sekretariat Kami
                  </h3>
                </div>

                <form
                  onSubmit={handleContactSubmit}
                  noValidate
                  className="mt-6 flex flex-col gap-5"
                >
                  <FieldGroup className="gap-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="fNama">Nama Lengkap</FieldLabel>
                        <Input
                          ref={nameInputRef}
                          id="fNama"
                          value={nama}
                          onChange={(e) => setNama(e.target.value)}
                          placeholder="Contoh: I Putu Adi Pratama"
                          maxLength={120}
                          autoComplete="name"
                          enterKeyHint="next"
                          required
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="fKecamatan">
                          Kecamatan / Domisili
                        </FieldLabel>
                        <Select
                          value={kecamatan}
                          onValueChange={(value) => {
                            if (value) setKecamatan(value)
                          }}
                        >
                          <SelectTrigger id="fKecamatan" className="w-full">
                            <SelectValue placeholder="Pilih kecamatan" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {DISTRICTS.map((dist) => (
                                <SelectItem key={dist} value={dist}>
                                  {dist}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="fKontak">
                          Nomor WhatsApp / Surel
                        </FieldLabel>
                        <Input
                          id="fKontak"
                          value={kontak}
                          onChange={(e) => setKontak(e.target.value)}
                          placeholder="0812-xxxx-xxxx"
                          maxLength={120}
                          autoComplete="tel"
                          enterKeyHint="next"
                          required
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="fKeperluan">Keperluan</FieldLabel>
                        <Select
                          value={keperluan}
                          onValueChange={(value) => {
                            if (value) setKeperluan(value)
                          }}
                        >
                          <SelectTrigger id="fKeperluan" className="w-full">
                            <SelectValue placeholder="Pilih keperluan" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {PURPOSES.map((purpose) => (
                                <SelectItem key={purpose} value={purpose}>
                                  {purpose}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>

                    <Field>
                      <FieldLabel htmlFor="fPesan">Pesan Singkat</FieldLabel>
                      <Textarea
                        id="fPesan"
                        value={pesan}
                        onChange={(e) => setPesan(e.target.value)}
                        placeholder="Ceritakan singkat minat, agenda yang ingin diikuti, atau rencana kolaborasi Anda..."
                        rows={4}
                        maxLength={1000}
                        required
                      />
                    </Field>
                  </FieldGroup>

                  <div className="flex justify-end pt-1">
                    <Button
                      type="submit"
                      size="lg"
                      disabled={isSubmitting}
                      className="h-11 rounded-full px-6 text-[13px]"
                    >
                      {isSubmitting ? "Mengirim..." : "Kirim Pesan"}
                    </Button>
                  </div>

                  {formState.kind !== "idle" && (
                    <Alert
                      variant={
                        formState.kind === "error" ? "destructive" : "default"
                      }
                    >
                      <CheckCircle2 />
                      <AlertTitle>
                        {formState.kind === "error"
                          ? "Lengkapi Formulir"
                          : "Pesan Diterima"}
                      </AlertTitle>
                      <AlertDescription className="flex flex-col gap-2.5">
                        <span>{formState.message}</span>
                        {formState.kind === "success" &&
                          formState.whatsappUrl && (
                            <a
                              href={formState.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/35 bg-primary/8 px-3.5 py-1.5 text-[12.5px] font-medium text-primary transition-colors hover:bg-primary/14"
                            >
                              <span>Lanjutkan ke WhatsApp</span>
                              <ArrowUpRight className="size-3.5" />
                            </a>
                          )}
                      </AlertDescription>
                    </Alert>
                  )}
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
