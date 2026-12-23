import { asc, desc, eq } from "drizzle-orm"

import {
  DEFAULT_SITE_SETTINGS,
  type CmsAgendaRecord,
  type CmsGalleryRecord,
  type CmsLocalUnitRecord,
  type CmsMediaMeta,
  type CmsNewsRecord,
  type CmsRole,
  type CmsSubmissionRecord,
  type CmsUserRecord,
  type DashboardBootstrapPayload,
  type GuestbookNoteRecord,
  type NewsCommentRecord,
  type SiteContentSettings,
} from "@/lib/cms/types"
import { db, getTursoConfig } from "@/lib/db"
import { ensureDatabaseReady } from "@/lib/db/bootstrap"
import {
  agendas,
  galleryItems,
  guestbookNotes,
  localUnits,
  mediaAssets,
  news,
  newsComments,
  newsEngagement,
  orgPeople,
  programDivisions,
  programEntries,
  siteSettings,
  submissions,
  user as userTable,
} from "@/lib/db/schema"
import { getInitials } from "@/lib/format"
import {
  GUESTBOOK_COLOR_KEYS,
  parseGuestbookPayload,
  type GuestbookNoteColor,
} from "@/lib/guestbook"
import type { LocalUnitCategory, LocalUnitOfficer } from "@/lib/jejaring-data"
import type { GalleryFilterKey } from "@/lib/peradah-data"
import type { OrgPerson, OrgTier } from "@/lib/pengurus-tree-data"
import type { ProgramDivision } from "@/lib/program-data"

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function mapNewsRow(row: typeof news.$inferSelect): CmsNewsRecord {
  return {
    id: row.id,
    slug: row.slug,
    category: row.category,
    date: row.date,
    readTime: row.readTime,
    author: row.author,
    location: row.location,
    image: row.image,
    title: row.title,
    excerpt: row.excerpt,
    quote: row.quote ?? undefined,
    body: safeParseJson<string[]>(row.bodyJson, []),
    published: row.published,
    sortOrder: row.sortOrder,
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function getAllNews(options?: {
  includeDrafts?: boolean
}): Promise<CmsNewsRecord[]> {
  await ensureDatabaseReady()
  const [rows, engagementRows, commentRows] = await Promise.all([
    options?.includeDrafts
      ? db
          .select()
          .from(news)
          .orderBy(asc(news.sortOrder), desc(news.createdAt))
      : db
          .select()
          .from(news)
          .where(eq(news.published, true))
          .orderBy(asc(news.sortOrder), desc(news.createdAt)),
    db
      .select({
        newsSlug: newsEngagement.newsSlug,
        likes: newsEngagement.likes,
      })
      .from(newsEngagement),
    db.select({ newsSlug: newsComments.newsSlug }).from(newsComments),
  ])

  const likesBySlug = new Map<string, number>()
  for (const row of engagementRows) {
    if (row.likes > 0) likesBySlug.set(row.newsSlug, row.likes)
  }

  const commentsBySlug = new Map<string, number>()
  for (const row of commentRows) {
    commentsBySlug.set(
      row.newsSlug,
      (commentsBySlug.get(row.newsSlug) ?? 0) + 1
    )
  }

  return rows.map((row) => ({
    ...mapNewsRow(row),
    likesCount: likesBySlug.get(row.slug) ?? 0,
    commentsCount: commentsBySlug.get(row.slug) ?? 0,
  }))
}

export async function getNewsArticleBySlug(
  slug: string,
  options?: { includeDrafts?: boolean }
): Promise<CmsNewsRecord | null> {
  await ensureDatabaseReady()
  const rows = await db
    .select()
    .from(news)
    .where(eq(news.slug, slug))
    .limit(1)

  const row = rows[0]
  if (!row) return null
  if (!options?.includeDrafts && !row.published) return null
  return mapNewsRow(row)
}

export async function getNewsCommentsBySlug(
  slug: string
): Promise<NewsCommentRecord[]> {
  await ensureDatabaseReady()
  const rows = await db
    .select()
    .from(newsComments)
    .where(eq(newsComments.newsSlug, slug))
    .orderBy(desc(newsComments.createdAt))

  return rows.map((row) => ({
    id: row.id,
    newsSlug: row.newsSlug,
    parentId: row.parentId ?? null,
    authorName: row.authorName,
    authorOrigin: row.authorOrigin ?? undefined,
    content: row.content,
    createdAt: row.createdAt.toISOString(),
  }))
}

export async function getAllNewsComments(): Promise<NewsCommentRecord[]> {
  await ensureDatabaseReady()
  const [rows, articles] = await Promise.all([
    db.select().from(newsComments).orderBy(desc(newsComments.createdAt)),
    db.select({ slug: news.slug, title: news.title }).from(news),
  ])

  const titleBySlug = new Map(articles.map((a) => [a.slug, a.title]))

  return rows.map((row) => ({
    id: row.id,
    newsSlug: row.newsSlug,
    parentId: row.parentId ?? null,
    authorName: row.authorName,
    authorOrigin: row.authorOrigin ?? undefined,
    content: row.content,
    createdAt: row.createdAt.toISOString(),
    articleTitle: titleBySlug.get(row.newsSlug) ?? row.newsSlug,
  }))
}

export async function getNewsLikesBySlug(slug: string): Promise<number> {
  await ensureDatabaseReady()
  const rows = await db
    .select({ likes: newsEngagement.likes })
    .from(newsEngagement)
    .where(eq(newsEngagement.newsSlug, slug))
    .limit(1)

  return rows[0]?.likes ?? 0
}

export async function getGuestbookNotes(): Promise<GuestbookNoteRecord[]> {
  await ensureDatabaseReady()
  const rows = await db
    .select()
    .from(guestbookNotes)
    .orderBy(desc(guestbookNotes.createdAt))

  return rows.map((row, index) => {
    // Deterministic scattered fallback coordinates for older rows
    const col = index % 3
    const rowIdx = Math.floor(index / 3)
    const defaultX = 10 + col * 28 + ((index * 7) % 8)
    const defaultY = 12 + (rowIdx % 3) * 26 + ((index * 5) % 8)

    const payload = parseGuestbookPayload(row.drawingJson)

    return {
      id: row.id,
      authorName: row.authorName,
      message: row.message,
      strokes: payload.strokes,
      color: GUESTBOOK_COLOR_KEYS.includes(row.color as GuestbookNoteColor)
        ? (row.color as GuestbookNoteColor)
        : "cream",
      style: payload.style,
      shape: payload.shape,
      stamp: payload.stamp,
      rotation: row.rotation,
      posX: typeof row.posX === "number" ? row.posX : defaultX,
      posY: typeof row.posY === "number" ? row.posY : defaultY,
      likes: row.likes,
      createdAt: row.createdAt.toISOString(),
    }
  })
}

export async function getAgendas(): Promise<CmsAgendaRecord[]> {
  await ensureDatabaseReady()
  const rows = await db
    .select()
    .from(agendas)
    .orderBy(asc(agendas.sortOrder), desc(agendas.createdAt))

  return rows.map((row) => ({
    id: row.id,
    day: row.day,
    month: row.month,
    title: row.title,
    location: row.location,
    status: row.status,
    sortOrder: row.sortOrder,
  }))
}

export async function getGalleryItems(): Promise<CmsGalleryRecord[]> {
  await ensureDatabaseReady()
  const rows = await db
    .select()
    .from(galleryItems)
    .orderBy(asc(galleryItems.sortOrder), desc(galleryItems.createdAt))

  return rows.map((row) => ({
    id: row.id,
    category: row.category as Exclude<GalleryFilterKey, "all">,
    wide: row.wide,
    image: row.image,
    title: row.title,
    location: row.location,
    date: row.date,
    meta: row.meta,
    desc: row.desc,
    sortOrder: row.sortOrder,
  }))
}

export async function getProgramDivisions(): Promise<ProgramDivision[]> {
  await ensureDatabaseReady()
  const [divisionRows, entryRows] = await Promise.all([
    db
      .select()
      .from(programDivisions)
      .orderBy(asc(programDivisions.sortOrder), asc(programDivisions.num)),
    db
      .select()
      .from(programEntries)
      .orderBy(asc(programEntries.sortOrder), asc(programEntries.no)),
  ])

  const entriesByDivision = new Map<string, ProgramDivision["items"]>()
  for (const row of entryRows) {
    const list = entriesByDivision.get(row.divisionId) ?? []
    list.push({
      id: row.id,
      no: row.no,
      title: row.title,
      objective: row.objective,
      target: row.target,
      timeline: row.timeline,
    })
    entriesByDivision.set(row.divisionId, list)
  }

  return divisionRows.map((div) => ({
    id: div.id,
    num: div.num,
    name: div.name,
    shortName: div.shortName,
    wakilKetuaRole: div.wakilKetuaRole,
    wakilKetuaName: div.wakilKetuaName,
    koordinatorName: div.koordinatorName,
    policy: div.policy,
    image: div.image,
    items: entriesByDivision.get(div.id) ?? [],
  }))
}

export async function getOrgPeople(): Promise<OrgPerson[]> {
  await ensureDatabaseReady()
  const rows = await db
    .select()
    .from(orgPeople)
    .orderBy(asc(orgPeople.sortOrder), asc(orgPeople.name))

  return rows.map((row) => ({
    id: row.id,
    initials: getInitials(row.name),
    name: row.name,
    role: row.role,
    division: row.division,
    tier: row.tier as OrgTier,
    tierLabel: row.tierLabel,
    tint: row.tint as OrgPerson["tint"],
    period: row.period,
    district: row.district,
    focus: row.focus,
    bio: row.bio,
    responsibilities: safeParseJson<string[]>(row.responsibilitiesJson, []),
    programs: safeParseJson<string[]>(row.programsJson, []),
    email: row.email ?? undefined,
    schedule: row.schedule ?? undefined,
    parentId: row.parentId ?? null,
  }))
}

export async function getSiteSettings(): Promise<SiteContentSettings> {
  await ensureDatabaseReady()
  const rows = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, "site_content"))
    .limit(1)

  if (!rows[0]) return DEFAULT_SITE_SETTINGS

  const parsed = safeParseJson<Partial<SiteContentSettings>>(
    rows[0].valueJson,
    {}
  )
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...parsed,
    beraksi:
      Array.isArray(parsed.beraksi) && parsed.beraksi.length > 0
        ? parsed.beraksi
        : DEFAULT_SITE_SETTINGS.beraksi,
    metrics:
      Array.isArray(parsed.metrics) && parsed.metrics.length > 0
        ? parsed.metrics
        : DEFAULT_SITE_SETTINGS.metrics,
    socialLinks:
      Array.isArray(parsed.socialLinks) && parsed.socialLinks.length > 0
        ? parsed.socialLinks
        : DEFAULT_SITE_SETTINGS.socialLinks,
  }
}

