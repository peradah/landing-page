import type { Metadata } from "next"

import { ProfilPage } from "@/components/peradah/profil-page"

export const metadata: Metadata = {
  title: "Profil Organisasi — DPK Peradah Indonesia Kabupaten Mamuju",
  description:
    "Profil lengkap DPK Peradah Indonesia Kabupaten Mamuju — visi, misi, Panca Nayakarana, Panca Bina, nilai BERAKSI, dan wilayah pengabdian 11 kecamatan.",
}

export default function ProfilRoutePage() {
  return <ProfilPage />
}
