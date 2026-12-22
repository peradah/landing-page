"use client"

import * as React from "react"
import { Check, Heart, MessageSquare, Share2, User } from "lucide-react"

import { playConfirmChime, playSoftTap } from "@/lib/beraksi-sound"
import { cn } from "@/lib/utils"

interface ArticleEngagementBarProps {
  slug: string
  title: string
  url: string
  excerpt?: string
  author?: string
  initialLikes: number
  initialCommentCount: number
  variant?: "top" | "bottom"
  className?: string
}

export function ArticleEngagementBar({
  slug,
  title,
  url,
  excerpt,
  author,
  initialLikes,
  initialCommentCount,
  variant = "top",
  className,
}: ArticleEngagementBarProps) {
  const [likes, setLikes] = React.useState(initialLikes)
  const [liked, setLiked] = React.useState(false)
  const [liking, setLiking] = React.useState(false)
  const [commentCount, setCommentCount] = React.useState(initialCommentCount)
  const [copied, setCopied] = React.useState(false)
  const copyTimerRef = React.useRef<number | null>(null)

  const storageKey = `peradah:liked:${slug}`
  const likeEventName = `peradah:article-like:${slug}`
  const commentEventName = `peradah:article-comment:${slug}`

  React.useEffect(() => {
    try {
      if (window.localStorage.getItem(storageKey) === "1") {
        setLiked(true)
      }
    } catch {
      // Ignore storage access errors
    }

    const onLikeSync = (event: Event) => {
      const detail = (event as CustomEvent<{ liked: boolean; likes: number }>)
        .detail
      if (!detail) return
      setLiked(detail.liked)
      setLikes(detail.likes)
    }

    const onCommentSync = (event: Event) => {
      const detail = (event as CustomEvent<{ count: number }>).detail
      if (detail && typeof detail.count === "number") {
        setCommentCount(detail.count)
      }
    }

    window.addEventListener(likeEventName, onLikeSync)
    window.addEventListener(commentEventName, onCommentSync)
    return () => {
      window.removeEventListener(likeEventName, onLikeSync)
      window.removeEventListener(commentEventName, onCommentSync)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [storageKey, likeEventName, commentEventName])

  const broadcastLike = (nextLiked: boolean, nextLikes: number) => {
    window.dispatchEvent(
      new CustomEvent(likeEventName, {
        detail: { liked: nextLiked, likes: nextLikes },
      })
    )
  }

  const handleToggleLike = async () => {
    if (liking) return
    const nextLiked = !liked
    const optimisticLikes = Math.max(0, likes + (nextLiked ? 1 : -1))

    setLiked(nextLiked)
    setLikes(optimisticLikes)
    broadcastLike(nextLiked, optimisticLikes)

    if (nextLiked) {
      playConfirmChime()
    } else {
      playSoftTap()
    }

    try {
      if (nextLiked) {
        window.localStorage.setItem(storageKey, "1")
      } else {
        window.localStorage.removeItem(storageKey)
      }
    } catch {
      // Ignore storage errors
    }

    setLiking(true)
    try {
      const res = await fetch(`/api/news/${encodeURIComponent(slug)}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: nextLiked ? "like" : "unlike" }),
      })
      const data = (await res.json().catch(() => null)) as {
        likes?: number
      } | null
      if (res.ok && typeof data?.likes === "number") {
        setLikes(data.likes)
        broadcastLike(nextLiked, data.likes)
      }
    } catch {
      // Keep optimistic state if offline
    } finally {
      setLiking(false)
    }
  }

  const handleShare = async () => {
    playSoftTap()
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title,
          text: excerpt ?? title,
          url,
        })
        return
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") {
          return
        }
      }
    }

    try {
      await navigator.clipboard?.writeText(url)
    } catch {
      // Ignore clipboard restriction
    }
    setCopied(true)
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200)
  }

  const actionPillClass =
    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-background px-3 py-1.5 text-[12.5px] font-medium text-muted-foreground transition-[border-color,background-color,color,transform] duration-150 ease-(--ease-out) hover:border-primary/40 hover:bg-secondary/75 hover:text-primary active:scale-[0.96]"

  if (variant === "bottom") {
    return (
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 border-y border-border/80 py-4",
          className
        )}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleLike}
            aria-pressed={liked}
            aria-label={liked ? "Batal suka artikel ini" : "Suka artikel ini"}
            className={cn(
              actionPillClass,
              liked &&
                "border-primary/40 bg-primary/8 text-primary hover:bg-primary/12"
            )}
          >
            <Heart
              aria-hidden="true"
              className={cn("size-3.5 transition-transform", liked && "fill-current scale-110")}
            />
            <span className="tabular-nums">{likes}</span>
            <span>Suka</span>
          </button>

          <a
            href="#komentar"
            onClick={() => playSoftTap()}
            className={actionPillClass}
            aria-label="Lihat komentar pembaca"
          >
            <MessageSquare aria-hidden="true" className="size-3.5" />
            <span className="tabular-nums">{commentCount}</span>
            <span>Komentar</span>
          </a>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className={cn(
            actionPillClass,
            copied && "border-primary/40 bg-primary/8 text-primary"
          )}
          aria-label="Bagikan artikel ini"
        >
          {copied ? (
            <>
              <Check aria-hidden="true" className="size-3.5 text-primary" />
              <span>Tautan tersalin</span>
            </>
          ) : (
            <>
              <Share2 aria-hidden="true" className="size-3.5" />
              <span>Bagikan artikel ini</span>
            </>
          )}
        </button>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-y border-border/75 py-3",
        className
      )}
    >
      {author && (
        <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <User aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
          <span className="[overflow-wrap:anywhere]">{author}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleToggleLike}
          aria-pressed={liked}
          aria-label={liked ? "Batal suka artikel ini" : "Suka artikel ini"}
          className={cn(
            actionPillClass,
            "px-2.5 py-1 text-xs",
            liked &&
              "border-primary/40 bg-primary/8 text-primary hover:bg-primary/12"
          )}
        >
          <Heart
            aria-hidden="true"
            className={cn("size-3.5 transition-transform", liked && "fill-current scale-110")}
          />
          <span className="tabular-nums">{likes}</span>
        </button>

        <a
          href="#komentar"
          onClick={() => playSoftTap()}
          className={cn(actionPillClass, "px-2.5 py-1 text-xs")}
          aria-label="Loncat ke komentar pembaca"
        >
          <MessageSquare aria-hidden="true" className="size-3.5" />
          <span className="tabular-nums">{commentCount}</span>
        </a>

        <button
          type="button"
          onClick={handleShare}
          className={cn(
            actionPillClass,
            "px-2.5 py-1 text-xs",
            copied && "border-primary/40 bg-primary/8 text-primary"
          )}
          aria-label="Bagikan artikel"
        >
          {copied ? (
            <>
              <Check aria-hidden="true" className="size-3.5 text-primary" />
              <span>Tersalin</span>
            </>
          ) : (
            <>
              <Share2 aria-hidden="true" className="size-3.5" />
              <span>Bagikan</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