export async function getMediaLibrary(): Promise<CmsMediaMeta[]> {
  await ensureDatabaseReady()
  const rows = await db
    .select({
      id: mediaAssets.id,
      filename: mediaAssets.filename,
      mimeType: mediaAssets.mimeType,
      size: mediaAssets.size,
      alt: mediaAssets.alt,
      uploadedBy: mediaAssets.uploadedBy,
      createdAt: mediaAssets.createdAt,
    })
    .from(mediaAssets)
    .orderBy(desc(mediaAssets.createdAt))

  return rows.map((row) => ({
    id: row.id,
    filename: row.filename,
    mimeType: row.mimeType,
    size: row.size,
    alt: row.alt,
    url: `/api/media/${row.id}`,
    uploadedBy: row.uploadedBy,
    createdAt: row.createdAt.toISOString(),
  }))
}

export async function getSubmissions(): Promise<CmsSubmissionRecord[]> {
  await ensureDatabaseReady()
  const rows = await db
    .select()
    .from(submissions)
    .orderBy(desc(submissions.createdAt))

  return rows.map((row) => ({
    id: row.id,
    type: row.type === "gabung" ? "gabung" : "kontak",
    nama: row.nama,
    kecamatan: row.kecamatan,
    kontak: row.kontak,
    topik: row.topik,
    pesan: row.pesan,
    status:
      row.status === "dibaca" || row.status === "selesai" ? row.status : "baru",
    createdAt: row.createdAt.toISOString(),
  }))
}

