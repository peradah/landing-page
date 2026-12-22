import { eq, or } from "drizzle-orm"
import { NextResponse } from "next/server"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getAllNewsComments } from "@/lib/cms/queries"
import { db } from "@/lib/db"
import { newsComments } from "@/lib/db/schema"

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const { id } = await context.params
  await db
    .delete(newsComments)
    .where(or(eq(newsComments.id, id), eq(newsComments.parentId, id)))

  const comments = await getAllNewsComments()
  return NextResponse.json({ ok: true, comments })
}
