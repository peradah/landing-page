"use client"

import * as React from "react"
import { Check, Link2, Share2 } from "lucide-react"

import { playSoftTap } from "@/lib/beraksi-sound"
import { cn } from "@/lib/utils"

interface ArticleShareBarProps {
  title: string
  url: string
  excerpt?: string
  compact?: boolean
  className?: string
}

export function ArticleShareBar({
  title,
  url,
  excerpt,
  compact = false,
  className,
}: ArticleShareBarProps) {
  const [copied, setCopied] = React.useState(false)
  const [canNativeShare, setCanNativeShare] = React.useState(false)
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function"
    )
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)
  const whatsappText = encodeURIComponent(`${title}\n${url}`)

  const handleCopy = async () => {
    playSoftTap()
    try {
      await navigator.clipboard?.writeText(url)
    } catch {
      // Fallback ignored in restricted environments
    }
    setCopied(true)
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    timerRef.current = window.setTimeout(() => setCopied(false), 2000)
  }

  const handleNativeShare = async () => {
    playSoftTap()
    try {
      await navigator.share({
        title,
        text: excerpt ?? title,
        url,
      })
    } catch {
      // User dismissed share sheet
    }
  }

  const pillClass =
    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border/85 bg-background px-3 py-1.5 text-[12px] font-medium text-foreground transition-[border-color,background-color,color,transform] duration-150 ease-(--ease-out) hover:border-primary/40 hover:bg-secondary/80 hover:text-primary active:scale-[0.97]"

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3",
        !compact &&
          "rounded-2xl border border-border/85 bg-secondary/35 px-4 py-3.5 sm:px-5",
        className
      )}
    >
      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <Share2 aria-hidden="true" className="size-3.5 text-primary" />
        <span>{compact ? "Bagikan" : "Bagikan Berita Ini"}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className={pillClass}
            aria-label="Bagikan berita melalui menu perangkat"
          >
            <Share2 aria-hidden="true" className="size-3.5" />
            <span>Bagikan</span>
          </button>
        )}

        <a
          href={`https://wa.me/?text=${whatsappText}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => playSoftTap()}
          className={pillClass}
          aria-label="Bagikan ke WhatsApp"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-3.5 fill-current"
          >
            <path d="M12.04 2a9.95 9.95 0 0 0-8.6 14.95L2 22l5.2-1.36A9.96 9.96 0 1 0 12.04 2zm5.82 14.12c-.25.7-1.44 1.34-1.99 1.42-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.49.22.57.34.07.12.07.72-.18 1.42z" />
          </svg>
          <span>WhatsApp</span>
        </a>

        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => playSoftTap()}
          className={pillClass}
          aria-label="Bagikan ke Facebook"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-3.5 fill-current"
          >
            <path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14c-.3-.04-1.31-.14-2.49-.14-2.47 0-4.16 1.51-4.16 4.27V9.6H7.35v3.2h2.79V21h3.36z" />
          </svg>
          <span>Facebook</span>
        </a>

        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => playSoftTap()}
          className={pillClass}
          aria-label="Bagikan ke X"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-3.5 fill-current"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          <span>X</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className={pillClass}
          aria-label="Salin tautan berita"
        >
          {copied ? (
            <>
              <Check aria-hidden="true" className="size-3.5 text-primary" />
              <span className="text-primary">Tersalin</span>
            </>
          ) : (
            <>
              <Link2 aria-hidden="true" className="size-3.5" />
              <span>Salin Tautan</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
