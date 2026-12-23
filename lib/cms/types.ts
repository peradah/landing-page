import {
  type GuestbookNoteColor,
  type GuestbookStampId,
  type GuestbookStickerStyle,
  type GuestbookStroke,
  type GuestbookVinylShape,
} from "@/lib/guestbook"
import { type LocalUnit } from "@/lib/jejaring-data"
import {
  BERAKSI_ITEMS,
  METRICS,
  SOCIAL_LINKS,
  type AgendaItem,
  type BeraksiItem,
  type GalleryItem,
  type NewsItem,
  type SocialItem,
} from "@/lib/peradah-data"
import { type OrgPerson } from "@/lib/pengurus-tree-data"
import { GBHK_META, type ProgramDivision } from "@/lib/program-data"

export type CmsRole = "admin" | "editor" | "user"

export interface SiteMetric {
  id: string
  num: string
  label: string
}

export interface SiteContentSettings {
  heroTitlePrefix: string
  heroTitleHighlight: string
  heroMotto: string
  profilHeadlinePrefix: string
  profilHeadlineHighlight: string
  profilHeadlineSuffix: string
  profilSummary: string
  profilParagraph1: string
  profilParagraph2: string
  profilImage: string
  contactAddressTitle: string
  contactAddress: string
  contactEmail: string
  contactPhoneLabel: string
  contactPhoneHref: string
  contactHours: string
  agendaPeriodLabel: string
  gbhkPeriod: string
  gbhkDecree: string
  gbhkEstablishedAt: string
  gbhkVision: string
  footerTagline: string
  beraksi: BeraksiItem[]
  metrics: SiteMetric[]
  socialLinks: SocialItem[]
}

export const DEFAULT_SITE_SETTINGS: SiteContentSettings = {
  heroTitlePrefix: "Peradah Mamuju",
  heroTitleHighlight: "BERAKSI.",
  heroMotto:
    "Panca Nayakarana sebagai Jiwa Pergerakan, Panca Bina sebagai Arah Perjuangan",
  profilHeadlinePrefix: "Berakar pada",
  profilHeadlineHighlight: "Dharma,",
  profilHeadlineSuffix: "bertumbuh bersama Mamuju.",
  profilSummary:
    "merupakan wadah resmi berhimpunnya pemuda-pemudi Hindu di Sulawesi Barat — ruang kaderisasi, pelayanan umat, dan kolaborasi nyata untuk harmoni daerah.",
  profilParagraph1:
    "merupakan wadah resmi berhimpunnya pemuda-pemudi Hindu di Kabupaten Mamuju, Sulawesi Barat. Kami hadir sebagai ruang kaderisasi, kepemimpinan, pelayanan umat, sekaligus penggerak karya nyata bagi kemajuan daerah.",
  profilParagraph2:
    "Peradah Mamuju mempertemukan kearifan tradisi Hindu dengan energi kolaborasi generasi masa kini — memastikan pemuda Hindu turut merawat harmoni, budaya, lingkungan, dan kemandirian ekonomi masyarakat.",
  profilImage: "/assets/pura-dawn.jpg",
  contactAddressTitle: "Sekretariat DPK Peradah Mamuju",
  contactAddress:
    "Jl. Jenderal Sudirman, Kelurahan Binanga, Kecamatan Mamuju, Kabupaten Mamuju, Sulawesi Barat 91511",
  contactEmail: "setperadahmamuju@gmail.com",
  contactPhoneLabel: "085-696-809-798 (WhatsApp Peradah Mamuju)",
  contactPhoneHref: "https://wa.me/6285696809798",
  contactHours:
    "Senin – Sabtu · 09.00 – 17.00 WITA (Terbuka untuk diskusi & konsultasi kegiatan)",
  agendaPeriodLabel: "Desember 2026 – Februari 2027",
  gbhkPeriod: GBHK_META.period,
  gbhkDecree: GBHK_META.decree,
  gbhkEstablishedAt: GBHK_META.establishedAt,
  gbhkVision: GBHK_META.vision,
  footerTagline: "BERAKSI · Sulawesi Barat",
  beraksi: BERAKSI_ITEMS,
  metrics: [...METRICS],
  socialLinks: SOCIAL_LINKS,
}

