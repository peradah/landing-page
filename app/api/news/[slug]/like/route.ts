import { eq, sql } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"

import { getNewsArticleBySlug, getNewsLikesBySlug } from "@/lib/cms/queries"
import { db } from "@/lib/db"
import { ensureDatabaseReady } from "@/lib/db/bootstrap"
import { newsEngagement } from "@/lib/db/schema"

const likeSchema = z.object({
  action: z.enum(["like", "unlike"]).default("like"),
})

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  await ensureDatabaseReady()
  const { slug } = await context.params

  const article = await getNewsArticleBySlug(slug)
  if (!article) {
    return NextResponse.json(
      { error: "Artikel berita tidak ditemukan." },
      { status: 404 }
    )
  }

  let raw: unknown = {}
  try {
    raw = await request.json()
  } catch {
    raw = {}
  }

  const parsed = likeSchema.safeParse(raw)
  const action = parsed.success ? parsed.data.action : "like"
  const now = new Date()

  if (action === "like") {
    await db
      .insert(newsEngagement)
      .values({
        newsSlug: slug,
        likes: 1,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: newsEngagement.newsSlug,
        set: {
          likes: sql`${newsEngagement.likes} + 1`,
          updatedAt: now,
        },
      })
  } else {
    await db
      .update(newsEngagement)
      .set({
        likes: sql`CASE WHEN ${newsEngagement.likes} > 0 THEN ${newsEngagement.likes} - 1 ELSE 0 END`,
        updatedAt: now,
      })
      .where(eq(newsEngagement.newsSlug, slug))
  }

  const likes = await getNewsLikesBySlug(slug)
  return NextResponse.json({ ok: true, likes })
}
