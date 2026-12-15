import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { z } from "zod"

import { auth } from "@/lib/auth"
import { hasAnyAdminUser } from "@/lib/auth-guard"
import { db } from "@/lib/db"
import { ensureDatabaseReady } from "@/lib/db/bootstrap"
import { user as userTable } from "@/lib/db/schema"

const setupSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().trim().email("Format email tidak valid").max(160),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
})

export async function GET() {
  const hasAdmin = await hasAnyAdminUser()
  return NextResponse.json({ hasAdmin })
}

export async function POST(request: Request) {
  await ensureDatabaseReady()
  const alreadyHasAdmin = await hasAnyAdminUser()
  if (alreadyHasAdmin) {
    return NextResponse.json(
      { error: "Akun admin sudah terdaftar. Silakan masuk melalui halaman login." },
      { status: 403 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 })
  }

  const parsed = setupSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid." },
      { status: 400 }
    )
  }

  try {
    const result = await auth.api.signUpEmail({
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: request.headers,
    })

    if (!result?.user?.id) {
      return NextResponse.json(
        { error: "Gagal membuat akun admin." },
        { status: 500 }
      )
    }

    await db
      .update(userTable)
      .set({
        role: "admin",
        emailVerified: true,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, result.user.id))

    return NextResponse.json({
      ok: true,
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: "admin",
      },
    })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal membuat akun admin."
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
