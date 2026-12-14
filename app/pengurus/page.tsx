import type { Metadata } from "next"

import { PengurusOrgChart } from "@/components/peradah/pengurus-org-chart"

export const metadata: Metadata = {
  title: "Struktur Pengurus — DPK Peradah Indonesia Kabupaten Mamuju",
  description:
    "Bagan struktur kepengurusan interaktif DPK Peradah Indonesia Kabupaten Mamuju Masa Bakti 2024–2027 — dari Dewan Pembina, Pengurus Harian, Ketua Bidang, hingga Staf Pelaksana.",
}

export default function PengurusPage() {
  return <PengurusOrgChart />
}
