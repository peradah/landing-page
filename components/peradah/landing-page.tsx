"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react"

import { BeraksiRope } from "@/components/peradah/beraksi-rope"
import { SiteFooter } from "@/components/peradah/site-footer"
import { SiteNavbar } from "@/components/peradah/site-navbar"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import {
  AGENDAS,
  BERAKSI_ITEMS,
  DISTRICTS,
  GALLERY,
  METRICS,
  NEWS,
  PURPOSES,
  SOCIAL_LINKS,
} from "@/lib/peradah-data"
import { PROGRAM_DIVISIONS } from "@/lib/program-data"
import { cn } from "@/lib/utils"

interface ModalPayload {
  image?: string
  eyebrow: string
  title: string
  paragraphs: string[]
}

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

export function PeradahLandingPage() {
  const [modalData, setModalData] = React.useState<ModalPayload | null>(null)

  const [nama, setNama] = React.useState("")
  const [kecamatan, setKecamatan] = React.useState<string>(DISTRICTS[0])
  const [kontak, setKontak] = React.useState("")
  const [keperluan, setKeperluan] = React.useState<string>(PURPOSES[0])
  const [pesan, setPesan] = React.useState("")
  const [formState, setFormState] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })

  const nameInputRef = React.useRef<HTMLInputElement>(null)
  const heroRef = React.useRef<HTMLElement>(null)
  const heroBgRef = React.useRef<HTMLImageElement>(null)

  React.useEffect(() => {
    const hero = heroRef.current
    const bg = heroBgRef.current
    if (!hero || !bg) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)")
    if (reducedMotion.matches || !finePointer.matches) return

    const MAX_X = 24
    const MAX_Y = 14
    const SCALE = 1.07

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let rafId: number | null = null
    let lastTime = 0

    bg.style.transform = `translate3d(0px, 0px, 0px) scale(${SCALE})`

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
        bg.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0px) scale(${SCALE})`
        rafId = null
        lastTime = 0
        return
      }

      bg.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0px) scale(${SCALE})`
      rafId = window.requestAnimationFrame(tick)
    }

    const start = () => {
      if (rafId === null) {
        lastTime = 0
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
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

    const onPointerLeave = () => {
      targetX = 0
      targetY = 0
      start()
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    document.documentElement.addEventListener("mouseleave", onPointerLeave)

    return () => {
      window.removeEventListener("pointermove", onPointerMove)
      document.documentElement.removeEventListener("mouseleave", onPointerLeave)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      bg.style.transform = ""
    }
  }, [])

  const handleAgendaRsvp = (agendaTitle: string) => {
    setKeperluan("Pendaftaran Agenda Kegiatan")
    setPesan(
      `Om Swastyastu, saya ingin mendaftar untuk agenda: ${agendaTitle}.`
    )
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    document
      .getElementById("kontak")
      ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })
    window.setTimeout(() => nameInputRef.current?.focus(), reduced ? 0 : 450)
  }

  const handleContactSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!nama.trim() || !kontak.trim() || !pesan.trim()) {
      setFormState({
        kind: "error",
        message:
          "Mohon lengkapi nama lengkap, nomor WhatsApp/surel, dan pesan singkat Anda terlebih dahulu.",
      })
      return
    }
    setFormState({
      kind: "success",
      message: `Om Swastyastu ${nama.trim()}, pesan Anda untuk "${keperluan}" (${kecamatan}) telah kami terima. Tim Sekretariat Peradah Mamuju siap menyambut Anda.`,
    })
    setNama("")
    setKontak("")
    setPesan("")
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteNavbar />

      <main id="beranda">
        <section
          ref={heroRef}
          className="relative flex min-h-[clamp(660px,90svh,900px)] flex-col justify-start overflow-hidden bg-background pt-36 pb-28 md:pt-44"
        >
          <div className="hero-horizon-mask pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
            <img
              ref={heroBgRef}
              src="/assets/hero-horizon.jpg"
              alt=""
              className="relative z-0 size-full object-cover object-bottom will-change-transform"
            />
          </div>

          <div className="relative z-20 mx-auto flex max-w-[740px] flex-col items-center px-6 pt-4 text-center">
            <h1 className="font-sans text-[clamp(34px,5.4vw,56px)] leading-[1.12] font-normal tracking-[-0.025em] text-foreground">
              Peradah Mamuju
              <br />
              Bergerak &amp;{" "}
              <em className="font-serif text-[clamp(42px,6.5vw,68px)] font-medium text-primary italic">
                BERAKSI.
              </em>
            </h1>

            <p className="mt-5 max-w-[560px] font-serif text-[clamp(20px,2.3vw,25px)] leading-[1.38] text-foreground italic">
              &ldquo;Panca Nayakarana sebagai Jiwa Pergerakan, Panca Bina sebagai Arah Perjuangan&rdquo;
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                render={<Link href="/profil" />}
                size="lg"
                className="h-11 rounded-full px-6 text-[13px]"
              >
                Kenali Peradah Mamuju
              </Button>
              <Button
                render={<a href="#program" />}
                variant="outline"
                size="lg"
                className="h-11 rounded-full bg-background/95 pr-5 pl-1.5 text-[13px]"
              >
                <span className="grid size-8 place-items-center rounded-full bg-foreground text-background">
                  <ArrowRight className="size-3.5" />
                </span>
                Lihat Program Kerja
              </Button>
            </div>
          </div>
        </section>

        <BeraksiRope items={BERAKSI_ITEMS} />

        <section id="profil" className="pt-20 md:pt-28">
          <div className="mx-auto flex max-w-[1140px] flex-col gap-12 px-5 md:px-7">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="flex flex-col gap-4">
                <h2 className="font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em] text-foreground">
                  Berakar pada <em className="text-primary italic">Dharma,</em> bertumbuh bersama Mamuju.
                </h2>
                <p className="text-[15px] leading-6 text-muted-foreground">
                  <strong className="font-semibold text-foreground">
                    DPK Peradah Indonesia Kabupaten Mamuju
                  </strong>{" "}
                  merupakan wadah resmi berhimpunnya pemuda-pemudi Hindu di Sulawesi Barat — ruang kaderisasi, pelayanan umat, dan kolaborasi nyata untuk harmoni daerah.
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <Button
                    render={<Link href="/profil" />}
                    size="lg"
                    className="h-10 rounded-full px-5 text-[13px]"
                  >
                    Lihat Profil Lengkap
                    <ArrowRight className="size-3.5" />
                  </Button>
                  <Button
                    render={<Link href="/pengurus" />}
                    variant="outline"
                    size="lg"
                    className="h-10 rounded-full px-5 text-[13px]"
                  >
                    Struktur Pengurus
                    <ArrowUpRight className="size-3.5" />
                  </Button>
                </div>
              </div>

              <div className="overflow-hidden rounded-[20px] border border-border bg-secondary">
                <img
                  src="/assets/pura-dawn.jpg"
                  alt="Ilustrasi Pura di perbukitan Mamuju menghadap fajar pesisir Sulawesi Barat"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col gap-8">
              <Separator />
              <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                {METRICS.map((m) => (
                  <div key={m.id} className="flex flex-col gap-2">
                    <span className="text-[clamp(32px,3.6vw,42px)] leading-none font-medium tracking-[-0.03em] tabular-nums text-foreground">
                      {m.num}
                    </span>
                    <span className="text-[13px] leading-[19px] text-muted-foreground">
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>
              <Separator />
            </div>
          </div>
        </section>

        <section id="program" className="pt-20 md:pt-28">
          <div className="mx-auto flex max-w-[1140px] flex-col gap-10 px-5 md:px-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em]">
                Program Kerja <em className="text-primary italic">2026–2029</em>
              </h2>
              <Button
                render={<Link href="/program" />}
                variant="outline"
                className="h-10 rounded-full px-4 text-[13px]"
              >
                Semua Program
                <ArrowUpRight className="size-3.5" />
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PROGRAM_DIVISIONS.map((division) => (
                <Card
                  key={division.id}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-background p-5 shadow-none ring-0 transition-[transform,border-color] duration-200 ease-(--ease-out) hover:-translate-y-0.5 hover:border-foreground/25 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {division.num}
                      </span>
                      <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
                        {division.items.length} Program
                      </span>
                    </div>

                    <CardHeader className="p-0">
                      <CardTitle className="font-sans text-[16px] leading-snug font-semibold tracking-tight text-foreground">
                        {division.shortName}
                      </CardTitle>
                      <CardDescription className="line-clamp-3 text-[13px] leading-5">
                        {division.policy}
                      </CardDescription>
                    </CardHeader>

                    <ul className="flex flex-col gap-1.5 pt-1 text-xs text-foreground/80">
                      {division.items.slice(0, 2).map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start gap-2 leading-snug"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-1.5 size-1 shrink-0 rounded-full bg-primary"
                          />
                          <span className="line-clamp-1">{item.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <CardFooter className="mt-5 flex flex-col gap-3 p-0">
                    <Separator />
                    <Button
                      variant="ghost"
                      className="h-8 w-full justify-between px-0 text-[12.5px] font-semibold text-foreground hover:bg-transparent hover:text-primary"
                      onClick={() =>
                        setModalData({
                          eyebrow: `Bidang ${division.num} · ${division.wakilKetuaName} & ${division.koordinatorName}`,
                          title: division.name,
                          paragraphs: [
                            division.policy,
                            ...division.items.map(
                              (item) =>
                                `${item.no}. ${item.title} (${item.timeline}) — ${item.objective} Target: ${item.target}`
                            ),
                          ],
                        })
                      }
                    >
                      Lihat {division.items.length} program
                      <ArrowRight data-icon="inline-end" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="berita" className="pt-20 md:pt-28">
          <div className="mx-auto flex max-w-[1140px] flex-col gap-10 px-5 md:px-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em]">
                Kabar Terbaru &amp; <em className="text-primary italic">Jadwal Aksi</em>
              </h2>
              <Button
                render={<Link href="/berita" />}
                variant="outline"
                className="h-10 rounded-full px-4 text-[13px]"
              >
                Semua Berita
                <ArrowUpRight className="size-3.5" />
              </Button>
            </div>

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="flex flex-col gap-4">
                {NEWS.slice(0, 3).map((item) => (
                  <Link
                    key={item.id}
                    href={`/berita/${item.slug}`}
                    className="group block rounded-2xl border border-border bg-background p-4 transition-colors hover:border-foreground/25"
                  >
                    <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-[180px_minmax(0,1fr)]">
                      <div className="h-36 overflow-hidden rounded-xl bg-secondary">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="size-full object-cover transition-transform duration-250 ease-(--ease-out) group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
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
                        <h3 className="line-clamp-2 text-[17px] leading-[23px] font-semibold tracking-tight text-foreground transition-colors [overflow-wrap:anywhere] group-hover:text-primary">
                          {item.title}
                        </h3>
                        <p className="line-clamp-2 text-[13.5px] leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                          {item.excerpt}
                        </p>
                        <span className="inline-flex items-center gap-1 pt-1 text-[13px] font-semibold text-foreground transition-colors group-hover:text-primary">
                          Baca selengkapnya
                          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <Card className="rounded-[20px] border border-border bg-secondary py-6 shadow-none ring-0">
                <CardHeader className="pb-2">
                  <CardTitle className="font-serif text-[28px] font-medium">
                    Agenda Mendatang
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  {AGENDAS.map((agenda) => (
                    <div
                      key={agenda.id}
                      className="grid grid-cols-[56px_minmax(0,1fr)] items-start gap-3.5 rounded-2xl border border-border bg-background p-3.5"
                    >
                      <div className="rounded-xl border border-[#ecd1d3] bg-gradient-to-br from-[#fdf2f2] to-[#f5d8da] px-1 py-2 text-center tabular-nums">
                        <span className="block text-[19px] leading-tight font-semibold text-foreground">
                          {agenda.day}
                        </span>
                        <span className="mt-0.5 block text-[10px] font-semibold tracking-[0.06em] text-primary uppercase">
                          {agenda.month}
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-col gap-1.5">
                        <h4 className="text-[14.5px] leading-5 font-semibold text-foreground [overflow-wrap:anywhere]">
                          {agenda.title}
                        </h4>
                        <p className="text-[12.5px] text-muted-foreground [overflow-wrap:anywhere]">
                          {agenda.location}
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <Badge
                            variant="secondary"
                            className="h-auto shrink-0 whitespace-nowrap rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground"
                          >
                            {agenda.status}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="xs"
                            className="h-auto px-0 text-xs font-semibold text-foreground hover:bg-transparent hover:text-primary"
                            onClick={() => handleAgendaRsvp(agenda.title)}
                          >
                            Daftar
                            <ArrowRight data-icon="inline-end" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section id="dokumentasi" className="pt-20 md:pt-28">
          <div className="mx-auto flex max-w-[1140px] flex-col gap-10 px-5 md:px-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em]">
                Jejak Langkah &amp; <em className="text-primary italic">Kebersamaan</em>
              </h2>

              <Button
                render={<Link href="/dokumentasi" />}
                variant="outline"
                className="h-10 rounded-full px-4 text-[13px]"
              >
                Buka Galeri
                <ArrowUpRight className="size-3.5" />
              </Button>
            </div>

            <div className="grid grid-cols-12 gap-4">
              {GALLERY.slice(0, 5).map((item) => {
                const isWide = item.wide
                return (
                  <Link
                    key={item.id}
                    href={`/dokumentasi?foto=${item.id}`}
                    className={cn(
                      "group relative col-span-12 overflow-hidden rounded-2xl border border-border bg-secondary text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      isWide
                        ? "aspect-[16/10] md:col-span-6"
                        : "aspect-[4/3] md:col-span-4"
                    )}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="size-full object-cover transition-transform duration-250 ease-(--ease-out) group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-b from-transparent via-foreground/10 to-foreground/75 p-4 text-background">
                      <h3 className="text-base leading-snug font-semibold">
                        {item.title}
                      </h3>
                      <span className="mt-0.5 block text-xs text-background/85">
                        {item.meta}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>

        <section id="kontak" className="pt-20 md:pt-28">
          <div className="mx-auto max-w-[1140px] px-5 md:px-7">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[0.95fr_1.05fr]">
              <div className="flex flex-col gap-6">
                <h2 className="font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em]">
                  Terhubung &amp; <em className="text-primary italic">Berkolaborasi</em>
                </h2>

                <div className="flex flex-col gap-3.5">
                  <div className="grid grid-cols-[40px_minmax(0,1fr)] items-start gap-3.5 rounded-2xl border border-border bg-secondary p-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-background text-primary">
                      <MapPin className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[13px] font-semibold text-foreground">
                        Sekretariat DPK Peradah Mamuju
                      </h3>
                      <p className="mt-1 text-[13.5px] leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                        Jl. Jenderal Sudirman, Kelurahan Binanga, Kecamatan Mamuju, Kabupaten Mamuju, Sulawesi Barat 91511
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-[40px_minmax(0,1fr)] items-start gap-3.5 rounded-2xl border border-border bg-secondary p-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-background text-primary">
                      <Mail className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[13px] font-semibold text-foreground">
                        Surel Resmi
                      </h3>
                      <a
                        href="mailto:sekretariat@peradahmamuju.or.id"
                        className="mt-1 block text-[13.5px] text-muted-foreground transition-colors [overflow-wrap:anywhere] hover:text-primary"
                      >
                        sekretariat@peradahmamuju.or.id
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-[40px_minmax(0,1fr)] items-start gap-3.5 rounded-2xl border border-border bg-secondary p-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-background text-primary">
                      <Phone className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[13px] font-semibold text-foreground">
                        Narahubung &amp; WhatsApp Sekretariat
                      </h3>
                      <a
                        href="tel:+6281242001984"
                        className="mt-1 block text-[13.5px] text-muted-foreground transition-colors [overflow-wrap:anywhere] hover:text-primary"
                      >
                        +62 812-4200-1984 (Humas Peradah Mamuju)
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-[40px_minmax(0,1fr)] items-start gap-3.5 rounded-2xl border border-border bg-secondary p-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-background text-primary">
                      <Clock className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[13px] font-semibold text-foreground">
                        Jam Layanan Sekretariat
                      </h3>
                      <p className="mt-1 text-[13.5px] leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                        Senin – Sabtu · 09.00 – 17.00 WITA (Terbuka untuk diskusi &amp; konsultasi kegiatan)
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <Card className="overflow-hidden rounded-[20px] border border-border bg-background pt-0 shadow-none ring-0">
                <div className="tridatu-banner h-2 w-full" aria-hidden="true" />

                <CardHeader className="px-6 pt-6 pb-0">
                  <CardTitle className="font-serif text-[30px] leading-tight font-medium">
                    Sapa Sekretariat Kami
                  </CardTitle>
                </CardHeader>

                <CardContent className="px-6 pt-4 pb-6">
                  <form onSubmit={handleContactSubmit} noValidate className="flex flex-col gap-5">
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
                          <FieldLabel htmlFor="fKecamatan">Kecamatan / Domisili</FieldLabel>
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
                          <FieldLabel htmlFor="fKontak">Nomor WhatsApp / Surel</FieldLabel>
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
                      <Button type="submit" size="lg" className="h-11 rounded-full px-6 text-[13px]">
                        Kirim Pesan
                      </Button>
                    </div>

                    {formState.kind !== "idle" && (
                      <Alert variant={formState.kind === "error" ? "destructive" : "default"}>
                        <CheckCircle2 />
                        <AlertTitle>
                          {formState.kind === "error"
                            ? "Lengkapi Formulir"
                            : "Pesan Diterima"}
                        </AlertTitle>
                        <AlertDescription>{formState.message}</AlertDescription>
                      </Alert>
                    )}
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section id="sosial" className="pt-20 md:pt-28">
          <div className="mx-auto flex max-w-[1140px] flex-col gap-10 px-5 md:px-7">
            <h2 className="text-center font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em]">
              Ikuti Gerak <em className="text-primary italic">Peradah Mamuju</em>
            </h2>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="group flex flex-col justify-between gap-5 rounded-2xl border border-border bg-background p-5 transition-[transform,border-color,background-color] duration-200 ease-(--ease-out) hover:-translate-y-0.5 hover:border-foreground/25 hover:bg-secondary motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-xl border border-border bg-secondary text-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                      <SocialIcon id={item.id} />
                    </span>
                    <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-[15px] font-semibold text-foreground">
                      {item.name}
                    </span>
                    <span className="text-[13px] font-medium text-primary [overflow-wrap:anywhere]">
                      {item.handle}
                    </span>
                    <p className="mt-1 text-xs leading-[18px] text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      <Dialog
        open={modalData !== null}
        onOpenChange={(open) => {
          if (!open) setModalData(null)
        }}
      >
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
          {modalData && (
            <>
              {modalData.image && (
                <img
                  src={modalData.image}
                  alt={modalData.title}
                  className="aspect-[16/10] max-h-80 w-full rounded-2xl bg-secondary object-cover"
                />
              )}
              <DialogHeader>
                <span className="text-xs font-semibold tracking-[0.06em] text-primary uppercase">
                  {modalData.eyebrow}
                </span>
                <DialogTitle className="font-serif text-3xl leading-tight font-medium">
                  {modalData.title}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Detail informasi {modalData.title}
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-3 text-[15px] leading-6 text-muted-foreground">
                {modalData.paragraphs.map((paragraph, idx) => (
                  <p key={`${modalData.title}-${idx}`}>{paragraph}</p>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
