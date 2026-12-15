import { ensureDatabaseReady } from "@/lib/db/bootstrap"
import { getTursoConfig } from "@/lib/db"

async function main() {
  const { url, isRemote } = getTursoConfig()
  console.log(`Bootstrapping Peradah Mamuju database (${isRemote ? "Turso Remote" : "Local libSQL"}: ${url})...`)
  await ensureDatabaseReady()
  console.log("Database schema and initial CMS content are ready.")
  process.exit(0)
}

main().catch((err) => {
  console.error("Failed to seed database:", err)
  process.exit(1)
})
