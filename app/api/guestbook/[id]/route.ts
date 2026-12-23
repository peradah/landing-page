import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getGuestbookNotes } from "@/lib/cms/queries"
import { db } from "@/lib/db"
import { ensureDatabaseReady } from "@/lib/db/bootstrap"
import { guestbookNotes } from "@/lib/db/schema"

const moveSchema = z.object({
  posX: z.number().min(2).max(90),
  posY: z.number().min(2).max(88),
  rotation: z.number().min(-12).max(12).optional(),
})

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  await ensureDatabaseReady()
  const { id } = await context.params

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 })
  }

  const parsed = moveSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Koordinat stiker tidak valid." },
      { status: 400 }
    )
  }

  const posX = Math.round(parsed.data.posX)
  const posY = Math.round(parsed.data.posY)
  const updatePayload: { posX: number; posY: number; rotation?: number } = {
    posX,
    posY,
  }
  if (typeof parsed.data.rotation === "number") {
    updatePayload.rotation = Math.round(parsed.data.rotation)
  }

  await db
    .update(guestbookNotes)
    .set(updatePayload)
    .where(eq(guestbookNotes.id, id))

  return NextResponse.json({ ok: true, ...updatePayload })
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const { id } = await context.params
  await db.delete(guestbookNotes).where(eq(guestbookNotes.id, id))

  const notes = await getGuestbookNotes()
  return NextResponse.json({ ok: true, notes })
}
