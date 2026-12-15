import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getLocalUnits } from "@/lib/cms/queries"
import { revalidatePublicSite } from "@/lib/cms/revalidate"
import { db } from "@/lib/db"
import { localUnits } from "@/lib/db/schema"

const officerSchema = z.object({
  role: z.string().trim().min(1, "Jabatan pengurus wajib diisi.").max(100),
  name: z.string().trim().min(1, "Nama pengurus wajib diisi.").max(140),
})

const unitSchema = z.object({
  category: z.enum(["komisariat", "peradah-desa", "stt"]),
  name: z.string().trim().min(2, "Nama lembaga wajib diisi.").max(160),
  kecamatan: z.string().trim().min(2, "Kecamatan wajib diisi.").max(100),
  desa: z.string().trim().max(120).optional().default(""),
  period: z.string().trim().min(2).max(40).default("2026–2029"),
  logo: z.string().trim().min(1, "Logo wajib dipilih.").max(400),
  summary: z.string().trim().max(500).optional().default(""),
  secretariat: z.string().trim().max(240).optional().default(""),
  officers: z.array(officerSchema).max(40).default([]),
})

export async function GET() {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error
  const items = await getLocalUnits()
  return NextResponse.json({ items })
}

export async function POST(request: Request) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 })
  }

  const parsed = unitSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Data jejaring basis tidak valid.",
      },
      { status: 400 }
    )
  }

  const now = new Date()
  const id = `unit-${crypto.randomUUID().slice(0, 8)}`
  await db.insert(localUnits).values({
    id,
    category: parsed.data.category,
    name: parsed.data.name,
    kecamatan: parsed.data.kecamatan,
    desa: parsed.data.desa || null,
    period: parsed.data.period,
    logo: parsed.data.logo,
    summary: parsed.data.summary || null,
    secretariat: parsed.data.secretariat || null,
    officersJson: JSON.stringify(parsed.data.officers),
    sortOrder: Math.floor(now.getTime() / 1000),
    createdAt: now,
    updatedAt: now,
  })

  revalidatePublicSite()
  const items = await getLocalUnits()
  return NextResponse.json({ items }, { status: 201 })
}
