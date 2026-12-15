import { NextResponse } from "next/server"
import { and, eq, ne } from "drizzle-orm"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getAllNews } from "@/lib/cms/queries"
import { revalidatePublicSite } from "@/lib/cms/revalidate"
import { sanitizeNewsBody } from "@/lib/cms/rich-text"
import { estimateReadTime, slugify } from "@/lib/cms/slug"
import { db } from "@/lib/db"
import { news } from "@/lib/db/schema"

const newsUpdateSchema = z.object({
  title: z.string().trim().min(3).max(220),
  slug: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  date: z.string().trim().min(2).max(60),
  readTime: z.string().trim().max(40).optional(),
  author: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(120),
  image: z.string().trim().min(1).max(400),
  excerpt: z.string().trim().min(5).max(600),
  quote: z.string().trim().max(500).optional().nullable(),
  body: z.array(z.string().trim().min(1)).min(1),
  published: z.boolean(),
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

  const parsed = newsUpdateSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data berita tidak valid." },
      { status: 400 }
    )
  }

  const data = parsed.data
  const cleanBody = sanitizeNewsBody(data.body)
  if (cleanBody.length === 0) {
    return NextResponse.json(
      { error: "Isi berita tidak boleh kosong." },
      { status: 400 }
    )
  }

  const nextSlug = slugify(data.slug || data.title)
  if (!nextSlug) {
    return NextResponse.json({ error: "Slug tidak valid." }, { status: 400 })
  }

  const conflict = await db
    .select({ id: news.id })
    .from(news)
    .where(and(eq(news.slug, nextSlug), ne(news.id, id)))
    .limit(1)

  if (conflict.length > 0) {
    return NextResponse.json(
      { error: "Slug tersebut sudah digunakan berita lain." },
      { status: 409 }
    )
  }

  const prev = await db
    .select({ slug: news.slug })
    .from(news)
    .where(eq(news.id, id))
    .limit(1)

  if (prev.length === 0) {
    return NextResponse.json({ error: "Berita tidak ditemukan." }, { status: 404 })
  }

  const readTime = data.readTime?.trim() || estimateReadTime(cleanBody)

  await db
    .update(news)
    .set({
      slug: nextSlug,
      category: data.category,
      date: data.date,
      readTime,
      author: data.author,
      location: data.location,
      image: data.image,
      title: data.title,
      excerpt: data.excerpt,
      quote: data.quote?.trim() || null,
      bodyJson: JSON.stringify(cleanBody),
      published: data.published,
      updatedAt: new Date(),
    })
    .where(eq(news.id, id))

  revalidatePublicSite([`/berita/${prev[0].slug}`, `/berita/${nextSlug}`])

  const items = await getAllNews({ includeDrafts: true })
  return NextResponse.json({
    item: items.find((item) => item.id === id),
    items,
  })
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const { id } = await context.params
  const prev = await db
    .select({ slug: news.slug })
    .from(news)
    .where(eq(news.id, id))
    .limit(1)

  await db.delete(news).where(eq(news.id, id))
  revalidatePublicSite(prev[0] ? [`/berita/${prev[0].slug}`] : [])

  const items = await getAllNews({ includeDrafts: true })
  return NextResponse.json({ ok: true, items })
}
