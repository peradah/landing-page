"use client"

import * as React from "react"
import Link from "next/link"
import { ExternalLink, Heart, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useConfirm } from "@/components/ui/confirm-dialog"
import type { GuestbookNoteRecord } from "@/lib/cms/types"
import {
  GUESTBOOK_CANVAS_HEIGHT,
  GUESTBOOK_CANVAS_WIDTH,
  GUESTBOOK_PAPER_THEMES,
  strokesToSvgPath,
} from "@/lib/guestbook"

interface GuestbookManagerProps {
  items: GuestbookNoteRecord[]
  onItemsChange: (next: GuestbookNoteRecord[]) => void
}

export function GuestbookManager({
  items,
  onItemsChange,
}: GuestbookManagerProps) {
  const confirm = useConfirm()

  const handleDelete = async (item: GuestbookNoteRecord) => {
    const ok = await confirm({
      title: "Hapus catatan buku tamu?",
      description: `Catatan dari ${item.authorName} akan dihapus permanen dari Dinding Jejak.`,
      confirmLabel: "Hapus Catatan",
    })
    if (!ok) return

    const res = await fetch(`/api/guestbook/${encodeURIComponent(item.id)}`, {
      method: "DELETE",
    })
    const json = (await res.json().catch(() => null)) as {
      notes?: GuestbookNoteRecord[]
    } | null
    if (res.ok && json?.notes) {
      onItemsChange(json.notes)
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-background p-10 text-center text-sm text-muted-foreground">
        Belum ada catatan di Buku Tamu. Semua sticky note dan coretan pengunjung akan tampil di sini untuk dimoderasi.
      </div>
    )
  }

  return (
    <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
      {items.map((item) => (
        <div key={item.id} className="flex flex-col gap-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                {GUESTBOOK_PAPER_THEMES[item.color]?.label ?? item.color}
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
              {item.likes > 0 && (
                <span className="inline-flex items-center gap-1 text-xs text-primary">
                  <Heart className="size-3 fill-current" />
                  {item.likes}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/buku-tamu"
                target="_blank"
                className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <span>Lihat Dinding</span>
                <ExternalLink className="size-3" />
              </Link>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                onClick={() => handleDelete(item)}
                aria-label={`Hapus catatan dari ${item.authorName}`}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>

          {item.message && (
            <p className="text-sm leading-6 whitespace-pre-line text-foreground/90">
              {item.message}
            </p>
          )}

          {item.strokes.length > 0 && (
            <div className="max-w-[260px] overflow-hidden rounded-xl border border-border bg-secondary/40 p-2">
              <svg
                viewBox={`0 0 ${GUESTBOOK_CANVAS_WIDTH} ${GUESTBOOK_CANVAS_HEIGHT}`}
                aria-label={`Coretan dari ${item.authorName}`}
                className="block aspect-[16/9] w-full"
              >
                {item.strokes.map((stroke, idx) => (
                  <path
                    key={idx}
                    d={strokesToSvgPath(stroke.points)}
                    fill="none"
                    stroke={stroke.color}
                    strokeWidth={stroke.width}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </svg>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
