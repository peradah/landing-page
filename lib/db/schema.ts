import { blob, integer, sqliteTable, text } from "drizzle-orm/sqlite-core"

// ============================================================================
// Better Auth core tables (SQLite / libSQL)
// ============================================================================

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .notNull()
    .default(false),
  image: text("image"),
  role: text("role").notNull().default("user"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
})

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", {
    mode: "timestamp_ms",
  }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", {
    mode: "timestamp_ms",
  }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
})

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }),
})

// ============================================================================
// Peradah Mamuju CMS tables
// ============================================================================

export const news = sqliteTable("news", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(),
  date: text("date").notNull(),
  readTime: text("read_time").notNull(),
  author: text("author").notNull(),
  location: text("location").notNull(),
  image: text("image").notNull(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  quote: text("quote"),
  bodyJson: text("body_json").notNull(),
  published: integer("published", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
})

export const agendas = sqliteTable("agendas", {
  id: text("id").primaryKey(),
  day: text("day").notNull(),
  month: text("month").notNull(),
  title: text("title").notNull(),
  location: text("location").notNull(),
  status: text("status").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
})

export const galleryItems = sqliteTable("gallery_items", {
  id: text("id").primaryKey(),
  category: text("category").notNull(),
  wide: integer("wide", { mode: "boolean" }).notNull().default(false),
  image: text("image").notNull(),
  title: text("title").notNull(),
  location: text("location").notNull(),
  date: text("date").notNull(),
  meta: text("meta").notNull(),
  desc: text("desc").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
})

export const programDivisions = sqliteTable("program_divisions", {
  id: text("id").primaryKey(),
  num: text("num").notNull(),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  wakilKetuaRole: text("wakil_ketua_role").notNull(),
  wakilKetuaName: text("wakil_ketua_name").notNull(),
  koordinatorName: text("koordinator_name").notNull(),
  policy: text("policy").notNull(),
  image: text("image").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
})

export const programEntries = sqliteTable("program_entries", {
  id: text("id").primaryKey(),
  divisionId: text("division_id")
    .notNull()
    .references(() => programDivisions.id, { onDelete: "cascade" }),
  no: integer("no").notNull(),
  title: text("title").notNull(),
  objective: text("objective").notNull(),
  target: text("target").notNull(),
  timeline: text("timeline").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
})

export const orgPeople = sqliteTable("org_people", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  division: text("division").notNull(),
  tier: text("tier").notNull(),
  tierLabel: text("tier_label").notNull(),
  tint: text("tint").notNull().default("tint-crimson"),
  period: text("period").notNull().default("2026–2029"),
  district: text("district").notNull().default("Kabupaten Mamuju"),
  focus: text("focus").notNull(),
  bio: text("bio").notNull(),
  responsibilitiesJson: text("responsibilities_json").notNull(),
  programsJson: text("programs_json").notNull(),
  email: text("email"),
  schedule: text("schedule"),
  parentId: text("parent_id"),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
})

export const siteSettings = sqliteTable("site_settings", {
  key: text("key").primaryKey(),
  valueJson: text("value_json").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
})

export const mediaAssets = sqliteTable("media_assets", {
  id: text("id").primaryKey(),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  data: blob("data", { mode: "buffer" }).notNull(),
  alt: text("alt").notNull().default(""),
  uploadedBy: text("uploaded_by"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
})

export const submissions = sqliteTable("submissions", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  nama: text("nama").notNull(),
  kecamatan: text("kecamatan").notNull(),
  kontak: text("kontak").notNull(),
  topik: text("topik").notNull(),
  pesan: text("pesan").notNull(),
  status: text("status").notNull().default("baru"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
})

export const localUnits = sqliteTable("local_units", {
  id: text("id").primaryKey(),
  category: text("category").notNull(),
  name: text("name").notNull(),
  kecamatan: text("kecamatan").notNull(),
  desa: text("desa"),
  period: text("period").notNull().default("2026–2029"),
  logo: text("logo").notNull(),
  summary: text("summary"),
  secretariat: text("secretariat"),
  officersJson: text("officers_json").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
})

export const newsComments = sqliteTable("news_comments", {
  id: text("id").primaryKey(),
  newsSlug: text("news_slug").notNull(),
  parentId: text("parent_id"),
  authorName: text("author_name").notNull(),
  authorOrigin: text("author_origin"),
  content: text("content").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
})

export const newsEngagement = sqliteTable("news_engagement", {
  newsSlug: text("news_slug").primaryKey(),
  likes: integer("likes").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
})

export const guestbookNotes = sqliteTable("guestbook_notes", {
  id: text("id").primaryKey(),
  authorName: text("author_name").notNull(),
  message: text("message").notNull().default(""),
  drawingJson: text("drawing_json"),
  color: text("color").notNull().default("cream"),
  rotation: integer("rotation").notNull().default(0),
  posX: integer("pos_x"),
  posY: integer("pos_y"),
  likes: integer("likes").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
})
