import type { Metadata } from "next"

import { ProgramPage } from "@/components/peradah/program-page"
import { getProgramDivisions, getSiteSettings } from "@/lib/cms/queries"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Program Kerja 2026–2029 — DPK Peradah Indonesia Kabupaten Mamuju",
  description:
    "Program Kerja Induk / Garis Besar Haluan Kerja (GBHK) DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029 hasil Lokasabha II.",
  alternates: { canonical: "/program" },
  openGraph: {
    url: "/program",
    title: "Program Kerja 2026–2029 — DPK Peradah Indonesia Kabupaten Mamuju",
    description:
      "Program Kerja Induk / Garis Besar Haluan Kerja (GBHK) DPK Peradah Indonesia Kabupaten Mamuju Periode 2026–2029 hasil Lokasabha II.",
  },
}

export default async function ProgramRoutePage() {
  const [divisions, settings] = await Promise.all([
    getProgramDivisions(),
    getSiteSettings(),
  ])
  return (
    <ProgramPage
      divisions={divisions}
      gbhkPeriod={settings.gbhkPeriod}
      gbhkVision={settings.gbhkVision}
    />
  )
}
