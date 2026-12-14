import * as React from "react"
import type { Metadata } from "next"

import { DokumentasiGallery } from "@/components/peradah/dokumentasi-gallery"

export const metadata: Metadata = {
  title: "Dokumentasi Kegiatan — DPK Peradah Indonesia Kabupaten Mamuju",
  description:
    "Galeri foto dokumentasi kegiatan keagamaan, kaderisasi, sosial, lingkungan, dan budaya DPK Peradah Indonesia Kabupaten Mamuju.",
}

export default function DokumentasiPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-background" />}>
      <DokumentasiGallery />
    </React.Suspense>
  )
}
