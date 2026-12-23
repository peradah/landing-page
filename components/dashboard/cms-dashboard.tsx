"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Building2,
  Calendar,
  Database,
  ExternalLink,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Network,
  Settings,
  ShieldCheck,
  StickyNote,
  UploadCloud,
} from "lucide-react"

import { AgendaManager } from "@/components/dashboard/agenda-manager"
import { CommentsManager } from "@/components/dashboard/comments-manager"
import { GalleryManager } from "@/components/dashboard/gallery-manager"
import { GuestbookManager } from "@/components/dashboard/guestbook-manager"
import { MediaLibrary } from "@/components/dashboard/media-library"
import { NewsManager } from "@/components/dashboard/news-manager"
import { PengurusManager } from "@/components/dashboard/pengurus-manager"
import { ProgramManager } from "@/components/dashboard/program-manager"
import { SiteSettingsManager } from "@/components/dashboard/site-settings-manager"
import { SubmissionsInbox } from "@/components/dashboard/submissions-inbox"
import { UnitsManager } from "@/components/dashboard/units-manager"
import { UsersManager } from "@/components/dashboard/users-manager"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ConfirmDialogProvider } from "@/components/ui/confirm-dialog"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { authClient } from "@/lib/auth-client"
import type {
  CmsMediaMeta,
  CmsRole,
  DashboardBootstrapPayload,
} from "@/lib/cms/types"
import { cn } from "@/lib/utils"

type SectionId =
  | "overview"
  | "news"
  | "agendas"
  | "gallery"
  | "programs"
  | "pengurus"
  | "units"
  | "media"
  | "settings"
  | "comments"
  | "guestbook"
  | "submissions"
  | "users"

interface CmsDashboardProps {
  initialData: DashboardBootstrapPayload
  currentUser: {
    id: string
    name: string
    email: string
    role: CmsRole
  }
}

