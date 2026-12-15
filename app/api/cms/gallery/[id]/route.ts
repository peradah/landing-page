import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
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

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const { id } = await context.params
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

  await db
    .update(galleryItems)
    .set({
      ...parsed.data,
      updatedAt: new Date(),
    })
    .where(eq(galleryItems.id, id))

  revalidatePublicSite()
  const items = await getGalleryItems()
  return NextResponse.json({ items })
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const { id } = await context.params
  await db.delete(galleryItems).where(eq(galleryItems.id, id))
  revalidatePublicSite()
  const items = await getGalleryItems()
  return NextResponse.json({ ok: true, items })
}
