const FALLBACK_SITE_URL = "https://peradahmamuju.org"

export function getSiteUrl(): URL {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.BETTER_AUTH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    FALLBACK_SITE_URL,
  ]

  for (const raw of candidates) {
    if (!raw) continue
    const trimmed = raw.trim()
    if (!trimmed) continue
    try {
      const parsed = new URL(trimmed)
      if (
        process.env.NODE_ENV === "production" &&
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
      ) {
        continue
      }
      return parsed
    } catch {
      continue
    }
  }

  return new URL(FALLBACK_SITE_URL)
}

export function resolveAbsoluteUrl(pathOrUrl: string, base: URL = getSiteUrl()): string {
  const trimmed = pathOrUrl.trim()
  if (!trimmed) return base.toString()
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return new URL(trimmed, base).toString()
}
