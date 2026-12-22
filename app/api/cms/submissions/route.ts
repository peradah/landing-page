import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getSiteSettings, getSubmissions } from "@/lib/cms/queries"
import { db } from "@/lib/db"
import { ensureDatabaseReady } from "@/lib/db/bootstrap"
import { submissions } from "@/lib/db/schema"
import { buildSubmissionWhatsAppUrl } from "@/lib/whatsapp"

const submissionCreateSchema = z.object({
  type: z.enum(["kontak", "gabung"]),
  nama: z.string().trim().min(2).max(120),
  kecamatan: z.string().trim().min(2).max(80),
  kontak: z.string().trim().min(3).max(120),
  topik: z.string().trim().min(2).max(140),
  pesan: z.string().trim().max(1200).default(""),
})

export async function GET() {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error
  const items = await getSubmissions()
  return NextResponse.json({ items })
}

export async function POST(request: Request) {
  await ensureDatabaseReady()
  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 })
  }

  const parsed = submissionCreateSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data formulir tidak lengkap." },
      { status: 400 }
    )
  }

  const id = `sub-${crypto.randomUUID().slice(0, 8)}`
  await db.insert(submissions).values({
    id,
    ...parsed.data,
    status: "baru",
    createdAt: new Date(),
  })

  const settings = await getSiteSettings()
  const whatsappUrl = buildSubmissionWhatsAppUrl(
    parsed.data,
    settings.contactPhoneHref
  )

  return NextResponse.json({ ok: true, id, whatsappUrl }, { status: 201 })
}
