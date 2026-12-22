import type { Metadata } from "next"

import { DokumentasiGallery } from "@/components/peradah/dokumentasi-gallery"
import { getGalleryItems } from "@/lib/cms/queries"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Dokumentasi Kegiatan — DPK Peradah Indonesia Kabupaten Mamuju",
  description:
    "Galeri foto dokumentasi kegiatan keagamaan, kaderisasi, sosial, lingkungan, dan budaya DPK Peradah Indonesia Kabupaten Mamuju.",
  alternates: { canonical: "/dokumentasi" },
  openGraph: {
    url: "/dokumentasi",
    title: "Dokumentasi Kegiatan — DPK Peradah Indonesia Kabupaten Mamuju",
    description:
      "Galeri foto dokumentasi kegiatan keagamaan, kaderisasi, sosial, lingkungan, dan budaya DPK Peradah Indonesia Kabupaten Mamuju.",
  },
}

export default async function DokumentasiPage() {
  const gallery = await getGalleryItems()
  return <DokumentasiGallery gallery={gallery} />
}
