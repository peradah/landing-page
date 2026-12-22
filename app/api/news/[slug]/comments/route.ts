import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"

import {
  getNewsArticleBySlug,
  getNewsCommentsBySlug,
} from "@/lib/cms/queries"
import { db } from "@/lib/db"
import { ensureDatabaseReady } from "@/lib/db/bootstrap"
import { newsComments } from "@/lib/db/schema"

const createCommentSchema = z.object({
  authorName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama maksimal 80 karakter."),
  authorOrigin: z
    .string()
    .trim()
    .max(80, "Asal / kecamatan maksimal 80 karakter.")
    .optional()
    .default(""),
  content: z
    .string()
    .trim()
    .min(3, "Komentar minimal 3 karakter.")
    .max(1000, "Komentar maksimal 1.000 karakter."),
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

  const now = new Date()
  const id = `cmt-${crypto.randomUUID().slice(0, 10)}`
  const origin = parsed.data.authorOrigin.trim() || null

  await db.insert(newsComments).values({
    id,
    newsSlug: slug,
    authorName: parsed.data.authorName,
    authorOrigin: origin,
    content: parsed.data.content,
    createdAt: now,
  })

  const comment = {
    id,
    newsSlug: slug,
    authorName: parsed.data.authorName,
    authorOrigin: origin ?? undefined,
    content: parsed.data.content,
    createdAt: now.toISOString(),
  }

  return NextResponse.json({ ok: true, comment }, { status: 201 })
}
