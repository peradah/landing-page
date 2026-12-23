import type { Metadata } from "next"

import { GuestbookWall } from "@/components/peradah/guestbook-wall"
import { getServerSession, isCmsAuthorizedRole } from "@/lib/auth-guard"
import { getGuestbookNotes } from "@/lib/cms/queries"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Buku Tamu & Dinding Jejak — DPK Peradah Indonesia Kabupaten Mamuju",
  description:
    "Tinggalkan pesan, dukungan, atau coretan kecil di Buku Tamu & Dinding Jejak DPK Peradah Indonesia Kabupaten Mamuju.",
  alternates: { canonical: "/buku-tamu" },
  openGraph: {
    url: "/buku-tamu",
    title: "Buku Tamu & Dinding Jejak — DPK Peradah Indonesia Kabupaten Mamuju",
    description:
      "Tinggalkan pesan, dukungan, atau coretan kecil di Buku Tamu & Dinding Jejak DPK Peradah Indonesia Kabupaten Mamuju.",
  },
}

export default async function BukuTamuPage() {
  const [notes, session] = await Promise.all([
    getGuestbookNotes(),
    getServerSession(),
  ])

  const canModerate = Boolean(
    session && isCmsAuthorizedRole(session.user.role)
  )

  return <GuestbookWall initialNotes={notes} canModerate={canModerate} />
}
