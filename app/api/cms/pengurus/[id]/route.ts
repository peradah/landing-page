import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getOrgPeople } from "@/lib/cms/queries"
import { revalidatePublicSite } from "@/lib/cms/revalidate"
import { db } from "@/lib/db"
import { orgPeople } from "@/lib/db/schema"

const personSchema = z.object({
  name: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120),
  division: z.string().trim().min(2).max(140),
  tier: z.enum(["penasihat", "pimpinan", "harian", "bidang", "anggota"]),
  tierLabel: z.string().trim().min(2).max(80),
  tint: z.enum(["tint-crimson", "tint-obsidian", "tint-blush"]),
  period: z.string().trim().min(2).max(40).default("2026–2029"),
  district: z.string().trim().min(2).max(80).default("Kabupaten Mamuju"),
  focus: z.string().trim().min(2).max(500),
  bio: z.string().trim().min(2).max(800),
  responsibilities: z.array(z.string().trim().min(1)).default([]),
  programs: z.array(z.string().trim().min(1)).default([]),
  email: z.string().trim().max(140).optional().nullable(),
  schedule: z.string().trim().max(140).optional().nullable(),
  parentId: z.string().trim().optional().nullable(),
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

  const parsed = personSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pengurus tidak valid." },
      { status: 400 }
    )
  }

  const data = parsed.data
  if (data.parentId === id) {
    return NextResponse.json(
      { error: "Atasan langsung tidak boleh menunjuk ke diri sendiri." },
      { status: 400 }
    )
  }

  await db
    .update(orgPeople)
    .set({
      name: data.name,
      role: data.role,
      division: data.division,
      tier: data.tier,
      tierLabel: data.tierLabel,
      tint: data.tint,
      period: data.period,
      district: data.district,
      focus: data.focus,
      bio: data.bio,
      responsibilitiesJson: JSON.stringify(data.responsibilities),
      programsJson: JSON.stringify(data.programs),
      email: data.email?.trim() || null,
      schedule: data.schedule?.trim() || null,
      parentId: data.parentId?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(orgPeople.id, id))

  revalidatePublicSite()
  const items = await getOrgPeople()
  return NextResponse.json({ items })
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const { id } = await context.params
  // Re-parent direct children to null or parent before deleting
  const target = await db
    .select({ parentId: orgPeople.parentId })
    .from(orgPeople)
    .where(eq(orgPeople.id, id))
    .limit(1)

  if (target[0]) {
    await db
      .update(orgPeople)
      .set({ parentId: target[0].parentId, updatedAt: new Date() })
      .where(eq(orgPeople.parentId, id))
  }

  await db.delete(orgPeople).where(eq(orgPeople.id, id))
  revalidatePublicSite()
  const items = await getOrgPeople()
  return NextResponse.json({ ok: true, items })
}
