import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AccessDeniedCard } from "@/components/dashboard/access-denied"
import { CmsDashboard } from "@/components/dashboard/cms-dashboard"
import { getServerSession, isCmsAuthorizedRole } from "@/lib/auth-guard"
import { getDashboardBootstrapData } from "@/lib/cms/queries"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Dashboard CMS — DPK Peradah Indonesia Kabupaten Mamuju",
  robots: { index: false, follow: false },
}

export default async function DashboardPage() {
  const session = await getServerSession()
  if (!session) {
    redirect("/dashboard/login")
  }

  if (!isCmsAuthorizedRole(session.user.role)) {
    return <AccessDeniedCard email={session.user.email} />
  }

  const initialData = await getDashboardBootstrapData({
    includeUsers: session.user.role === "admin",
  })

  return (
    <CmsDashboard
      initialData={initialData}
      currentUser={{
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      }}
    />
  )
}