export interface CmsNewsRecord extends NewsItem {
  published: boolean
  sortOrder: number
  updatedAt?: string
}

export interface CmsAgendaRecord extends AgendaItem {
  sortOrder: number
}

export interface CmsGalleryRecord extends GalleryItem {
  sortOrder: number
}

export interface CmsLocalUnitRecord extends LocalUnit {
  sortOrder: number
}

export interface CmsMediaMeta {
  id: string
  filename: string
  mimeType: string
  size: number
  alt: string
  url: string
  uploadedBy: string | null
  createdAt: string
}

export interface CmsSubmissionRecord {
  id: string
  type: "kontak" | "gabung"
  nama: string
  kecamatan: string
  kontak: string
  topik: string
  pesan: string
  status: "baru" | "dibaca" | "selesai"
  createdAt: string
}

export interface NewsCommentRecord {
  id: string
  newsSlug: string
  parentId?: string | null
  authorName: string
  authorOrigin?: string
  content: string
  createdAt: string
  articleTitle?: string
}

export interface GuestbookNoteRecord {
  id: string
  authorName: string
  message: string
  strokes: GuestbookStroke[]
  color: GuestbookNoteColor
  style?: GuestbookStickerStyle
  shape?: GuestbookVinylShape
  stamp?: GuestbookStampId | null
  rotation: number
  posX: number
  posY: number
  likes: number
  createdAt: string
}

export interface CmsUserRecord {
  id: string
  name: string
  email: string
  role: CmsRole
  createdAt: string
}

export interface DashboardBootstrapPayload {
  databaseMode: "turso" | "local"
  news: CmsNewsRecord[]
  agendas: CmsAgendaRecord[]
  gallery: CmsGalleryRecord[]
  programDivisions: ProgramDivision[]
  pengurus: OrgPerson[]
  localUnits: CmsLocalUnitRecord[]
  settings: SiteContentSettings
  media: CmsMediaMeta[]
  submissions: CmsSubmissionRecord[]
  comments: NewsCommentRecord[]
  guestbook: GuestbookNoteRecord[]
  users: CmsUserRecord[]
}

export const BUILTIN_ASSETS = [
  { label: "Pura Dawn", url: "/assets/pura-dawn.jpg" },
  { label: "Dharma Tula", url: "/assets/dharma-tula.jpg" },
  { label: "Kaderisasi", url: "/assets/kaderisasi.jpg" },
  { label: "Sosial & Lingkungan", url: "/assets/sosial-lingkungan.jpg" },
  { label: "Seni & Budaya", url: "/assets/seni-budaya.jpg" },
  { label: "Hero Horizon", url: "/assets/hero-horizon.jpg" },
  { label: "Footer Horizon", url: "/assets/footer-horizon.jpg" },
  { label: "Logo Peradah", url: "/assets/logo-peradah.png" },
  { label: "Peradah Toabo", url: "/assets/jejaring/peradah-toabo.png" },
  { label: "STT Parama Patalika", url: "/assets/jejaring/stt-parama-patalika.png" },
  { label: "STT Taman Sari", url: "/assets/jejaring/stt-taman-sari.png" },
  { label: "STT Sahitya Dharma", url: "/assets/jejaring/stt-sahitya-dharma.png" },
  { label: "STT Dharma Laksana", url: "/assets/jejaring/stt-dharma-laksana.png" },
  { label: "STT Yowana Dharma", url: "/assets/jejaring/stt-yowana-dharma.png" },
  { label: "STT Karsa Bhakti", url: "/assets/jejaring/stt-karsa-bhakti.png" },
] as const
