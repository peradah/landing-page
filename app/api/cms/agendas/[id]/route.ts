import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getAgendas } from "@/lib/cms/queries"
import { revalidatePublicSite } from "@/lib/cms/revalidate"
import { db } from "@/lib/db"
import { agendas } from "@/lib/db/schema"

const agendaSchema = z.object({
  day: z.string().trim().min(1).max(20),
  month: z.string().trim().min(1).max(20),
  title: z.string().trim().min(2).max(200),
  location: z.string().trim().min(2).max(160),
  status: z.string().trim().min(2).max(80),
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

  const parsed = agendaSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data agenda tidak valid." },
      { status: 400 }
    )
  }

  await db
    .update(agendas)
    .set({
      ...parsed.data,
      updatedAt: new Date(),
    })
    .where(eq(agendas.id, id))

  revalidatePublicSite()
  const items = await getAgendas()
  return NextResponse.json({ items })
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const { id } = await context.params
  await db.delete(agendas).where(eq(agendas.id, id))
  revalidatePublicSite()
  const items = await getAgendas()
  return NextResponse.json({ ok: true, items })
}
