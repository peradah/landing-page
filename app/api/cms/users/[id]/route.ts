import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getCmsUsers } from "@/lib/cms/queries"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"

const updateRoleSchema = z.object({
  role: z.enum(["admin", "editor", "user"]),
})

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCmsApiAccess({ strictAdmin: true })
  if ("error" in guard) return guard.error

  const { id } = await context.params
  if (id === guard.user.id) {
    return NextResponse.json(
      { error: "Anda tidak dapat menurunkan peran akun Anda sendiri." },
      { status: 400 }
    )
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 })
  }

  const parsed = updateRoleSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ error: "Peran tidak valid." }, { status: 400 })
  }

  await db
    .update(userTable)
    .set({ role: parsed.data.role, updatedAt: new Date() })
    .where(eq(userTable.id, id))

  const items = await getCmsUsers()
  return NextResponse.json({ items })
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCmsApiAccess({ strictAdmin: true })
  if ("error" in guard) return guard.error

  const { id } = await context.params
  if (id === guard.user.id) {
    return NextResponse.json(
      { error: "Anda tidak dapat menghapus akun yang sedang digunakan." },
      { status: 400 }
    )
  }

  await db.delete(userTable).where(eq(userTable.id, id))
  const items = await getCmsUsers()
  return NextResponse.json({ ok: true, items })
}
