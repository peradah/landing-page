import { defineConfig } from "drizzle-kit"

const url = process.env.TURSO_DATABASE_URL ?? "file:./data/peradah.db"
const authToken = process.env.TURSO_AUTH_TOKEN
const isRemote = url.startsWith("libsql://") || url.startsWith("https://")

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: isRemote ? "turso" : "sqlite",
  dbCredentials: isRemote
    ? {
        url,
        authToken,
      }
    : {
        url,
      },
})
