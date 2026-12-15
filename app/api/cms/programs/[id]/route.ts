import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getProgramDivisions } from "@/lib/cms/queries"
import { revalidatePublicSite } from "@/lib/cms/revalidate"
import { db } from "@/lib/db"
import { programEntries } from "@/lib/db/schema"

const entryUpdateSchema = z.object({
  divisionId: z.string().trim().min(1),
  no: z.number().int().min(1).max(99),
  title: z.string().trim().min(2).max(200),
  objective: z.string().trim().min(4).max(600),
  target: z.string().trim().min(2).max(240),
  timeline: z.string().trim().min(2).max(120),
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

  const parsed = entryUpdateSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data program tidak valid." },
      { status: 400 }
    )
  }

  await db
    .update(programEntries)
    .set({
      ...parsed.data,
      sortOrder: parsed.data.no,
      updatedAt: new Date(),
    })
    .where(eq(programEntries.id, id))

  revalidatePublicSite()
  const divisions = await getProgramDivisions()
  return NextResponse.json({ divisions })
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const { id } = await context.params
  await db.delete(programEntries).where(eq(programEntries.id, id))
  revalidatePublicSite()
  const divisions = await getProgramDivisions()
  return NextResponse.json({ ok: true, divisions })
}
