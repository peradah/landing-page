import type { Metadata } from "next"

import { BeritaListPage } from "@/components/peradah/berita-list-page"
import { getAgendas, getAllNews, getSiteSettings } from "@/lib/cms/queries"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Berita & Agenda — DPK Peradah Indonesia Kabupaten Mamuju",
  description:
    "Berita kegiatan, catatan lapangan kader, dan jadwal agenda DPK Peradah Indonesia Kabupaten Mamuju.",
  alternates: { canonical: "/berita" },
  openGraph: {
    url: "/berita",
    title: "Berita & Agenda — DPK Peradah Indonesia Kabupaten Mamuju",
    description:
      "Berita kegiatan, catatan lapangan kader, dan jadwal agenda DPK Peradah Indonesia Kabupaten Mamuju.",
  },
}

export default async function BeritaPage() {
  const [news, agendas, settings] = await Promise.all([
    getAllNews(),
    getAgendas(),
    getSiteSettings(),
  ])

  return (
    <BeritaListPage
      news={news}
      agendas={agendas}
      agendaPeriodLabel={settings.agendaPeriodLabel}
    />
  )
}
