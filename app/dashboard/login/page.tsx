import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { DashboardLoginForm } from "@/components/dashboard/login-form"
import {
  getServerSession,
  hasAnyAdminUser,
  isCmsAuthorizedRole,
} from "@/lib/auth-guard"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Masuk CMS — DPK Peradah Indonesia Kabupaten Mamuju",
  robots: { index: false, follow: false },
}

export default async function DashboardLoginPage() {
  const [session, hasAdmin] = await Promise.all([
    getServerSession(),
    hasAnyAdminUser(),
  ])

  if (session && isCmsAuthorizedRole(session.user.role)) {
    redirect("/dashboard")
  }

  return <DashboardLoginForm hasAdmin={hasAdmin} />
}
