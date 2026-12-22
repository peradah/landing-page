"use client"

import * as React from "react"
import Link from "next/link"
import { ExternalLink, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useConfirm } from "@/components/ui/confirm-dialog"
import type { NewsCommentRecord } from "@/lib/cms/types"

interface CommentsManagerProps {
  items: NewsCommentRecord[]
  onItemsChange: (next: NewsCommentRecord[]) => void
}

export function CommentsManager({
  items,
  onItemsChange,
}: CommentsManagerProps) {
  const confirm = useConfirm()

  const handleDelete = async (item: NewsCommentRecord) => {
    const ok = await confirm({
      title: "Hapus komentar ini?",
      description: item.parentId
        ? `Balasan dari ${item.authorName} akan dihapus permanen.`
        : `Komentar dari ${item.authorName} beserta semua balasannya akan dihapus permanen.`,
      confirmLabel: "Hapus Komentar",
    })
    if (!ok) return

    const res = await fetch(`/api/cms/comments/${encodeURIComponent(item.id)}`, {
      method: "DELETE",
    })
    const json = (await res.json().catch(() => null)) as {
      comments?: NewsCommentRecord[]
    } | null
    if (res.ok && json?.comments) {
      onItemsChange(json.comments)
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-background p-10 text-center text-sm text-muted-foreground">
        Belum ada komentar pembaca di artikel berita. Semua komentar baru akan tampil di sini untuk dimoderasi.
      </div>
    )
  }

  return (
    <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
      {items.map((item) => (
        <div key={item.id} className="flex flex-col gap-2.5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={item.parentId ? "secondary" : "default"}>
                {item.parentId ? "Balasan" : "Komentar"}
              </Badge>
              <span className="text-sm font-semibold text-foreground">
                {item.authorName}
              </span>
              <span className="text-xs text-muted-foreground">
                ·{" "}
                {new Intl.DateTimeFormat("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(item.createdAt))}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/berita/${item.newsSlug}#komentar`}
                target="_blank"
                className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <span>Buka Berita</span>
                <ExternalLink className="size-3" />
              </Link>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                onClick={() => handleDelete(item)}
                aria-label={`Hapus komentar dari ${item.authorName}`}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>

          <div className="text-xs font-medium text-primary">
            {item.articleTitle ?? item.newsSlug}
          </div>

          <p className="text-sm leading-6 whitespace-pre-line text-foreground/85">
            {item.content}
          </p>
        </div>
      ))}
    </div>
  )
}
