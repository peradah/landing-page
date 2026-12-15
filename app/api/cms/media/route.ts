import crypto from "node:crypto"
import { NextResponse } from "next/server"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getMediaLibrary } from "@/lib/cms/queries"
import { db } from "@/lib/db"
import { mediaAssets } from "@/lib/db/schema"

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
])
const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB

export async function GET() {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const items = await getMediaLibrary()
  return NextResponse.json({ items })
}

export async function POST(request: Request) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json(
      { error: "Gagal membaca form unggahan berkas." },
      { status: 400 }
    )
  }

  const file = formData.get("file")
  const alt = String(formData.get("alt") ?? "").trim().slice(0, 240)

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Berkas gambar belum dipilih." },
      { status: 400 }
    )
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Format gambar harus JPG, PNG, WebP, AVIF, atau GIF." },
      { status: 400 }
    )
  }

  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "Ukuran gambar maksimal 5 MB." },
      { status: 400 }
    )
  }

  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  const id = crypto.randomUUID()
  const safeFilename = (file.name || "gambar.jpg")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .slice(0, 120)
  const now = new Date()

  await db.insert(mediaAssets).values({
    id,
    filename: safeFilename,
    mimeType: file.type,
    size: buffer.byteLength,
    data: buffer,
    alt: alt || safeFilename,
    uploadedBy: guard.user.email,
    createdAt: now,
  })

  return NextResponse.json(
    {
      item: {
        id,
        filename: safeFilename,
        mimeType: file.type,
        size: buffer.byteLength,
        alt: alt || safeFilename,
        url: `/api/media/${id}`,
        uploadedBy: guard.user.email,
        createdAt: now.toISOString(),
      },
    },
    { status: 201 }
  )
}