export function CmsDashboard({ initialData, currentUser }: CmsDashboardProps) {
  const router = useRouter()
  const [section, setSection] = React.useState<SectionId>("overview")
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false)
  const [signingOut, setSigningOut] = React.useState(false)

  const [news, setNews] = React.useState(initialData.news)
  const [agendas, setAgendas] = React.useState(initialData.agendas)
  const [gallery, setGallery] = React.useState(initialData.gallery)
  const [programDivisions, setProgramDivisions] = React.useState(
    initialData.programDivisions
  )
  const [pengurus, setPengurus] = React.useState(initialData.pengurus)
  const [localUnits, setLocalUnits] = React.useState(initialData.localUnits)
  const [settings, setSettings] = React.useState(initialData.settings)
  const [media, setMedia] = React.useState(initialData.media)
  const [comments, setComments] = React.useState(initialData.comments)
  const [guestbook, setGuestbook] = React.useState(initialData.guestbook)
  const [submissions, setSubmissions] = React.useState(initialData.submissions)
  const [users, setUsers] = React.useState(initialData.users)

  const unreadSubmissions = submissions.filter((s) => s.status === "baru").length
  const totalPrograms = programDivisions.reduce(
    (sum, div) => sum + div.items.length,
    0
  )

  const handleMediaUploaded = (asset: CmsMediaMeta) => {
    setMedia((prev) => [asset, ...prev])
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await authClient.signOut()
      router.replace("/dashboard/login")
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }

  const navItems: {
    id: SectionId
    label: string
    icon: React.ComponentType<{ className?: string }>
    badge?: number
    adminOnly?: boolean
  }[] = [
    { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
    { id: "news", label: "Berita", icon: FileText, badge: news.length },
    { id: "agendas", label: "Agenda", icon: Calendar, badge: agendas.length },
    {
      id: "gallery",
      label: "Dokumentasi",
      icon: ImageIcon,
      badge: gallery.length,
    },
    {
      id: "programs",
      label: "Program Kerja",
      icon: FolderKanban,
      badge: totalPrograms,
    },
    {
      id: "pengurus",
      label: "Pengurus",
      icon: Network,
      badge: pengurus.length,
    },
    {
      id: "units",
      label: "Jejaring Basis",
      icon: Building2,
      badge: localUnits.length,
    },
    {
      id: "media",
      label: "Pustaka Media",
      icon: UploadCloud,
      badge: media.length,
    },
    { id: "settings", label: "Konten Situs", icon: Settings },
    {
      id: "comments",
      label: "Komentar",
      icon: MessageSquare,
      badge: comments.length > 0 ? comments.length : undefined,
    },
    {
      id: "guestbook",
      label: "Buku Tamu",
      icon: StickyNote,
      badge: guestbook.length > 0 ? guestbook.length : undefined,
    },
    {
      id: "submissions",
      label: "Pesan & Kader",
      icon: Inbox,
      badge: unreadSubmissions > 0 ? unreadSubmissions : undefined,
    },
    {
      id: "users",
      label: "Pengguna & Akses",
      icon: ShieldCheck,
      adminOnly: true,
    },
  ]

  const visibleNav = navItems.filter(
    (item) => !item.adminOnly || currentUser.role === "admin"
  )

  const sectionMeta: Record<SectionId, { title: string; subtitle: string }> = {
    overview: {
      title: "Ringkasan CMS",
      subtitle:
        "Kelola seluruh berita, agenda, galeri, program kerja, pengurus, dan konten situs Peradah Mamuju.",
    },
    news: {
      title: "Kelola Berita",
      subtitle:
        "Tulis berita baru, unggah gambar utama, simpan sebagai draf, atau tayangkan langsung ke /berita.",
    },
    agendas: {
      title: "Agenda Kegiatan",
      subtitle: "Atur jadwal kegiatan yang tampil di linimasa /berita dan beranda.",
    },
    gallery: {
      title: "Dokumentasi & Galeri",
      subtitle: "Unggah foto dokumentasi dan atur tampilan galeri /dokumentasi.",
    },
    programs: {
      title: "Program Kerja 2026–2029",
      subtitle: "Sunting profil 8 bidang beserta rincian program kerja GBHK.",
    },
    pengurus: {
      title: "Struktur Pengurus",
      subtitle:
        "Kelola personil Dewan Penasihat, Pengurus Harian, Koordinator, dan Anggota Bidang.",
    },
    units: {
      title: "Jejaring Kecamatan, Desa & STT",
      subtitle:
        "Kelola logo dan susunan pengurus Komisariat Kecamatan (DPKec), Peradah Desa, dan Seka Teruna Teruni.",
    },
    media: {
      title: "Pustaka Media",
      subtitle:
        "Semua gambar yang diunggah tersimpan langsung di database libSQL / Turso dan dapat dipakai ulang di mana saja.",
    },
    settings: {
      title: "Konten & Pengaturan Situs",
      subtitle:
        "Ubah teks Hero, profil organisasi, nilai BERAKSI, kontak sekretariat, dan tautan media sosial.",
    },
    comments: {
      title: "Moderasi Komentar Berita",
      subtitle:
        "Pantau dan hapus komentar atau balasan pembaca pada artikel berita.",
    },
    guestbook: {
      title: "Buku Tamu & Dinding Jejak",
      subtitle:
        "Moderasi sticky note dan coretan yang ditempel pengunjung di halaman Buku Tamu.",
    },
    submissions: {
      title: "Kotak Masuk Pesan & Kader",
      subtitle:
        "Pesan dari formulir Kontak dan pendaftaran dari dialog Gabung Kader.",
    },
    users: {
      title: "Pengguna & Otorisasi",
      subtitle:
        "Kelola akun Admin dan Editor menggunakan autentikasi Better Auth.",
    },
  }

  const renderSidebarNav = (onSelect?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-4 py-4">
        <img
          src="/assets/logo-peradah.png"
          alt="Logo Peradah"
          className="size-9 shrink-0 rounded-full object-contain"
        />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-foreground">
            Peradah CMS
          </div>
          <div className="truncate text-[11px] font-medium text-primary">
            DPK Mamuju
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Menu CMS">
        <ul className="flex flex-col gap-1">
          {visibleNav.map((item) => {
            const Icon = item.icon
            const active = section === item.id
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSection(item.id)
                    onSelect?.()
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground/80 hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="size-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums",
                        active
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : "bg-secondary text-muted-foreground"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t border-border p-3">
        <div className="mb-2.5 rounded-xl bg-secondary/70 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-foreground">
              {currentUser.name}
            </span>
            <Badge variant="outline" className="text-[10px] uppercase">
              {currentUser.role}
            </Badge>
          </div>
          <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {currentUser.email}
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full justify-start"
          disabled={signingOut}
          onClick={handleSignOut}
        >
          <LogOut className="size-3.5" />
          {signingOut ? "Keluar..." : "Keluar"}
        </Button>
      </div>
    </div>
  )

  return (
    <ConfirmDialogProvider>
      <div className="flex min-h-dvh bg-secondary/45 text-foreground">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-background lg:block">
        <div className="sticky top-0 h-dvh">{renderSidebarNav()}</div>
      </aside>

      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigasi CMS</SheetTitle>
          </SheetHeader>
          {renderSidebarNav(() => setMobileNavOpen(false))}
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur md:px-7">
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Buka menu navigasi"
            >
              <Menu className="size-4" />
            </Button>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Database className="size-3.5 text-primary" />
              <span>
                {initialData.databaseMode === "turso"
                  ? "Turso Cloud (libSQL)"
                  : "libSQL Lokal"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              render={<Link href="/" target="_blank" />}
              variant="outline"
              size="sm"
            >
              Lihat Situs
              <ExternalLink className="size-3.5" />
            </Button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1160px] flex-1 flex-col gap-6 p-5 md:p-8">
          <div className="flex flex-col gap-1">
            <h1 className="font-serif text-3xl font-medium tracking-tight md:text-4xl">
              {sectionMeta[section].title}
            </h1>
            <p className="text-sm text-muted-foreground">
              {sectionMeta[section].subtitle}
            </p>
          </div>

          {section === "overview" && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {[
                  {
                    label: "Berita",
                    value: news.length,
                    sub: `${news.filter((n) => n.published).length} tayang`,
                    target: "news" as SectionId,
                  },
                  {
                    label: "Agenda",
                    value: agendas.length,
                    sub: "Jadwal aktif",
                    target: "agendas" as SectionId,
                  },
                  {
                    label: "Dokumentasi",
                    value: gallery.length,
                    sub: "Foto galeri",
                    target: "gallery" as SectionId,
                  },
                  {
                    label: "Program Kerja",
                    value: totalPrograms,
                    sub: `${programDivisions.length} bidang`,
                    target: "programs" as SectionId,
                  },
                  {
                    label: "Pengurus",
                    value: pengurus.length,
                    sub: "Personil bagan",
                    target: "pengurus" as SectionId,
                  },
                  {
                    label: "Jejaring Basis",
                    value: localUnits.length,
                    sub: "DPKec, Desa & STT",
                    target: "units" as SectionId,
                  },
                  {
                    label: "Pustaka Media",
                    value: media.length,
                    sub: "Gambar di Turso",
                    target: "media" as SectionId,
                  },
                  {
                    label: "Pesan Masuk",
                    value: submissions.length,
                    sub: `${unreadSubmissions} belum dibaca`,
                    target: "submissions" as SectionId,
                  },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setSection(stat.target)}
                    className="flex flex-col items-start gap-1 rounded-2xl border border-border bg-background p-5 text-left transition-colors hover:border-foreground/25"
                  >
                    <span className="text-xs font-medium text-muted-foreground">
                      {stat.label}
                    </span>
                    <span className="font-serif text-3xl font-medium tabular-nums text-foreground">
                      {stat.value}
                    </span>
                    <span className="text-xs text-primary">{stat.sub}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-5">
                  <h2 className="font-serif text-xl font-medium">Aksi Cepat</h2>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => setSection("news")}>
                      Tulis Berita
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSection("media")}
                    >
                      Unggah Gambar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSection("gallery")}
                    >
                      Tambah Dokumentasi
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSection("settings")}
                    >
                      Edit Konten Situs
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 rounded-2xl border border-border bg-background p-5">
                  <h2 className="font-serif text-xl font-medium">
                    Koneksi Database Turso
                  </h2>
                  <p className="text-xs leading-5 text-muted-foreground">
                    {initialData.databaseMode === "turso"
                      ? "Terhubung ke database remote Turso Cloud melalui libSQL. Semua perubahan langsung tersinkronisasi."
                      : "Berjalan dengan database libSQL lokal (file:./data/peradah.db). Untuk beralih ke Turso Cloud, isi TURSO_DATABASE_URL dan TURSO_AUTH_TOKEN di .env.local."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {section === "news" && (
            <NewsManager
              items={news}
              media={media}
              onItemsChange={setNews}
              onMediaUploaded={handleMediaUploaded}
            />
          )}

          {section === "agendas" && (
            <AgendaManager items={agendas} onItemsChange={setAgendas} />
          )}

          {section === "gallery" && (
            <GalleryManager
              items={gallery}
              media={media}
              onItemsChange={setGallery}
              onMediaUploaded={handleMediaUploaded}
            />
          )}

          {section === "programs" && (
            <ProgramManager
              divisions={programDivisions}
              media={media}
              onDivisionsChange={setProgramDivisions}
              onMediaUploaded={handleMediaUploaded}
            />
          )}

          {section === "pengurus" && (
            <PengurusManager items={pengurus} onItemsChange={setPengurus} />
          )}

          {section === "units" && (
            <UnitsManager
              items={localUnits}
              media={media}
              onItemsChange={setLocalUnits}
              onMediaUploaded={handleMediaUploaded}
            />
          )}

          {section === "media" && (
            <MediaLibrary items={media} onItemsChange={setMedia} />
          )}

          {section === "settings" && (
            <SiteSettingsManager
              settings={settings}
              media={media}
              onSettingsChange={setSettings}
              onMediaUploaded={handleMediaUploaded}
            />
          )}

          {section === "comments" && (
            <CommentsManager items={comments} onItemsChange={setComments} />
          )}

          {section === "guestbook" && (
            <GuestbookManager items={guestbook} onItemsChange={setGuestbook} />
          )}

          {section === "submissions" && (
            <SubmissionsInbox
              items={submissions}
              onItemsChange={setSubmissions}
            />
          )}

          {section === "users" && currentUser.role === "admin" && (
            <UsersManager
              currentUserId={currentUser.id}
              items={users}
              onItemsChange={setUsers}
            />
          )}
        </main>
      </div>
    </div>
    </ConfirmDialogProvider>
  )
}
