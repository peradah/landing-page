import type { Metadata } from "next"

import { ProgramPage } from "@/components/peradah/program-page"

export const metadata: Metadata = {
  title: "Program Kerja 2026–2029 — DPK Peradah Indonesia Kabupaten Mamuju",
  description:
    "Program Kerja Induk / Garis Besar Haluan Kerja (GBHK) DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029 hasil Lokasabha II.",
}

export default function ProgramRoutePage() {
  return <ProgramPage />
}
