import { eq, inArray } from "drizzle-orm"

import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/types"
import { db, libsqlClient } from "@/lib/db"
import {
  agendas,
  galleryItems,
  localUnits,
  news,
  orgPeople,
  programDivisions,
  programEntries,
  siteSettings,
} from "@/lib/db/schema"
import {
  DEFAULT_LOCAL_UNITS,
  LEGACY_PLACEHOLDER_UNIT_IDS,
} from "@/lib/jejaring-data"
import { AGENDAS, GALLERY, NEWS } from "@/lib/peradah-data"
import { ALL_ORG_PEOPLE } from "@/lib/pengurus-tree-data"
import { PROGRAM_DIVISIONS } from "@/lib/program-data"

const DDL_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS user (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    email_verified INTEGER NOT NULL DEFAULT 0,
    image TEXT,
    role TEXT NOT NULL DEFAULT 'user',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS session (
    id TEXT PRIMARY KEY NOT NULL,
    expires_at INTEGER NOT NULL,
    token TEXT NOT NULL UNIQUE,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS account (
    id TEXT PRIMARY KEY NOT NULL,
    account_id TEXT NOT NULL,
    provider_id TEXT NOT NULL,
    user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
    access_token TEXT,
    refresh_token TEXT,
    id_token TEXT,
    access_token_expires_at INTEGER,
    refresh_token_expires_at INTEGER,
    scope TEXT,
    password TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS verification (
    id TEXT PRIMARY KEY NOT NULL,
    identifier TEXT NOT NULL,
    value TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at INTEGER,
    updated_at INTEGER
  )`,
  `CREATE TABLE IF NOT EXISTS news (
    id TEXT PRIMARY KEY NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    read_time TEXT NOT NULL,
    author TEXT NOT NULL,
    location TEXT NOT NULL,
    image TEXT NOT NULL,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    quote TEXT,
    body_json TEXT NOT NULL,
    published INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS agendas (
    id TEXT PRIMARY KEY NOT NULL,
    day TEXT NOT NULL,
    month TEXT NOT NULL,
    title TEXT NOT NULL,
    location TEXT NOT NULL,
    status TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS gallery_items (
    id TEXT PRIMARY KEY NOT NULL,
    category TEXT NOT NULL,
    wide INTEGER NOT NULL DEFAULT 0,
    image TEXT NOT NULL,
    title TEXT NOT NULL,
    location TEXT NOT NULL,
    date TEXT NOT NULL,
    meta TEXT NOT NULL,
    desc TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS program_divisions (
    id TEXT PRIMARY KEY NOT NULL,
    num TEXT NOT NULL,
    name TEXT NOT NULL,
    short_name TEXT NOT NULL,
    wakil_ketua_role TEXT NOT NULL,
    wakil_ketua_name TEXT NOT NULL,
    koordinator_name TEXT NOT NULL,
    policy TEXT NOT NULL,
    image TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS program_entries (
    id TEXT PRIMARY KEY NOT NULL,
    division_id TEXT NOT NULL REFERENCES program_divisions(id) ON DELETE CASCADE,
    no INTEGER NOT NULL,
    title TEXT NOT NULL,
    objective TEXT NOT NULL,
    target TEXT NOT NULL,
    timeline TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS org_people (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    division TEXT NOT NULL,
    tier TEXT NOT NULL,
    tier_label TEXT NOT NULL,
    tint TEXT NOT NULL DEFAULT 'tint-crimson',
    period TEXT NOT NULL DEFAULT '2026–2029',
    district TEXT NOT NULL DEFAULT 'Kabupaten Mamuju',
    focus TEXT NOT NULL,
    bio TEXT NOT NULL,
    responsibilities_json TEXT NOT NULL,
    programs_json TEXT NOT NULL,
    email TEXT,
    schedule TEXT,
    parent_id TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY NOT NULL,
    value_json TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS media_assets (
    id TEXT PRIMARY KEY NOT NULL,
    filename TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size INTEGER NOT NULL,
    data BLOB NOT NULL,
    alt TEXT NOT NULL DEFAULT '',
    uploaded_by TEXT,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY NOT NULL,
    type TEXT NOT NULL,
    nama TEXT NOT NULL,
    kecamatan TEXT NOT NULL,
    kontak TEXT NOT NULL,
    topik TEXT NOT NULL,
    pesan TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'baru',
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS local_units (
    id TEXT PRIMARY KEY NOT NULL,
    category TEXT NOT NULL,
    name TEXT NOT NULL,
    kecamatan TEXT NOT NULL,
    desa TEXT,
    period TEXT NOT NULL DEFAULT '2026–2029',
    logo TEXT NOT NULL,
    summary TEXT,
    secretariat TEXT,
    officers_json TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS news_comments (
    id TEXT PRIMARY KEY NOT NULL,
    news_slug TEXT NOT NULL,
    parent_id TEXT,
    author_name TEXT NOT NULL,
    author_origin TEXT,
    content TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_news_comments_slug ON news_comments (news_slug, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS news_engagement (
    news_slug TEXT PRIMARY KEY NOT NULL,
    likes INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS guestbook_notes (
    id TEXT PRIMARY KEY NOT NULL,
    author_name TEXT NOT NULL,
    message TEXT NOT NULL DEFAULT '',
    drawing_json TEXT,
    color TEXT NOT NULL DEFAULT 'cream',
    rotation INTEGER NOT NULL DEFAULT 0,
    pos_x INTEGER,
    pos_y INTEGER,
    likes INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_guestbook_created ON guestbook_notes (created_at DESC)`,
]

const SEED_MARKER_KEY = "__cms_seeded_v1"
const LOCAL_UNITS_SEED_MARKER_KEY = "__cms_local_units_seeded_v2"
const CONTACT_SOCIAL_SEED_MARKER_KEY = "__cms_contact_social_updated_v3"
const BOOTSTRAP_VERSION = 8

const globalForBootstrap = globalThis as unknown as {
  __peradahBootstrapPromise?: Promise<void>
  __peradahBootstrapVersion?: number
}

async function runBootstrap() {
  for (const sql of DDL_STATEMENTS) {
    await libsqlClient.execute(sql)
  }

  // Ensure parent_id column exists on pre-existing news_comments tables
  const commentCols = await libsqlClient.execute(
    "PRAGMA table_info(news_comments)"
  )
  const hasParentId = commentCols.rows.some((row) => row.name === "parent_id")
  if (!hasParentId) {
    await libsqlClient.execute(
      "ALTER TABLE news_comments ADD COLUMN parent_id TEXT"
    )
  }

  // Ensure pos_x / pos_y columns exist on pre-existing guestbook_notes tables
  const guestbookCols = await libsqlClient.execute(
    "PRAGMA table_info(guestbook_notes)"
  )
  const hasPosX = guestbookCols.rows.some((row) => row.name === "pos_x")
  if (!hasPosX) {
    await libsqlClient.execute(
      "ALTER TABLE guestbook_notes ADD COLUMN pos_x INTEGER"
    )
  }
  const hasPosY = guestbookCols.rows.some((row) => row.name === "pos_y")
  if (!hasPosY) {
    await libsqlClient.execute(
      "ALTER TABLE guestbook_notes ADD COLUMN pos_y INTEGER"
    )
  }

  const existingMarker = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, SEED_MARKER_KEY))
    .limit(1)

  if (existingMarker.length === 0) {
    const now = new Date()

    await db
      .insert(news)
      .values(
        NEWS.map((item, idx) => ({
          id: item.id,
          slug: item.slug,
          category: item.category,
          date: item.date,
          readTime: item.readTime,
          author: item.author,
          location: item.location,
          image: item.image,
          title: item.title,
          excerpt: item.excerpt,
          quote: item.quote ?? null,
          bodyJson: JSON.stringify(item.body),
          published: true,
          sortOrder: idx,
          createdAt: now,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing()

    await db
      .insert(agendas)
      .values(
        AGENDAS.map((item, idx) => ({
          id: item.id,
          day: item.day,
          month: item.month,
          title: item.title,
          location: item.location,
          status: item.status,
          sortOrder: idx,
          createdAt: now,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing()

    await db
      .insert(galleryItems)
      .values(
        GALLERY.map((item, idx) => ({
          id: item.id,
          category: item.category,
          wide: item.wide,
          image: item.image,
          title: item.title,
          location: item.location,
          date: item.date,
          meta: item.meta,
          desc: item.desc,
          sortOrder: idx,
          createdAt: now,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing()

    await db
      .insert(programDivisions)
      .values(
        PROGRAM_DIVISIONS.map((div, idx) => ({
          id: div.id,
          num: div.num,
          name: div.name,
          shortName: div.shortName,
          wakilKetuaRole: div.wakilKetuaRole,
          wakilKetuaName: div.wakilKetuaName,
          koordinatorName: div.koordinatorName,
          policy: div.policy,
          image: div.image,
          sortOrder: idx,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing()

    const allProgramRows = PROGRAM_DIVISIONS.flatMap((div) =>
      div.items.map((item, idx) => ({
        id: item.id,
        divisionId: div.id,
        no: item.no,
        title: item.title,
        objective: item.objective,
        target: item.target,
        timeline: item.timeline,
        sortOrder: idx,
        updatedAt: now,
      }))
    )

    if (allProgramRows.length > 0) {
      await db.insert(programEntries).values(allProgramRows).onConflictDoNothing()
    }

    await db
      .insert(orgPeople)
      .values(
        ALL_ORG_PEOPLE.map((person, idx) => ({
          id: person.id,
          name: person.name,
          role: person.role,
          division: person.division,
          tier: person.tier,
          tierLabel: person.tierLabel,
          tint: person.tint,
          period: person.period,
          district: person.district,
          focus: person.focus,
          bio: person.bio,
          responsibilitiesJson: JSON.stringify(person.responsibilities),
          programsJson: JSON.stringify(person.programs),
          email: person.email ?? null,
          schedule: person.schedule ?? null,
          parentId: person.parentId,
          sortOrder: idx,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing()

    await db
      .insert(siteSettings)
      .values([
        {
          key: "site_content",
          valueJson: JSON.stringify(DEFAULT_SITE_SETTINGS),
          updatedAt: now,
        },
        {
          key: SEED_MARKER_KEY,
          valueJson: JSON.stringify({ seededAt: now.toISOString() }),
          updatedAt: now,
        },
      ])
      .onConflictDoNothing()
  }

  const existingUnitsMarker = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, LOCAL_UNITS_SEED_MARKER_KEY))
    .limit(1)

  if (existingUnitsMarker.length === 0) {
    const now = new Date()
    await db
      .delete(localUnits)
      .where(inArray(localUnits.id, [...LEGACY_PLACEHOLDER_UNIT_IDS]))

    await db
      .insert(localUnits)
      .values(
        DEFAULT_LOCAL_UNITS.map((unit, idx) => ({
          id: unit.id,
          category: unit.category,
          name: unit.name,
          kecamatan: unit.kecamatan,
          desa: unit.desa ?? null,
          period: unit.period,
          logo: unit.logo,
          summary: unit.summary ?? null,
          secretariat: unit.secretariat ?? null,
          officersJson: JSON.stringify(unit.officers),
          sortOrder: idx,
          createdAt: now,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing()

    await db
      .insert(siteSettings)
      .values({
        key: LOCAL_UNITS_SEED_MARKER_KEY,
        valueJson: JSON.stringify({ seededAt: now.toISOString() }),
        updatedAt: now,
      })
      .onConflictDoNothing()
  }

  const existingContactSocialMarker = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, CONTACT_SOCIAL_SEED_MARKER_KEY))
    .limit(1)

  if (existingContactSocialMarker.length === 0) {
    const now = new Date()
    const existingContent = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, "site_content"))
      .limit(1)

    let mergedSettings = { ...DEFAULT_SITE_SETTINGS }
    if (existingContent[0]?.valueJson) {
      try {
        const parsed = JSON.parse(existingContent[0].valueJson) as Record<
          string,
          unknown
        >
        mergedSettings = {
          ...DEFAULT_SITE_SETTINGS,
          ...parsed,
          contactEmail: DEFAULT_SITE_SETTINGS.contactEmail,
          contactPhoneLabel: DEFAULT_SITE_SETTINGS.contactPhoneLabel,
          contactPhoneHref: DEFAULT_SITE_SETTINGS.contactPhoneHref,
          socialLinks: DEFAULT_SITE_SETTINGS.socialLinks,
        }
      } catch {
        mergedSettings = { ...DEFAULT_SITE_SETTINGS }
      }
    }

    await db
      .insert(siteSettings)
      .values({
        key: "site_content",
        valueJson: JSON.stringify(mergedSettings),
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: {
          valueJson: JSON.stringify(mergedSettings),
          updatedAt: now,
        },
      })

    await db
      .insert(siteSettings)
      .values({
        key: CONTACT_SOCIAL_SEED_MARKER_KEY,
        valueJson: JSON.stringify({ seededAt: now.toISOString() }),
        updatedAt: now,
      })
      .onConflictDoNothing()
  }
}

export async function ensureDatabaseReady(): Promise<void> {
  if (
    !globalForBootstrap.__peradahBootstrapPromise ||
    globalForBootstrap.__peradahBootstrapVersion !== BOOTSTRAP_VERSION
  ) {
    globalForBootstrap.__peradahBootstrapVersion = BOOTSTRAP_VERSION
    globalForBootstrap.__peradahBootstrapPromise = runBootstrap().catch(
      (err) => {
        globalForBootstrap.__peradahBootstrapPromise = undefined
        globalForBootstrap.__peradahBootstrapVersion = undefined
        throw err
      }
    )
  }
  return globalForBootstrap.__peradahBootstrapPromise
}
