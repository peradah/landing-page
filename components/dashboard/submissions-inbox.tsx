"use client"

import * as React from "react"
import { Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useConfirm } from "@/components/ui/confirm-dialog"
import type { CmsSubmissionRecord } from "@/lib/cms/types"

interface SubmissionsInboxProps {
  items: CmsSubmissionRecord[]
  onItemsChange: (next: CmsSubmissionRecord[]) => void
}

export function SubmissionsInbox({
  items,
  onItemsChange,
}: SubmissionsInboxProps) {
  const confirm = useConfirm()

  const handleStatusChange = async (
    id: string,
    status: CmsSubmissionRecord["status"]
  ) => {
    const res = await fetch(`/api/cms/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    const json = (await res.json()) as { items?: CmsSubmissionRecord[] }
    if (res.ok && json.items) {
      onItemsChange(json.items)
    }
  }

  const handleDelete = async (id: string) => {
    const ok = await confirm({
      title: "Hapus pesan masuk?",
      description:
        "Pesan ini akan dihapus permanen dari kotak masuk sekretariat.",
      confirmLabel: "Hapus Pesan",
    })
    if (!ok) return
    const res = await fetch(`/api/cms/submissions/${id}`, { method: "DELETE" })
    const json = (await res.json()) as { items?: CmsSubmissionRecord[] }
    if (res.ok && json.items) {
      onItemsChange(json.items)
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-background p-10 text-center text-sm text-muted-foreground">
        Belum ada pesan atau pendaftaran kader masuk. Formulir Kontak dan Gabung Kader di situs publik otomatis tersimpan di sini.
      </div>
    )
  }

  return (
    <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
      {items.map((item) => (
        <div key={item.id} className="flex flex-col gap-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={item.type === "gabung" ? "default" : "secondary"}>
                {item.type === "gabung" ? "Gabung Kader" : "Pesan Kontak"}
              </Badge>
              <span className="text-sm font-semibold text-foreground">
                {item.nama}
              </span>
              <span className="text-xs text-muted-foreground">
                · {item.kecamatan} · {item.kontak}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={item.status}
                onChange={(e) =>
                  handleStatusChange(
                    item.id,
                    e.target.value as CmsSubmissionRecord["status"]
                  )
                }
                className="h-7 rounded-md border border-input bg-background px-2 text-xs font-medium"
                aria-label={`Status pesan dari ${item.nama}`}
              >
                <option value="baru">Baru</option>
                <option value="dibaca">Dibaca</option>
                <option value="selesai">Selesai</option>
              </select>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                onClick={() => handleDelete(item.id)}
                aria-label={`Hapus pesan dari ${item.nama}`}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
          <div className="text-xs font-medium text-primary">{item.topik}</div>
          {item.pesan && (
            <p className="text-sm leading-6 text-foreground/85">{item.pesan}</p>
          )}
          <div className="text-[11px] text-muted-foreground">
            {new Intl.DateTimeFormat("id-ID", {
              dateStyle: "medium",
              timeStyle: "short",
            }).format(new Date(item.createdAt))}
          </div>
        </div>
      ))}
    </div>
  )
}
