import { Heart, MessageSquare } from "lucide-react"

import { cn } from "@/lib/utils"

interface NewsCardStatsProps {
  likesCount?: number
  commentsCount?: number
  className?: string
}

export function NewsCardStats({
  likesCount = 0,
  commentsCount = 0,
  className,
}: NewsCardStatsProps) {
  const hasLikes = likesCount > 0
  const hasComments = commentsCount > 0

  if (!hasLikes && !hasComments) return null

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 text-[11.5px] font-medium text-muted-foreground tabular-nums",
        className
      )}
    >
      {hasLikes && (
        <span
          className="inline-flex items-center gap-1"
          aria-label={`${likesCount} suka`}
        >
          <Heart aria-hidden="true" className="size-3.5 text-primary/80" />
          <span>{likesCount}</span>
        </span>
      )}
      {hasComments && (
        <span
          className="inline-flex items-center gap-1"
          aria-label={`${commentsCount} komentar`}
        >
          <MessageSquare aria-hidden="true" className="size-3.5" />
          <span>{commentsCount}</span>
        </span>
      )}
    </span>
  )
}
