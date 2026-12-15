import type { Metadata } from "next"

import { PengurusOrgChart } from "@/components/peradah/pengurus-org-chart"

export const metadata: Metadata = {
  title: "Struktur Pengurus — DPK Peradah Indonesia Kabupaten Mamuju",
  description:
    "Susunan dan personalia pengurus DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029 — Dewan Penasihat, Pengurus Harian, Koordinator, dan Anggota Bidang.",
}

export default function PengurusPage() {
  return <PengurusOrgChart />
}