export async function getCmsUsers(): Promise<CmsUserRecord[]> {
  await ensureDatabaseReady()
  const rows = await db
    .select({
      id: userTable.id,
      name: userTable.name,
      email: userTable.email,
      role: userTable.role,
      createdAt: userTable.createdAt,
    })
    .from(userTable)
    .orderBy(desc(userTable.createdAt))

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    role: (row.role === "admin" || row.role === "editor"
      ? row.role
      : "user") as CmsRole,
    createdAt: row.createdAt.toISOString(),
  }))
}

export async function getLocalUnits(): Promise<CmsLocalUnitRecord[]> {
  await ensureDatabaseReady()
  const rows = await db
    .select()
    .from(localUnits)
    .orderBy(asc(localUnits.sortOrder), asc(localUnits.name))

  return rows.map((row) => ({
    id: row.id,
    category: (row.category === "komisariat" ||
    row.category === "peradah-desa" ||
    row.category === "stt"
      ? row.category
      : "stt") as LocalUnitCategory,
    name: row.name,
    kecamatan: row.kecamatan,
    desa: row.desa ?? undefined,
    period: row.period,
    logo: row.logo,
    summary: row.summary ?? undefined,
    secretariat: row.secretariat ?? undefined,
    officers: safeParseJson<LocalUnitOfficer[]>(row.officersJson, []),
    sortOrder: row.sortOrder,
  }))
}

export async function getDashboardBootstrapData(options?: {
  includeUsers?: boolean
}): Promise<DashboardBootstrapPayload> {
  const { isRemote } = getTursoConfig()
  const [
    allNews,
    allAgendas,
    allGallery,
    allPrograms,
    allPengurus,
    allLocalUnits,
    settings,
    media,
    allSubmissions,
    allComments,
    allGuestbook,
    users,
  ] = await Promise.all([
    getAllNews({ includeDrafts: true }),
    getAgendas(),
    getGalleryItems(),
    getProgramDivisions(),
    getOrgPeople(),
    getLocalUnits(),
    getSiteSettings(),
    getMediaLibrary(),
    getSubmissions(),
    getAllNewsComments(),
    getGuestbookNotes(),
    options?.includeUsers ? getCmsUsers() : Promise.resolve([]),
  ])

  return {
    databaseMode: isRemote ? "turso" : "local",
    news: allNews,
    agendas: allAgendas,
    gallery: allGallery,
    programDivisions: allPrograms,
    pengurus: allPengurus,
    localUnits: allLocalUnits,
    settings,
    media,
    submissions: allSubmissions,
    comments: allComments,
    guestbook: allGuestbook,
    users,
  }
}
