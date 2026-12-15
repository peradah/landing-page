import { NextResponse } from "next/server"
import { z } from "zod"

import { requireCmsApiAccess } from "@/lib/auth-guard"
import { getSiteSettings } from "@/lib/cms/queries"
import { revalidatePublicSite } from "@/lib/cms/revalidate"
import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/types"
import { db } from "@/lib/db"
import { siteSettings } from "@/lib/db/schema"

const settingsSchema = z.object({
  heroTitlePrefix: z.string().trim().min(1).max(120),
  heroTitleHighlight: z.string().trim().min(1).max(60),
  heroMotto: z.string().trim().min(2).max(260),
  profilHeadlinePrefix: z.string().trim().min(1).max(120),
  profilHeadlineHighlight: z.string().trim().min(1).max(80),
  profilHeadlineSuffix: z.string().trim().min(1).max(120),
  profilSummary: z.string().trim().min(5).max(600),
  profilParagraph1: z.string().trim().min(5).max(800),
  profilParagraph2: z.string().trim().min(5).max(800),
  profilImage: z.string().trim().min(1).max(400),
  contactAddressTitle: z.string().trim().min(2).max(120),
  contactAddress: z.string().trim().min(4).max(300),
  contactEmail: z.string().trim().email().max(160),
  contactPhoneLabel: z.string().trim().min(4).max(140),
  contactPhoneHref: z.string().trim().min(4).max(140),
  contactHours: z.string().trim().min(4).max(200),
  agendaPeriodLabel: z.string().trim().min(2).max(120),
  gbhkPeriod: z.string().trim().min(2).max(40),
  gbhkDecree: z.string().trim().min(4).max(200),
  gbhkEstablishedAt: z.string().trim().min(2).max(120),
  gbhkVision: z.string().trim().min(5).max(500),
  footerTagline: z.string().trim().min(2).max(100),
  beraksi: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        key: z.string().trim().min(1).max(6),
        prefix: z.string().trim().min(1).max(6),
        rest: z.string().trim().min(1).max(40),
        desc: z.string().trim().min(4).max(300),
      })
    )
    .min(1),
  metrics: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        num: z.string().trim().min(1).max(24),
        label: z.string().trim().min(2).max(120),
      })
    )
    .min(1),
  socialLinks: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        name: z.string().trim().min(1).max(60),
        handle: z.string().trim().min(1).max(120),
        desc: z.string().trim().min(2).max(240),
        href: z.string().trim().min(1).max(300),
        external: z.boolean(),
      })
    )
    .min(1),
})

export async function GET() {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error
  const settings = await getSiteSettings()
  return NextResponse.json({ settings })
}

export async function PUT(request: Request) {
  const guard = await requireCmsApiAccess()
  if ("error" in guard) return guard.error

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 })
  }

  const parsed = settingsSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Pengaturan situs tidak valid." },
      { status: 400 }
    )
  }

  const merged = { ...DEFAULT_SITE_SETTINGS, ...parsed.data }
  const now = new Date()

  await db
    .insert(siteSettings)
    .values({
      key: "site_content",
      valueJson: JSON.stringify(merged),
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: {
        valueJson: JSON.stringify(merged),
        updatedAt: now,
      },
    })

  revalidatePublicSite()
  return NextResponse.json({ settings: merged })
}
