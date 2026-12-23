import type { Metadata, Viewport } from "next"
import {
  Caveat,
  Cormorant_Garamond,
  Geist_Mono,
  Noto_Serif_Balinese,
} from "next/font/google"
import localFont from "next/font/local"

import { ThemeProvider } from "@/components/theme-provider"
import { SOCIAL_LINKS } from "@/lib/peradah-data"
import { getSiteUrl, resolveAbsoluteUrl } from "@/lib/site-url"
import { cn } from "@/lib/utils"
import "./globals.css"

const alloSans = localFont({
  src: "./fonts/AlloVariableFriendly.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-sans",
})

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
})

const notoBalinese = Noto_Serif_Balinese({
  subsets: ["balinese"],
  weight: "400",
  display: "swap",
  variable: "--font-balinese",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const caveatHandwriting = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-handwriting",
})

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "Peradah Mamuju — BERAKSI · Pemuda Hindu Kabupaten Mamuju",
    template: "%s",
  },
  description:
    "DPK Peradah Indonesia Kabupaten Mamuju — BERAKSI (BERkarakter, Aktif, Kolaboratif, Solutif, Inspiratif). Panca Nayakarana sebagai Jiwa Pergerakan, Panca Bina sebagai Arah Perjuangan.",
  keywords: [
    "Peradah Mamuju",
    "DPK Peradah Indonesia Kabupaten Mamuju",
    "Pemuda Hindu Mamuju",
    "Pemuda Hindu Sulawesi Barat",
    "Peradah Indonesia",
    "BERAKSI",
    "Panca Nayakarana",
    "Panca Bina",
    "Berita Pemuda Hindu Mamuju",
  ],
  authors: [{ name: "DPK Peradah Indonesia Kabupaten Mamuju" }],
  creator: "DPK Peradah Indonesia Kabupaten Mamuju",
  publisher: "DPK Peradah Indonesia Kabupaten Mamuju",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "DPK Peradah Indonesia Kabupaten Mamuju",
    title: "Peradah Mamuju — BERAKSI · Pemuda Hindu Kabupaten Mamuju",
    description:
      "DPK Peradah Indonesia Kabupaten Mamuju — BERAKSI (BERkarakter, Aktif, Kolaboratif, Solutif, Inspiratif).",
    images: [
      {
        url: "/assets/hero-horizon.jpg",
        width: 1200,
        height: 630,
        alt: "DPK Peradah Indonesia Kabupaten Mamuju",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Peradah Mamuju — BERAKSI · Pemuda Hindu Kabupaten Mamuju",
    description:
      "DPK Peradah Indonesia Kabupaten Mamuju — BERAKSI (BERkarakter, Aktif, Kolaboratif, Solutif, Inspiratif).",
    images: ["/assets/hero-horizon.jpg"],
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#120505" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const siteUrl = getSiteUrl()
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl.origin}/#organization`,
        name: "DPK Peradah Indonesia Kabupaten Mamuju",
        alternateName: "Peradah Mamuju",
        url: siteUrl.origin,
        logo: resolveAbsoluteUrl("/assets/logo-peradah.png", siteUrl),
        email: "setperadahmamuju@gmail.com",
        telephone: "+62-856-9680-9798",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Jl. Jenderal Sudirman, Kelurahan Binanga",
          addressLocality: "Mamuju",
          addressRegion: "Sulawesi Barat",
          postalCode: "91511",
          addressCountry: "ID",
        },
        sameAs: SOCIAL_LINKS.filter((s) => s.id !== "whatsapp").map(
          (s) => s.href
        ),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl.origin}/#website`,
        url: siteUrl.origin,
        name: "DPK Peradah Indonesia Kabupaten Mamuju",
        inLanguage: "id-ID",
        publisher: {
          "@id": `${siteUrl.origin}/#organization`,
        },
      },
    ],
  }

  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        alloSans.variable,
        cormorantGaramond.variable,
        notoBalinese.variable,
        fontMono.variable,
        caveatHandwriting.variable,
        "font-sans"
      )}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
