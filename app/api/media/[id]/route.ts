import { eq } from "drizzle-orm"

import { db } from "@/lib/db"
import { ensureDatabaseReady } from "@/lib/db/bootstrap"
import { mediaAssets } from "@/lib/db/schema"

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  await ensureDatabaseReady()
  const { id } = await context.params

  const rows = await db
    .select()
    .from(mediaAssets)
    .where(eq(mediaAssets.id, id))
    .limit(1)

  const asset = rows[0]
  if (!asset) {
    return new Response("Not Found", { status: 404 })
  }

  const bytes =
    asset.data instanceof Uint8Array
      ? new Uint8Array(asset.data)
      : new Uint8Array(Buffer.from(asset.data))

  return new Response(bytes, {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
