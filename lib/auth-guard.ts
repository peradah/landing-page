import { headers } from "next/headers"
import { NextResponse } from "next/server"
import { eq, inArray } from "drizzle-orm"

import { auth } from "@/lib/auth"
import type { CmsRole } from "@/lib/cms/types"
import { db } from "@/lib/db"
import { ensureDatabaseReady } from "@/lib/db/bootstrap"
import { user as userTable } from "@/lib/db/schema"

export function normalizeCmsRole(role: unknown): CmsRole {
  if (role === "admin" || role === "editor") return role
  return "user"
}

export function isCmsAuthorizedRole(role: unknown): boolean {
  return role === "admin" || role === "editor"
}

export async function hasAnyAdminUser(): Promise<boolean> {
  await ensureDatabaseReady()

  const admins = await db
    .select({ id: userTable.id })
    .from(userTable)
    .where(inArray(userTable.role, ["admin"]))
    .limit(1)

  if (admins.length > 0) return true

  // Optional zero-touch bootstrap via environment variables
  const envEmail = process.env.ADMIN_EMAIL?.trim()
  const envPassword = process.env.ADMIN_PASSWORD?.trim()
  const envName = process.env.ADMIN_NAME?.trim() || "Admin Peradah Mamuju"

  if (envEmail && envPassword && envPassword.length >= 8) {
    try {
      const created = await auth.api.signUpEmail({
        body: {
          name: envName,
          email: envEmail,
          password: envPassword,
        },
      })
      if (created?.user?.id) {
        await db
          .update(userTable)
          .set({ role: "admin", emailVerified: true, updatedAt: new Date() })
          .where(eq(userTable.id, created.user.id))
        return true
      }
    } catch {
      // If user already existed with that email, promote them if no admin exists
      const existing = await db
        .select({ id: userTable.id })
        .from(userTable)
        .where(eq(userTable.email, envEmail))
        .limit(1)
      if (existing[0]) {
        await db
          .update(userTable)
          .set({ role: "admin", emailVerified: true, updatedAt: new Date() })
          .where(eq(userTable.id, existing[0].id))
        return true
      }
    }
  }

  return false
}

export async function getServerSession() {
  await ensureDatabaseReady()
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session) return null

  return {
    ...session,
    user: {
      ...session.user,
      role: normalizeCmsRole(session.user.role),
    },
  }
}

export async function requireCmsApiAccess(options?: {
  strictAdmin?: boolean
}) {
  const session = await getServerSession()
  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Silakan masuk terlebih dahulu untuk mengakses CMS." },
        { status: 401 }
      ),
    }
  }

  const allowed = options?.strictAdmin
    ? session.user.role === "admin"
    : isCmsAuthorizedRole(session.user.role)

  if (!allowed) {
    return {
      error: NextResponse.json(
        {
          error: options?.strictAdmin
            ? "Tindakan ini hanya tersedia untuk Admin utama."
            : "Akun Anda belum memiliki hak akses CMS.",
        },
        { status: 403 }
      ),
    }
  }

  return { session, user: session.user }
}
