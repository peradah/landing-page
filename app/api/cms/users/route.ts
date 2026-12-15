import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { z } from "zod"

import { auth } from "@/lib/auth"
import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getCmsUsers } from "@/lib/cms/queries"
import { db } from "@/lib/db"
import { user as userTable } from "@/lib/db/schema"

const createUserSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().trim().email("Format email tidak valid").max(160),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
  role: z.enum(["admin", "editor", "user"]).default("editor"),
})

export async function GET() {
  const guard = await requireCmsApiAccess({ strictAdmin: true })
  if ("error" in guard) return guard.error

  const items = await getCmsUsers()
  return NextResponse.json({ items })
}

export async function POST(request: Request) {
  const guard = await requireCmsApiAccess({ strictAdmin: true })
  if ("error" in guard) return guard.error

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 })
  }

  const parsed = createUserSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data akun tidak valid." },
      { status: 400 }
    )
  }

  try {
    // Do NOT pass request.headers here so we don't overwrite the current admin's session cookie
    const created = await auth.api.signUpEmail({
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      },
    })

    if (!created?.user?.id) {
      return NextResponse.json(
        { error: "Gagal menambahkan akun baru." },
        { status: 500 }
      )
    }

    await db
      .update(userTable)
      .set({
        role: parsed.data.role,
        emailVerified: true,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, created.user.id))

    const items = await getCmsUsers()
    return NextResponse.json({ items }, { status: 201 })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Email mungkin sudah terdaftar."
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
