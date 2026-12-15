import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { mediaAssets } from "@/lib/db/schema"

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const { id } = await context.params
  await db.delete(mediaAssets).where(eq(mediaAssets.id, id))
  return NextResponse.json({ ok: true })
}
