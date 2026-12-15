import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getSubmissions } from "@/lib/cms/queries"
import { db } from "@/lib/db"
import { submissions } from "@/lib/db/schema"

const patchSchema = z.object({
  status: z.enum(["baru", "dibaca", "selesai"]),
})

export async function PATCH(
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

  const parsed = patchSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ error: "Status tidak valid." }, { status: 400 })
  }

  await db
    .update(submissions)
    .set({ status: parsed.data.status })
    .where(eq(submissions.id, id))

  const items = await getSubmissions()
  return NextResponse.json({ items })
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const { id } = await context.params
  await db.delete(submissions).where(eq(submissions.id, id))
  const items = await getSubmissions()
  return NextResponse.json({ ok: true, items })
}
