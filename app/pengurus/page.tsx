import type { Metadata } from "next"

import { PengurusOrgChart } from "@/components/peradah/pengurus-org-chart"
import { getOrgPeople } from "@/lib/cms/queries"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Struktur Pengurus — DPK Peradah Indonesia Kabupaten Mamuju",
  description:
    "Susunan dan personalia pengurus DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029 — Dewan Penasihat, Pengurus Harian, Koordinator, dan Anggota Bidang.",
  alternates: { canonical: "/pengurus" },
  openGraph: {
    url: "/pengurus",
    title: "Struktur Pengurus — DPK Peradah Indonesia Kabupaten Mamuju",
    description:
      "Susunan dan personalia pengurus DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029 — Dewan Penasihat, Pengurus Harian, Koordinator, dan Anggota Bidang.",
  },
}

export default async function PengurusPage() {
  const people = await getOrgPeople()
  return <PengurusOrgChart people={people} />
}
