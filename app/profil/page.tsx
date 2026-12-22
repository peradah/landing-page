import type { Metadata } from "next"

import { ProfilPage } from "@/components/peradah/profil-page"
import { getSiteSettings } from "@/lib/cms/queries"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Profil Organisasi — DPK Peradah Indonesia Kabupaten Mamuju",
  description:
    "Profil lengkap DPK Peradah Indonesia Kabupaten Mamuju — visi, misi, Panca Nayakarana, Panca Bina, nilai BERAKSI, dan wilayah pengabdian 11 kecamatan.",
  alternates: { canonical: "/profil" },
  openGraph: {
    url: "/profil",
    title: "Profil Organisasi — DPK Peradah Indonesia Kabupaten Mamuju",
    description:
      "Profil lengkap DPK Peradah Indonesia Kabupaten Mamuju — visi, misi, Panca Nayakarana, Panca Bina, nilai BERAKSI, dan wilayah pengabdian 11 kecamatan.",
  },
}

export default async function ProfilRoutePage() {
  const settings = await getSiteSettings()
  return <ProfilPage settings={settings} />
}
