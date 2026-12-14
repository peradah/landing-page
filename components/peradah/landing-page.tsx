"use client"

import * as React from "react"
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  Mail,
  MapPin,
  Menu,
  Phone,
} from "lucide-react"

import { BeraksiRope } from "@/components/peradah/beraksi-rope"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  AGENDAS,
  BERAKSI_ITEMS,
  DISTRICTS,
  GALLERY,
  MEMBERS,
  METRICS,
  NAV_LINKS,
  NEWS,
  PHILOSOPHY,
  PROGRAMS,
  PURPOSES,
  SOCIAL_LINKS,
  type GalleryFilterKey,
  type OrgGroupKey,
  type PhilosophyKey,
  type ProgramFilterKey,
} from "@/lib/peradah-data"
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
  const [scrolled, setScrolled] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [philTab, setPhilTab] = React.useState<PhilosophyKey>("nayakarana")
  const [orgTab, setOrgTab] = React.useState<OrgGroupKey>("harian")
  const [progFilter, setProgFilter] = React.useState<ProgramFilterKey>("all")
  const [galleryFilter, setGalleryFilter] = React.useState<GalleryFilterKey>("all")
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
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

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

  const filteredPrograms = React.useMemo(
    () =>
      progFilter === "all"
        ? PROGRAMS
        : PROGRAMS.filter((p) => p.filterKey === progFilter),
    [progFilter]
  )

  const filteredGallery = React.useMemo(
    () =>
      galleryFilter === "all"
        ? GALLERY
        : GALLERY.filter((g) => g.category === galleryFilter),
    [galleryFilter]
  )

  const handleAgendaRsvp = (agendaTitle: string) => {
    setKeperluan("Pendaftaran Agenda Kegiatan")
    setPesan(
      `Om Swastyastu, saya ingin mendaftar untuk agenda: ${agendaTitle}.`
    )
    document.getElementById("kontak")?.scrollIntoView({ behavior: "smooth" })
    window.setTimeout(() => nameInputRef.current?.focus(), 450)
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
    <div className="min-h-screen bg-background text-foreground">
      <header className="pointer-events-none fixed inset-x-0 top-5 z-40 flex justify-center px-4">
        <nav
          aria-label="Navigasi utama"
          className={cn(
            "pointer-events-auto flex w-full max-w-[920px] items-center justify-between gap-4 rounded-full border border-border/80 bg-background/92 py-1.5 pr-1.5 pl-4 backdrop-blur-md transition-shadow duration-200",
            scrolled
              ? "shadow-[0_16px_38px_rgba(18,5,5,0.09)]"
              : "shadow-[0_12px_32px_rgba(18,5,5,0.06)]"
          )}
        >
          <a href="#beranda" className="inline-flex items-center gap-2.5 whitespace-nowrap">
            <img
              src="/assets/logo-peradah.png"
              alt="Logo Peradah Indonesia"
              className="size-9 rounded-full object-contain"
            />
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight text-foreground">
                Peradah Mamuju
              </span>
              <span className="text-[10px] font-semibold tracking-[0.08em] text-primary uppercase">
                BERAKSI
              </span>
            </span>
          </a>

          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full px-3 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              render={<a href="#kontak" />}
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
              <SheetContent side="right" className="flex flex-col gap-6 p-6">
                <SheetHeader className="p-0">
                  <SheetTitle className="flex items-center gap-2.5 font-sans text-base font-semibold">
                    <img
                      src="/assets/logo-peradah.png"
                      alt="Logo Peradah Indonesia"
                      className="size-8 rounded-full object-contain"
                    />
                    Peradah Mamuju
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-1">
                  {NAV_LINKS.map((link, index) => (
                    <SheetClose
                      key={link.href}
                      render={
                        <a
                          href={link.href}
                          className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                        />
                      }
                    >
                      {index + 1}. {link.label}
                    </SheetClose>
                  ))}
                  <SheetClose
                    render={
                      <a
                        href="#sosial"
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
                      render={<a href="#kontak" />}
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
                render={<a href="#profil" />}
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
          <div className="mx-auto flex max-w-[1140px] flex-col gap-14 px-5 md:px-7">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="flex flex-col gap-4">
                <span className="text-xs font-semibold tracking-[0.08em] text-primary uppercase">
                  01 · Profil Organisasi
                </span>
                <h2 className="font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em] text-foreground">
                  Berakar pada <em className="text-primary italic">Dharma,</em> bertumbuh bersama Mamuju.
                </h2>
                <p className="text-[15px] leading-6 text-muted-foreground">
                  <strong className="font-semibold text-foreground">
                    Dewan Pimpinan Kabupaten (DPK) Peradah Indonesia Kabupaten Mamuju
                  </strong>{" "}
                  merupakan wadah resmi berhimpunnya pemuda-pemudi Hindu di Kabupaten Mamuju, Sulawesi Barat. Kami hadir sebagai ruang kaderisasi, kepemimpinan, pelayanan umat, sekaligus penggerak karya nyata bagi kemajuan daerah.
                </p>
                <p className="text-[15px] leading-6 text-muted-foreground">
                  Dengan mengusung semangat{" "}
                  <strong className="font-semibold text-foreground">BERAKSI</strong>, Peradah Mamuju mempertemukan kearifan tradisi Hindu dengan energi kolaborasi generasi masa kini — memastikan pemuda Hindu turut merawat harmoni, budaya, lingkungan, dan kemandirian ekonomi masyarakat.
                </p>

                <Separator className="my-2" />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <span className="grid size-9 place-items-center rounded-xl border border-border bg-secondary text-primary">
                      <Compass className="size-4" />
                    </span>
                    <h3 className="text-[15px] font-semibold">Visi Pergerakan</h3>
                    <p className="text-[13.5px] leading-[21px] text-muted-foreground">
                      Mewujudkan pemuda Hindu Mamuju yang berkarakter dharma, berdaya saing, dan berperan aktif dalam keharmonisan daerah.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="grid size-9 place-items-center rounded-xl border border-border bg-secondary text-primary">
                      <Layers className="size-4" />
                    </span>
                    <h3 className="text-[15px] font-semibold">Misi Utama</h3>
                    <p className="text-[13.5px] leading-[21px] text-muted-foreground">
                      Menguatkan pembinaan kader, literasi spiritual, sinergi lintas elemen, serta inovasi sosial dan kewirausahaan pemuda.
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-[20px] border border-border bg-secondary">
                <img
                  src="/assets/pura-dawn.jpg"
                  alt="Ilustrasi Pura di perbukitan Mamuju menghadap fajar pesisir Sulawesi Barat"
                  className="aspect-[4/3] w-full object-cover"
                />
                <Badge
                  variant="secondary"
                  className="absolute top-4 left-4 h-auto rounded-full bg-background/92 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur-sm"
                >
                  Kabupaten Mamuju · Sulawesi Barat
                </Badge>
                <div className="absolute inset-x-4 bottom-4 rounded-xl bg-foreground/65 px-4 py-3 text-[12.5px] leading-[18px] text-background backdrop-blur-md">
                  Menjaga kesucian sraddha dan bhakti sambil melangkah terbuka membangun harmoni di tanah Manakarra.
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-9">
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

            <Card className="rounded-[20px] border border-border bg-secondary py-7 shadow-none ring-0">
              <CardContent className="flex flex-col gap-6">
                <Tabs
                  value={philTab}
                  onValueChange={(value) => {
                    if (value === "nayakarana" || value === "pancabina") {
                      setPhilTab(value)
                    }
                  }}
                  className="flex flex-col gap-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-semibold tracking-[0.08em] text-primary uppercase">
                        Landasan Pergerakan
                      </span>
                      <h3 className="font-serif text-[30px] leading-tight font-medium text-foreground">
                        {PHILOSOPHY[philTab].heading}
                      </h3>
                    </div>
                    <TabsList className="h-10 rounded-full border border-border bg-background p-1">
                      <TabsTrigger value="nayakarana" className="rounded-full px-4 text-[13px]">
                        Panca Nayakarana
                      </TabsTrigger>
                      <TabsTrigger value="pancabina" className="rounded-full px-4 text-[13px]">
                        Panca Bina
                      </TabsTrigger>
                    </TabsList>
                  </div>

                  {(["nayakarana", "pancabina"] as const).map((key) => (
                    <TabsContent key={key} value={key}>
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
                        {PHILOSOPHY[key].items.map((item) => (
                          <div
                            key={item.num}
                            className="flex flex-col gap-2 rounded-2xl border border-border bg-background p-4"
                          >
                            <span className="text-[11px] font-semibold tracking-[0.06em] text-primary tabular-nums">
                              {item.num}
                            </span>
                            <div className="text-[15px] font-semibold tracking-tight text-foreground">
                              {item.name}
                            </div>
                            <p className="text-[13px] leading-5 text-muted-foreground">
                              {item.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </section>

        <section id="pengurus" className="pt-20 md:pt-28">
          <div className="mx-auto flex max-w-[1140px] flex-col gap-10 px-5 md:px-7">
            <Tabs
              value={orgTab}
              onValueChange={(value) => {
                if (value === "harian" || value === "bidang" || value === "pembina") {
                  setOrgTab(value)
                }
              }}
              className="flex flex-col gap-10"
            >
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div className="flex flex-col gap-2.5">
                  <span className="text-xs font-semibold tracking-[0.08em] text-primary uppercase">
                    02 · Struktur Kepengurusan
                  </span>
                  <h2 className="font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em]">
                    Pengurus DPK <em className="text-primary italic">Peradah Mamuju</em>
                  </h2>
                  <p className="max-w-[540px] text-[15px] leading-6 text-muted-foreground">
                    Sinergi pengurus harian, bidang strategis, dan dewan pembina Masa Bakti 2024–2027 dalam mengawal program kerja pemuda Hindu di Mamuju.
                  </p>
                </div>

                <TabsList className="h-10 rounded-full border border-border bg-secondary p-1">
                  <TabsTrigger value="harian" className="rounded-full px-4 text-[13px]">
                    Pengurus Harian
                  </TabsTrigger>
                  <TabsTrigger value="bidang" className="rounded-full px-4 text-[13px]">
                    Bidang-Bidang
                  </TabsTrigger>
                  <TabsTrigger value="pembina" className="rounded-full px-4 text-[13px]">
                    Dewan Pembina
                  </TabsTrigger>
                </TabsList>
              </div>

              {(["harian", "bidang", "pembina"] as const).map((groupKey) => (
                <TabsContent key={groupKey} value={groupKey}>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {MEMBERS[groupKey].map((member) => (
                      <Card
                        key={member.id}
                        className="rounded-2xl border border-border bg-background p-3.5 shadow-none ring-0 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25"
                      >
                        <div
                          className={cn(
                            "flex h-32 items-end justify-between rounded-xl p-4",
                            member.tint
                          )}
                        >
                          <Avatar className="size-14 border border-foreground/10 bg-background/95">
                            <AvatarFallback className="bg-background/95 font-serif text-xl font-semibold text-foreground">
                              {member.initials}
                            </AvatarFallback>
                          </Avatar>
                          <Badge
                            variant="secondary"
                            className="h-auto rounded-full bg-background/92 px-3 py-1 text-[11px] font-semibold text-foreground"
                          >
                            {member.tag}
                          </Badge>
                        </div>
                        <CardHeader className="px-1.5 pt-1 pb-0">
                          <CardTitle className="font-sans text-[17px] font-semibold tracking-tight">
                            {member.name}
                          </CardTitle>
                          <CardDescription className="text-[13px] font-medium text-primary">
                            {member.role}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="px-1.5 pt-0 pb-1">
                          <p className="text-[13px] leading-5 text-muted-foreground">
                            {member.focus}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </section>

        <section id="program" className="pt-20 md:pt-28">
          <div className="mx-auto flex max-w-[1140px] flex-col gap-10 px-5 md:px-7">
            <Tabs
              value={progFilter}
              onValueChange={(value) => {
                if (
                  value === "all" ||
                  value === "Bina Dharma" ||
                  value === "Bina Warga" ||
                  value === "Bina Kriya" ||
                  value === "Bina Karya"
                ) {
                  setProgFilter(value)
                }
              }}
              className="flex flex-col gap-10"
            >
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div className="flex flex-col gap-2.5">
                  <span className="text-xs font-semibold tracking-[0.08em] text-primary uppercase">
                    03 · Program Kerja
                  </span>
                  <h2 className="font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em]">
                    Arah Karya Berbasis <em className="text-primary italic">Panca Bina</em>
                  </h2>
                  <p className="max-w-[540px] text-[15px] leading-6 text-muted-foreground">
                    Rangkaian program prioritas yang dirancang terukur, membumi, dan terbuka bagi keterlibatan seluruh pemuda Hindu Kabupaten Mamuju.
                  </p>
                </div>

                <TabsList className="flex h-auto flex-wrap rounded-full border border-border bg-secondary p-1">
                  <TabsTrigger value="all" className="rounded-full px-3.5 py-1.5 text-[13px]">
                    Semua
                  </TabsTrigger>
                  <TabsTrigger value="Bina Dharma" className="rounded-full px-3.5 py-1.5 text-[13px]">
                    Bina Dharma
                  </TabsTrigger>
                  <TabsTrigger value="Bina Warga" className="rounded-full px-3.5 py-1.5 text-[13px]">
                    Bina Warga
                  </TabsTrigger>
                  <TabsTrigger value="Bina Kriya" className="rounded-full px-3.5 py-1.5 text-[13px]">
                    Bina Kriya
                  </TabsTrigger>
                  <TabsTrigger value="Bina Karya" className="rounded-full px-3.5 py-1.5 text-[13px]">
                    Karya &amp; Sandhiwani
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPrograms.map((program) => (
                  <Card
                    key={program.id}
                    className="group flex flex-col justify-between rounded-2xl border border-border bg-background p-3 shadow-none ring-0 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25"
                  >
                    <div className="flex flex-col gap-3.5">
                      <div className="relative h-46 overflow-hidden rounded-xl bg-secondary">
                        <img
                          src={program.image}
                          alt={program.title}
                          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <Badge
                          variant="secondary"
                          className="absolute top-2.5 right-2.5 h-auto rounded-full bg-background/92 px-2.5 py-1 text-[11px] font-semibold text-foreground"
                        >
                          {program.pillar}
                        </Badge>
                        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-foreground/65 px-2.5 py-1 text-[11px] font-medium text-background backdrop-blur-sm">
                          {program.schedule}
                        </span>
                      </div>

                      <CardHeader className="px-1.5 py-0">
                        <CardTitle className="font-sans text-[17px] leading-6 font-semibold tracking-tight">
                          {program.title}
                        </CardTitle>
                        <CardDescription className="text-[13.5px] leading-[21px]">
                          {program.summary}
                        </CardDescription>
                      </CardHeader>
                    </div>

                    <CardFooter className="mt-4 flex flex-col gap-3 px-1.5 pt-0 pb-1">
                      <Separator />
                      <Button
                        variant="ghost"
                        className="h-8 w-full justify-between px-0 text-[13px] font-semibold text-foreground hover:bg-transparent hover:text-primary"
                        onClick={() =>
                          setModalData({
                            image: program.image,
                            eyebrow: `${program.pillar} · ${program.schedule}`,
                            title: program.title,
                            paragraphs: program.detail,
                          })
                        }
                      >
                        Lihat detail program
                        <ArrowRight data-icon="inline-end" />
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </Tabs>
          </div>
        </section>

        <section id="berita" className="pt-20 md:pt-28">
          <div className="mx-auto flex max-w-[1140px] flex-col gap-10 px-5 md:px-7">
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold tracking-[0.08em] text-primary uppercase">
                04 · Berita &amp; Agenda Kegiatan
              </span>
              <h2 className="font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em]">
                Kabar Terbaru &amp; <em className="text-primary italic">Jadwal Aksi</em>
              </h2>
              <p className="max-w-[540px] text-[15px] leading-6 text-muted-foreground">
                Ikuti perkembangan kegiatan, catatan lapangan kader, serta agenda mendatang DPK Peradah Indonesia Kabupaten Mamuju.
              </p>
            </div>

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="flex flex-col gap-4">
                {NEWS.map((item) => (
                  <Card
                    key={item.id}
                    className="rounded-2xl border border-border bg-background p-4 shadow-none ring-0 transition-colors hover:border-foreground/25"
                  >
                    <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-[180px_1fr]">
                      <div className="h-36 overflow-hidden rounded-xl bg-secondary">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="size-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-semibold text-primary">
                            {item.category}
                          </span>
                          <span>·</span>
                          <span>{item.date}</span>
                          <span>·</span>
                          <span>{item.readTime}</span>
                        </div>
                        <h3 className="text-[17px] leading-[23px] font-semibold tracking-tight text-foreground">
                          {item.title}
                        </h3>
                        <p className="text-[13.5px] leading-5 text-muted-foreground">
                          {item.excerpt}
                        </p>
                        <div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-auto px-0 py-1 text-[13px] font-semibold text-foreground hover:bg-transparent hover:text-primary"
                            onClick={() =>
                              setModalData({
                                image: item.image,
                                eyebrow: `${item.category} · ${item.date}`,
                                title: item.title,
                                paragraphs: item.body,
                              })
                            }
                          >
                            Baca selengkapnya
                            <ArrowRight data-icon="inline-end" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              <Card className="rounded-[20px] border border-border bg-secondary py-6 shadow-none ring-0">
                <CardHeader className="flex flex-row items-baseline justify-between pb-2">
                  <CardTitle className="font-serif text-[28px] font-medium">
                    Agenda Mendatang
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Mamuju · WITA
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  {AGENDAS.map((agenda) => (
                    <div
                      key={agenda.id}
                      className="grid grid-cols-[56px_1fr] items-start gap-3.5 rounded-2xl border border-border bg-background p-3.5"
                    >
                      <div className="rounded-xl border border-[#ecd1d3] bg-gradient-to-br from-[#fdf2f2] to-[#f5d8da] px-1 py-2 text-center tabular-nums">
                        <span className="block text-[19px] leading-tight font-semibold text-foreground">
                          {agenda.day}
                        </span>
                        <span className="mt-0.5 block text-[10px] font-semibold tracking-[0.06em] text-primary uppercase">
                          {agenda.month}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <h4 className="text-[14.5px] leading-5 font-semibold text-foreground">
                          {agenda.title}
                        </h4>
                        <p className="text-[12.5px] text-muted-foreground">
                          {agenda.location}
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <Badge
                            variant="secondary"
                            className="h-auto rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground"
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
            <Tabs
              value={galleryFilter}
              onValueChange={(value) => {
                if (
                  value === "all" ||
                  value === "Dharma" ||
                  value === "Kaderisasi" ||
                  value === "Sosial" ||
                  value === "Budaya"
                ) {
                  setGalleryFilter(value)
                }
              }}
              className="flex flex-col gap-10"
            >
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div className="flex flex-col gap-2.5">
                  <span className="text-xs font-semibold tracking-[0.08em] text-primary uppercase">
                    05 · Dokumentasi
                  </span>
                  <h2 className="font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em]">
                    Jejak Langkah &amp; <em className="text-primary italic">Kebersamaan</em>
                  </h2>
                  <p className="max-w-[540px] text-[15px] leading-6 text-muted-foreground">
                    Arsip visual kegiatan keagamaan, kaderisasi, pelestarian lingkungan, dan kolaborasi budaya pemuda Hindu di Kabupaten Mamuju.
                  </p>
                </div>

                <TabsList className="flex h-auto flex-wrap rounded-full border border-border bg-secondary p-1">
                  <TabsTrigger value="all" className="rounded-full px-3.5 py-1.5 text-[13px]">
                    Semua
                  </TabsTrigger>
                  <TabsTrigger value="Dharma" className="rounded-full px-3.5 py-1.5 text-[13px]">
                    Dharma
                  </TabsTrigger>
                  <TabsTrigger value="Kaderisasi" className="rounded-full px-3.5 py-1.5 text-[13px]">
                    Kaderisasi
                  </TabsTrigger>
                  <TabsTrigger value="Sosial" className="rounded-full px-3.5 py-1.5 text-[13px]">
                    Sosial &amp; Alam
                  </TabsTrigger>
                  <TabsTrigger value="Budaya" className="rounded-full px-3.5 py-1.5 text-[13px]">
                    Budaya
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="grid grid-cols-12 gap-4">
                {filteredGallery.map((item) => {
                  const isWide = item.wide && galleryFilter === "all"
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setModalData({
                          image: item.image,
                          eyebrow: `Dokumentasi · ${item.meta}`,
                          title: item.title,
                          paragraphs: [item.desc],
                        })
                      }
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
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-b from-foreground/5 via-foreground/10 to-foreground/75 p-4 text-background">
                        <Badge
                          variant="secondary"
                          className="h-auto w-fit rounded-full bg-background/92 px-2.5 py-0.5 text-[11px] font-semibold text-foreground"
                        >
                          {item.category}
                        </Badge>
                        <div>
                          <h3 className="text-base leading-snug font-semibold">
                            {item.title}
                          </h3>
                          <span className="mt-0.5 block text-xs text-background/85">
                            {item.meta}
                          </span>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </Tabs>
          </div>
        </section>

        <section id="kontak" className="pt-20 md:pt-28">
          <div className="mx-auto max-w-[1140px] px-5 md:px-7">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[0.95fr_1.05fr]">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2.5">
                  <span className="text-xs font-semibold tracking-[0.08em] text-primary uppercase">
                    06 · Informasi Kontak
                  </span>
                  <h2 className="font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em]">
                    Terhubung &amp; <em className="text-primary italic">Berkolaborasi</em>
                  </h2>
                  <p className="text-[15px] leading-6 text-muted-foreground">
                    Pintu Sekretariat DPK Peradah Mamuju selalu terbuka bagi pemuda Hindu yang ingin bergabung, mengajukan kemitraan, maupun bersilaturahmi.
                  </p>
                </div>

                <div className="flex flex-col gap-3.5">
                  <div className="grid grid-cols-[40px_1fr] items-start gap-3.5 rounded-2xl border border-border bg-secondary p-4">
                    <span className="grid size-10 place-items-center rounded-xl border border-border bg-background text-primary">
                      <MapPin className="size-4" />
                    </span>
                    <div>
                      <h3 className="text-[13px] font-semibold text-foreground">
                        Sekretariat DPK Peradah Mamuju
                      </h3>
                      <p className="mt-1 text-[13.5px] leading-5 text-muted-foreground">
                        Jl. Jenderal Sudirman, Kelurahan Binanga, Kecamatan Mamuju, Kabupaten Mamuju, Sulawesi Barat 91511
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-[40px_1fr] items-start gap-3.5 rounded-2xl border border-border bg-secondary p-4">
                    <span className="grid size-10 place-items-center rounded-xl border border-border bg-background text-primary">
                      <Mail className="size-4" />
                    </span>
                    <div>
                      <h3 className="text-[13px] font-semibold text-foreground">
                        Surel Resmi
                      </h3>
                      <a
                        href="mailto:sekretariat@peradahmamuju.or.id"
                        className="mt-1 block text-[13.5px] text-muted-foreground transition-colors hover:text-primary"
                      >
                        sekretariat@peradahmamuju.or.id
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-[40px_1fr] items-start gap-3.5 rounded-2xl border border-border bg-secondary p-4">
                    <span className="grid size-10 place-items-center rounded-xl border border-border bg-background text-primary">
                      <Phone className="size-4" />
                    </span>
                    <div>
                      <h3 className="text-[13px] font-semibold text-foreground">
                        Narahubung &amp; WhatsApp Sekretariat
                      </h3>
                      <a
                        href="tel:+6281242001984"
                        className="mt-1 block text-[13.5px] text-muted-foreground transition-colors hover:text-primary"
                      >
                        +62 812-4200-1984 (Humas Peradah Mamuju)
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-[40px_1fr] items-start gap-3.5 rounded-2xl border border-border bg-secondary p-4">
                    <span className="grid size-10 place-items-center rounded-xl border border-border bg-background text-primary">
                      <Clock className="size-4" />
                    </span>
                    <div>
                      <h3 className="text-[13px] font-semibold text-foreground">
                        Jam Layanan Sekretariat
                      </h3>
                      <p className="mt-1 text-[13.5px] leading-5 text-muted-foreground">
                        Senin – Sabtu · 09.00 – 17.00 WITA (Terbuka untuk diskusi &amp; konsultasi kegiatan)
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <Card className="overflow-hidden rounded-[20px] border border-border bg-background pt-0 shadow-none ring-0">
                <div className="tridatu-banner flex flex-wrap items-center justify-between gap-2 px-6 py-5">
                  <Badge
                    variant="secondary"
                    className="h-auto rounded-full bg-background/94 px-3 py-1 text-[11.5px] font-semibold text-foreground"
                  >
                    Pendaftaran &amp; Pesan
                  </Badge>
                  <Badge
                    variant="secondary"
                    className="h-auto rounded-full bg-background/94 px-3 py-1 text-[11.5px] font-semibold text-foreground"
                  >
                    Peradah Mamuju BERAKSI
                  </Badge>
                </div>

                <CardHeader className="px-6 pt-6 pb-0">
                  <CardTitle className="font-serif text-[30px] leading-tight font-medium">
                    Sapa Sekretariat Kami
                  </CardTitle>
                  <CardDescription className="text-[13.5px]">
                    Daftar sebagai kader baru, konfirmasi kehadiran agenda, atau ajukan ruang kolaborasi bersama kami.
                  </CardDescription>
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
                          required
                        />
                      </Field>
                    </FieldGroup>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="text-xs text-muted-foreground">
                        Direspon sekretariat maksimal 1×24 jam
                      </span>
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
            <div className="mx-auto flex max-w-[620px] flex-col items-center gap-2.5 text-center">
              <span className="text-xs font-semibold tracking-[0.08em] text-primary uppercase">
                07 · Media Sosial
              </span>
              <h2 className="font-serif text-[clamp(36px,4.2vw,52px)] leading-[1.08] font-normal tracking-[-0.025em]">
                Ikuti Gerak <em className="text-primary italic">Peradah Mamuju</em>
              </h2>
              <p className="text-[15px] leading-6 text-muted-foreground">
                Dapatkan pembaruan langsung mengenai kegiatan umat, refleksi dharma harian, dan kolaborasi pemuda di kanal resmi kami.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="group flex flex-col justify-between gap-5 rounded-2xl border border-border bg-background p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:bg-secondary"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-xl border border-border bg-secondary text-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                      <SocialIcon id={item.id} />
                    </span>
                    <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[15px] font-semibold text-foreground">
                      {item.name}
                    </span>
                    <span className="text-[13px] font-medium text-primary">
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

      <footer className="mt-24 border-t border-border bg-secondary py-14">
        <div className="mx-auto flex max-w-[1140px] flex-col gap-8 px-5 md:px-7">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div className="flex flex-col gap-3">
              <a href="#beranda" className="inline-flex items-center gap-3">
                <img
                  src="/assets/logo-peradah.png"
                  alt="Logo Peradah Indonesia"
                  className="size-11 rounded-full object-contain"
                />
                <span className="flex flex-col leading-tight">
                  <span className="text-sm font-semibold text-foreground">
                    DPK Peradah Indonesia Kabupaten Mamuju
                  </span>
                  <span className="text-[10px] font-semibold tracking-[0.08em] text-primary uppercase">
                    BERAKSI · Sulawesi Barat
                  </span>
                </span>
              </a>
              <p className="text-[13.5px] text-muted-foreground">
                BERkarakter · Aktif · Kolaboratif · Solutif · Inspiratif.
              </p>
              <p className="font-serif text-lg text-primary italic">
                &ldquo;Panca Nayakarana sebagai Jiwa Pergerakan, Panca Bina sebagai Arah Perjuangan&rdquo;
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-semibold tracking-[0.08em] text-foreground uppercase">
                Navigasi
              </h4>
              <ul className="flex flex-col gap-2 text-[13.5px] text-muted-foreground">
                <li>
                  <a href="#profil" className="hover:text-foreground">
                    Profil Organisasi
                  </a>
                </li>
                <li>
                  <a href="#pengurus" className="hover:text-foreground">
                    Struktur Kepengurusan
                  </a>
                </li>
                <li>
                  <a href="#program" className="hover:text-foreground">
                    Program Kerja
                  </a>
                </li>
                <li>
                  <a href="#berita" className="hover:text-foreground">
                    Berita &amp; Agenda
                  </a>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-semibold tracking-[0.08em] text-foreground uppercase">
                Terhubung
              </h4>
              <ul className="flex flex-col gap-2 text-[13.5px] text-muted-foreground">
                <li>
                  <a href="#dokumentasi" className="hover:text-foreground">
                    Dokumentasi Kegiatan
                  </a>
                </li>
                <li>
                  <a href="#kontak" className="hover:text-foreground">
                    Informasi Kontak
                  </a>
                </li>
                <li>
                  <a href="#sosial" className="hover:text-foreground">
                    Media Sosial Resmi
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>
              &copy; {new Date().getFullYear()} DPK Peradah Indonesia Kabupaten Mamuju. Om Swastyastu.
            </span>
            <span>Disusun dengan semangat dharma dan pengabdian untuk Mamuju.</span>
          </div>
        </div>
      </footer>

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
                  className="max-h-80 w-full rounded-2xl object-cover"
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
