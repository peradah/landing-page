import type { MetadataRoute } from "next"

import { getAllNews } from "@/lib/cms/queries"
import { getSiteUrl, resolveAbsoluteUrl } from "@/lib/site-url"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: resolveAbsoluteUrl("/", siteUrl),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: resolveAbsoluteUrl("/profil", siteUrl),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: resolveAbsoluteUrl("/program", siteUrl),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: resolveAbsoluteUrl("/pengurus", siteUrl),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: resolveAbsoluteUrl("/berita", siteUrl),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: resolveAbsoluteUrl("/dokumentasi", siteUrl),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: resolveAbsoluteUrl("/buku-tamu", siteUrl),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.75,
    },
  ]

  const articles = await getAllNews()
  const newsRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
    url: resolveAbsoluteUrl(`/berita/${article.slug}`, siteUrl),
    lastModified: article.updatedAt ? new Date(article.updatedAt) : now,
    changeFrequency: "weekly",
    priority: 0.8,
  }))

  return [...staticRoutes, ...newsRoutes]
}
