import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"

import { getGuestbookNotes } from "@/lib/cms/queries"
import { db } from "@/lib/db"
import { ensureDatabaseReady } from "@/lib/db/bootstrap"
import { guestbookNotes } from "@/lib/db/schema"
import {
  ALLOWED_INK_HEX,
  GUESTBOOK_CANVAS_HEIGHT,
  GUESTBOOK_CANVAS_WIDTH,
  serializeGuestbookPayload,
} from "@/lib/guestbook"
import { containsProfanity, PROFANITY_ERROR_MESSAGE } from "@/lib/profanity"

const strokeSchema = z.object({
  color: z
    .string()
    .refine((c) => ALLOWED_INK_HEX.has(c), "Warna tinta tidak valid."),
  width: z.number().min(1.5).max(10),
  points: z
    .array(
      z.tuple([
        z.number().min(0).max(GUESTBOOK_CANVAS_WIDTH),
        z.number().min(0).max(GUESTBOOK_CANVAS_HEIGHT),
      ])
    )
    .min(1)
    .max(500),
})

const createNoteSchema = z.object({
  authorName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(60, "Nama maksimal 60 karakter."),
  message: z
    .string()
    .trim()
    .max(240, "Pesan maksimal 240 karakter.")
    .optional()
    .default(""),
  strokes: z.array(strokeSchema).max(60).optional().default([]),
  color: z.enum(["cream", "gold", "blush", "sage", "sky"]).default("cream"),
  style: z
    .enum(["vinyl", "washi", "stamp", "polaroid"])
    .optional()
    .default("vinyl"),
  shape: z
    .enum(["rounded", "ellipse", "octagon", "star", "arch"])
    .optional()
    .default("rounded"),
  stamp: z
    .enum(["kamboja", "tridatu", "beraksi", "penjor", "lotus", "sparkle"])
    .nullable()
    .optional()
    .default(null),
  website: z.string().optional().default(""),
})

export async function GET() {
  const notes = await getGuestbookNotes()
  return NextResponse.json({ notes })
}

export async function POST(request: Request) {
  await ensureDatabaseReady()

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 })
  }

  const parsed = createNoteSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Data catatan tidak lengkap.",
      },
      { status: 400 }
    )
  }

  // Silent honeypot check for spam bots
  if (parsed.data.website.trim().length > 0) {
    const notes = await getGuestbookNotes()
    return NextResponse.json({ ok: true, notes }, { status: 201 })
  }

  if (!parsed.data.message && parsed.data.strokes.length === 0) {
    return NextResponse.json(
      { error: "Tulis pesan singkat atau buat coretan terlebih dahulu." },
      { status: 400 }
    )
  }

  if (
    containsProfanity(parsed.data.authorName) ||
    containsProfanity(parsed.data.message)
  ) {
    return NextResponse.json(
      { error: PROFANITY_ERROR_MESSAGE },
      { status: 400 }
    )
  }

  const now = new Date()
  const id = `gb-${crypto.randomUUID().slice(0, 10)}`
  const rotations = [-4, -2, -1, 1, 2, 4]
  const rotation =
    rotations[Math.floor(Math.random() * rotations.length)] ?? 0
  const posX = 12 + Math.floor(Math.random() * 58)
  const posY = 14 + Math.floor(Math.random() * 48)

  const drawingJson = serializeGuestbookPayload({
    strokes: parsed.data.strokes,
    style: parsed.data.style,
    shape: parsed.data.shape,
    stamp: parsed.data.stamp,
  })

  await db.insert(guestbookNotes).values({
    id,
    authorName: parsed.data.authorName,
    message: parsed.data.message,
    drawingJson,
    color: parsed.data.color,
    rotation,
    posX,
    posY,
    likes: 0,
    createdAt: now,
  })

  const note = {
    id,
    authorName: parsed.data.authorName,
    message: parsed.data.message,
    strokes: parsed.data.strokes,
    color: parsed.data.color,
    style: parsed.data.style,
    shape: parsed.data.shape,
    stamp: parsed.data.stamp,
    rotation,
    posX,
    posY,
    likes: 0,
    createdAt: now.toISOString(),
  }

  return NextResponse.json({ ok: true, note }, { status: 201 })
}
