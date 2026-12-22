import type { Metadata, Viewport } from "next"
import {
  Cormorant_Garamond,
  Geist_Mono,
  Noto_Serif_Balinese,
} from "next/font/google"
import localFont from "next/font/local"

import { ThemeProvider } from "@/components/theme-provider"
import { getSiteUrl } from "@/lib/site-url"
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

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: "Peradah Mamuju — BERAKSI · Pemuda Hindu Kabupaten Mamuju",
  description:
    "DPK Peradah Indonesia Kabupaten Mamuju — BERAKSI (BERkarakter, Aktif, Kolaboratif, Solutif, Inspiratif). Panca Nayakarana sebagai Jiwa Pergerakan, Panca Bina sebagai Arah Perjuangan.",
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
        "font-sans"
      )}
    >
      <body>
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
