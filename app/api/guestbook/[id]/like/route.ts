import { eq, sql } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"

import { db } from "@/lib/db"
import { ensureDatabaseReady } from "@/lib/db/bootstrap"
import { guestbookNotes } from "@/lib/db/schema"

const likeSchema = z.object({
  action: z.enum(["like", "unlike"]).default("like"),
})

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  await ensureDatabaseReady()
  const { id } = await context.params

  let raw: unknown = {}
  try {
    raw = await request.json()
  } catch {
    raw = {}
  }

  const parsed = likeSchema.safeParse(raw)
  const action = parsed.success ? parsed.data.action : "like"

  if (action === "like") {
    await db
      .update(guestbookNotes)
      .set({ likes: sql`${guestbookNotes.likes} + 1` })
      .where(eq(guestbookNotes.id, id))
  } else {
    await db
      .update(guestbookNotes)
      .set({
        likes: sql`CASE WHEN ${guestbookNotes.likes} > 0 THEN ${guestbookNotes.likes} - 1 ELSE 0 END`,
      })
      .where(eq(guestbookNotes.id, id))
  }

  const rows = await db
    .select({ likes: guestbookNotes.likes })
    .from(guestbookNotes)
    .where(eq(guestbookNotes.id, id))
    .limit(1)

  if (!rows[0]) {
    return NextResponse.json(
      { error: "Catatan tidak ditemukan." },
      { status: 404 }
    )
  }

  return NextResponse.json({ ok: true, likes: rows[0].likes })
}
