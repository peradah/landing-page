import { and, eq, or } from "drizzle-orm"
import { NextResponse } from "next/server"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getNewsCommentsBySlug } from "@/lib/cms/queries"
import { db } from "@/lib/db"
import { newsComments } from "@/lib/db/schema"

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string; id: string }> }
) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const { slug, id } = await context.params
  await db
    .delete(newsComments)
    .where(
      and(
        eq(newsComments.newsSlug, slug),
        or(eq(newsComments.id, id), eq(newsComments.parentId, id))
      )
    )

  const comments = await getNewsCommentsBySlug(slug)
  return NextResponse.json({ ok: true, comments })
}
