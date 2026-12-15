import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getAllNews } from "@/lib/cms/queries"
import { revalidatePublicSite } from "@/lib/cms/revalidate"
import { sanitizeNewsBody } from "@/lib/cms/rich-text"
import { estimateReadTime, slugify } from "@/lib/cms/slug"
import { db } from "@/lib/db"
import { news } from "@/lib/db/schema"

const newsInputSchema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(220),
  slug: z.string().trim().max(120).optional(),
  category: z.string().trim().min(2).max(60),
  date: z.string().trim().min(2).max(60),
  readTime: z.string().trim().max(40).optional(),
  author: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(120),
  image: z.string().trim().min(1, "Gambar wajib diisi").max(400),
  excerpt: z.string().trim().min(5, "Ringkasan minimal 5 karakter").max(600),
  quote: z.string().trim().max(500).optional().nullable(),
  body: z.array(z.string().trim().min(1)).min(1, "Minimal 1 paragraf isi berita"),
  published: z.boolean().optional().default(true),
})

export async function GET() {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const items = await getAllNews({ includeDrafts: true })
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

  const parsed = newsInputSchema.safeParse(raw)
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

  let slug = slugify(data.slug || data.title)
  if (!slug) slug = `berita-${Date.now()}`

  const existing = await db
    .select({ id: news.id })
    .from(news)
    .where(eq(news.slug, slug))
    .limit(1)
  if (existing.length > 0) {
    slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`
  }

  const id = `news-${crypto.randomUUID().slice(0, 8)}`
  const now = new Date()
  const readTime = data.readTime?.trim() || estimateReadTime(cleanBody)

  await db.insert(news).values({
    id,
    slug,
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
    sortOrder: -Math.floor(now.getTime() / 1000),
    createdAt: now,
    updatedAt: now,
  })

  revalidatePublicSite([`/berita/${slug}`])

  const items = await getAllNews({ includeDrafts: true })
  const created = items.find((item) => item.id === id)
  return NextResponse.json({ item: created, items }, { status: 201 })
}
