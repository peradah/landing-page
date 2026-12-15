import { revalidatePath } from "next/cache"

export function revalidatePublicSite(extraPaths: string[] = []) {
  const basePaths = [
    "/",
    "/profil",
    "/pengurus",
    "/program",
    "/berita",
    "/dokumentasi",
    ...extraPaths,
  ]
  const unique = new Set(basePaths)
  for (const p of unique) {
    try {
      revalidatePath(p)
    } catch {
      // Ignore outside Next.js request context (e.g. CLI scripts/tests)
    }
  }
}
