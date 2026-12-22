import crypto from "node:crypto"
import { and, eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"

import {
  getNewsArticleBySlug,
  getNewsCommentsBySlug,
} from "@/lib/cms/queries"
import { db } from "@/lib/db"
import { ensureDatabaseReady } from "@/lib/db/bootstrap"
import { newsComments } from "@/lib/db/schema"
import { containsProfanity, PROFANITY_ERROR_MESSAGE } from "@/lib/profanity"

const createCommentSchema = z.object({
  authorName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama maksimal 80 karakter."),
  content: z
    .string()
    .trim()
    .min(2, "Komentar minimal 2 karakter.")
    .max(1000, "Komentar maksimal 1.000 karakter."),
  parentId: z.string().trim().max(80).nullable().optional(),
  website: z.string().optional().default(""),
})

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params
  const comments = await getNewsCommentsBySlug(slug)
  return NextResponse.json({ comments })
}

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

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 })
  }

  const parsed = createCommentSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Data komentar tidak lengkap.",
      },
      { status: 400 }
    )
  }

  // Silent honeypot check for spam bots
  if (parsed.data.website.trim().length > 0) {
    const comments = await getNewsCommentsBySlug(slug)
    return NextResponse.json({ ok: true, comments }, { status: 201 })
  }

  if (
    containsProfanity(parsed.data.authorName) ||
    containsProfanity(parsed.data.content)
  ) {
    return NextResponse.json(
      { error: PROFANITY_ERROR_MESSAGE },
      { status: 400 }
    )
  }

  let resolvedParentId: string | null = null
  const requestedParentId = parsed.data.parentId?.trim() || null
  if (requestedParentId) {
    const parentRows = await db
      .select({ id: newsComments.id, parentId: newsComments.parentId })
      .from(newsComments)
      .where(
        and(
          eq(newsComments.id, requestedParentId),
          eq(newsComments.newsSlug, slug)
        )
      )
      .limit(1)

    if (parentRows[0]) {
      // Keep YouTube-style 1-level nesting (replying to a reply attaches to top-level parent)
      resolvedParentId = parentRows[0].parentId ?? parentRows[0].id
    }
  }

  const now = new Date()
  const id = `cmt-${crypto.randomUUID().slice(0, 10)}`

  await db.insert(newsComments).values({
    id,
    newsSlug: slug,
    parentId: resolvedParentId,
    authorName: parsed.data.authorName,
    authorOrigin: null,
    content: parsed.data.content,
    createdAt: now,
  })

  const comment = {
    id,
    newsSlug: slug,
    parentId: resolvedParentId,
    authorName: parsed.data.authorName,
    content: parsed.data.content,
    createdAt: now.toISOString(),
  }

  return NextResponse.json({ ok: true, comment }, { status: 201 })
}
