export type LocalUnitCategory = "komisariat" | "peradah-desa" | "stt"

export interface LocalUnitOfficer {
  role: string
  name: string
}

export interface LocalUnit {
  id: string
  category: LocalUnitCategory
  name: string
  kecamatan: string
  desa?: string
  period: string
  logo: string
  summary?: string
  secretariat?: string
  officers: LocalUnitOfficer[]
  sortOrder?: number
}

export const LOCAL_UNIT_CATEGORY_LABELS: Record<LocalUnitCategory, string> = {
  komisariat: "Komisariat Kecamatan",
  "peradah-desa": "Peradah Desa",
  stt: "STT",
}

export const LOCAL_UNIT_CATEGORY_SHORT: Record<LocalUnitCategory, string> = {
  komisariat: "DPKec",
  "peradah-desa": "Peradah Desa",
  stt: "STT",
}

export const LOCAL_UNIT_PLACEHOLDER_LOGOS: Record<LocalUnitCategory, string> = {
  komisariat: "/assets/logo-peradah.png",
  "peradah-desa": "/assets/logo-peradah.png",
  stt: "/assets/logo-peradah.png",
}

export const LEGACY_PLACEHOLDER_UNIT_IDS = [
  "unit-dpkec-mamuju",
  "unit-dpkec-kalukku",
  "unit-desa-tampalang",
  "unit-desa-papalang",
  "unit-stt-dharma-putra",
  "unit-stt-yowana-bhakti",
] as const

export const DEFAULT_LOCAL_UNITS: LocalUnit[] = [
  {
    id: "unit-peradah-toabo",
    category: "peradah-desa",
    name: "Peradah Toabo",
    kecamatan: "Papalang",
    desa: "Desa Toabo",
    period: "2026–2029",
    logo: "/assets/jejaring/peradah-toabo.png",
    officers: [{ role: "Ketua", name: "Made Sunariyasa" }],
  },
  {
    id: "unit-stt-parama-patalika",
    category: "stt",
    name: "STT Parama Patalika",
    kecamatan: "Papalang",
    desa: "Salukayu",
    period: "2026–2029",
    logo: "/assets/jejaring/stt-parama-patalika.png",
    officers: [{ role: "Ketua", name: "Made Rio" }],
  },
  {
    id: "unit-stt-taman-sari",
    category: "stt",
    name: "STT Taman Sari",
    kecamatan: "Mamuju",
    period: "2026–2029",
    logo: "/assets/jejaring/stt-taman-sari.png",
    officers: [{ role: "Ketua", name: "Putu Kardo" }],
  },
  {
    id: "unit-stt-sahitya-dharma",
    category: "stt",
    name: "STT Sahitya Dharma",
    kecamatan: "Mamuju",
    desa: "Br. Sari Buana",
    period: "2026–2029",
    logo: "/assets/jejaring/stt-sahitya-dharma.png",
    officers: [{ role: "Ketua", name: "I Kadek Sudarnaya" }],
  },
  {
    id: "unit-stt-dharma-laksana",
    category: "stt",
    name: "STT Dharma Laksana",
    kecamatan: "Mamuju",
    period: "2026–2029",
    logo: "/assets/jejaring/stt-dharma-laksana.png",
    officers: [{ role: "Ketua", name: "Putu Hendra Mahendra" }],
  },
  {
    id: "unit-stt-yowana-dharma",
    category: "stt",
    name: "STT Yowana Dharma",
    kecamatan: "Tommo",
    desa: "Desa Tommo",
    period: "2026–2029",
    logo: "/assets/jejaring/stt-yowana-dharma.png",
    officers: [{ role: "Ketua", name: "Indra Swara" }],
  },
  {
    id: "unit-stt-karsa-bhakti",
    category: "stt",
    name: "STT Karsa Bhakti",
    kecamatan: "Tommo",
    desa: "Desa Rante Mario",
    period: "2026–2029",
    logo: "/assets/jejaring/stt-karsa-bhakti.png",
    officers: [{ role: "Ketua", name: "I Putu Edi Wardiana" }],
  },
]
