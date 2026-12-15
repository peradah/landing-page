import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getProgramDivisions } from "@/lib/cms/queries"
import { revalidatePublicSite } from "@/lib/cms/revalidate"
import { db } from "@/lib/db"
import { programDivisions, programEntries } from "@/lib/db/schema"

const divisionUpdateSchema = z.object({
  kind: z.literal("division"),
  id: z.string().trim().min(1),
  name: z.string().trim().min(2).max(160),
  shortName: z.string().trim().min(2).max(100),
  wakilKetuaRole: z.string().trim().min(2).max(80),
  wakilKetuaName: z.string().trim().min(2).max(120),
  koordinatorName: z.string().trim().min(2).max(120),
  policy: z.string().trim().min(5).max(800),
  image: z.string().trim().min(1).max(400),
})

const entryCreateSchema = z.object({
  kind: z.literal("entry"),
  divisionId: z.string().trim().min(1),
  no: z.number().int().min(1).max(99),
  title: z.string().trim().min(2).max(200),
  objective: z.string().trim().min(4).max(600),
  target: z.string().trim().min(2).max(240),
  timeline: z.string().trim().min(2).max(120),
})

export async function GET() {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error
  const divisions = await getProgramDivisions()
  return NextResponse.json({ divisions })
}

export async function POST(request: Request) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 })
  }

  const entryParsed = entryCreateSchema.safeParse(raw)
  if (!entryParsed.success) {
    return NextResponse.json(
      { error: entryParsed.error.issues[0]?.message ?? "Data program tidak valid." },
      { status: 400 }
    )
  }

  const data = entryParsed.data
  const id = `${data.divisionId}-${crypto.randomUUID().slice(0, 6)}`
  await db.insert(programEntries).values({
    id,
    divisionId: data.divisionId,
    no: data.no,
    title: data.title,
    objective: data.objective,
    target: data.target,
    timeline: data.timeline,
    sortOrder: data.no,
    updatedAt: new Date(),
  })

  revalidatePublicSite()
  const divisions = await getProgramDivisions()
  return NextResponse.json({ divisions }, { status: 201 })
}

export async function PUT(request: Request) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 })
  }

  const parsed = divisionUpdateSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data bidang tidak valid." },
      { status: 400 }
    )
  }

  const { id, name, shortName, wakilKetuaRole, wakilKetuaName, koordinatorName, policy, image } =
    parsed.data

  await db
    .update(programDivisions)
    .set({
      name,
      shortName,
      wakilKetuaRole,
      wakilKetuaName,
      koordinatorName,
      policy,
      image,
      updatedAt: new Date(),
    })
    .where(eq(programDivisions.id, id))

  revalidatePublicSite()
  const divisions = await getProgramDivisions()
  return NextResponse.json({ divisions })
}
