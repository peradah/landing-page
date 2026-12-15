import { NextResponse } from "next/server"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getDashboardBootstrapData } from "@/lib/cms/queries"

export async function GET() {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  const data = await getDashboardBootstrapData({
    includeUsers: guard.user.role === "admin",
  })
  return NextResponse.json(data)
}
