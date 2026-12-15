import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getGalleryItems } from "@/lib/cms/queries"
import { revalidatePublicSite } from "@/lib/cms/revalidate"
import { db } from "@/lib/db"
import { galleryItems } from "@/lib/db/schema"

const gallerySchema = z.object({
  category: z.enum(["Dharma", "Kaderisasi", "Sosial", "Budaya"]),
  wide: z.boolean().optional().default(false),
  image: z.string().trim().min(1).max(400),
  title: z.string().trim().min(2).max(200),
  location: z.string().trim().min(2).max(160),
  date: z.string().trim().min(2).max(60),
  meta: z.string().trim().min(2).max(160),
  desc: z.string().trim().min(4).max(600),
})

export async function GET() {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error
  const items = await getGalleryItems()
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

  const parsed = gallerySchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data dokumentasi tidak valid." },
      { status: 400 }
    )
  }

  const now = new Date()
  const id = `gal-${crypto.randomUUID().slice(0, 8)}`
  await db.insert(galleryItems).values({
    id,
    ...parsed.data,
    sortOrder: -Math.floor(now.getTime() / 1000),
    createdAt: now,
    updatedAt: now,
  })

  revalidatePublicSite()
  const items = await getGalleryItems()
  return NextResponse.json({ items }, { status: 201 })
}
