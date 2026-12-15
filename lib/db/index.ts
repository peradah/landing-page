import fs from "node:fs"
import path from "node:path"
import { createClient, type Client } from "@libsql/client"
import { drizzle } from "drizzle-orm/libsql"

import * as schema from "@/lib/db/schema"

export function getTursoConfig() {
  const url = process.env.TURSO_DATABASE_URL?.trim() || "file:./data/peradah.db"
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined
  const isRemote = url.startsWith("libsql://") || url.startsWith("https://")
  return { url, authToken, isRemote }
}

function ensureLocalDbDir(url: string) {
  if (!url.startsWith("file:")) return
  const filePath = url.slice("file:".length)
  if (filePath === ":memory:" || !filePath) return
  const dir = path.dirname(
    path.resolve(/*turbopackIgnore: true*/ process.cwd(), filePath)
  )
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

const globalForDb = globalThis as unknown as {
  __peradahLibsqlClient?: Client
}

function createLibsqlClient(): Client {
  const { url, authToken } = getTursoConfig()
  ensureLocalDbDir(url)
  return createClient({
    url,
    authToken,
  })
}

export const libsqlClient: Client =
  globalForDb.__peradahLibsqlClient ?? createLibsqlClient()

if (process.env.NODE_ENV !== "production") {
  globalForDb.__peradahLibsqlClient = libsqlClient
}

export const db = drizzle(libsqlClient, { schema })
