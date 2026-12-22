import type { MetadataRoute } from "next"

import { getSiteUrl, resolveAbsoluteUrl } from "@/lib/site-url"

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl()

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/dashboard/", "/api/cms/", "/api/auth/"],
      },
    ],
    sitemap: resolveAbsoluteUrl("/sitemap.xml", siteUrl),
    host: siteUrl.origin,
  }
}
