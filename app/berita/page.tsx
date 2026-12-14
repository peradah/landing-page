import type { Metadata } from "next"

import { BeritaListPage } from "@/components/peradah/berita-list-page"

export const metadata: Metadata = {
  title: "Berita & Agenda — DPK Peradah Indonesia Kabupaten Mamuju",
  description:
    "Berita kegiatan, catatan lapangan kader, dan jadwal agenda DPK Peradah Indonesia Kabupaten Mamuju.",
}

export default function BeritaPage() {
  return <BeritaListPage />
}
