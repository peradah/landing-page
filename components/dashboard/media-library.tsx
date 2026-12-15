"use client"

import * as React from "react"
import { Check, Copy, Loader2, Trash2, Upload } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { useConfirm } from "@/components/ui/confirm-dialog"
import type { CmsMediaMeta } from "@/lib/cms/types"

interface MediaLibraryProps {
  items: CmsMediaMeta[]
  onItemsChange: (next: CmsMediaMeta[]) => void
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function MediaLibrary({ items, onItemsChange }: MediaLibraryProps) {
  const confirm = useConfirm()
  const [uploading, setUploading] = React.useState(false)
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const [feedback, setFeedback] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })
  const inputRef = React.useRef<HTMLInputElement>(null)

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ""
    if (files.length === 0) return

    setUploading(true)
    setFeedback({ kind: "idle", message: "" })
    const uploaded: CmsMediaMeta[] = []

    try {
      for (const file of files) {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("alt", file.name)
        const res = await fetch("/api/cms/media", {
          method: "POST",
          body: formData,
        })
        const json = (await res.json()) as {
          item?: CmsMediaMeta
          error?: string
        }
        if (!res.ok || !json.item) {
          setFeedback({
            kind: "error",
            message: json.error ?? `Gagal mengunggah ${file.name}.`,
          })
          continue
        }
        uploaded.push(json.item)
      }

      if (uploaded.length > 0) {
        onItemsChange([...uploaded, ...items])
        setFeedback({
          kind: "success",
          message: `${uploaded.length} gambar berhasil diunggah ke database Turso.`,
        })
      }
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (asset: CmsMediaMeta) => {
    const ok = await confirm({
      title: "Hapus gambar dari pustaka?",
      description: `"${asset.filename}" akan dihapus permanen. Tautan pada artikel atau galeri yang memakainya tidak lagi memuat gambar ini.`,
      confirmLabel: "Hapus Permanen",
    })
    if (!ok) return
    const res = await fetch(`/api/cms/media/${asset.id}`, { method: "DELETE" })
    if (res.ok) {
      onItemsChange(items.filter((i) => i.id !== asset.id))
    }
  }

  const handleCopy = async (asset: CmsMediaMeta) => {
    try {
      await navigator.clipboard.writeText(asset.url)
      setCopiedId(asset.id)
      window.setTimeout(() => setCopiedId(null), 1500)
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-secondary/40 p-5">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Unggah Gambar ke Turso
          </h3>
          <p className="text-xs text-muted-foreground">
            Mendukung JPG, PNG, WebP, AVIF, dan GIF (maks. 5 MB per berkas).
          </p>
        </div>
        <div>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            onChange={handleUpload}
            className="hidden"
          />
          <Button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Upload className="size-4" />
            )}
            {uploading ? "Mengunggah..." : "Pilih Gambar"}
          </Button>
        </div>
      </div>

      {feedback.kind !== "idle" && (
        <Alert variant={feedback.kind === "error" ? "destructive" : "default"}>
          <AlertDescription>{feedback.message}</AlertDescription>
        </Alert>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-background p-10 text-center text-sm text-muted-foreground">
          Belum ada gambar yang diunggah. Unggah gambar di atas atau langsung dari editor Berita / Dokumentasi.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((asset) => (
            <div
              key={asset.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-background"
            >
              <div className="aspect-[16/10] bg-secondary">
                <img
                  src={asset.url}
                  alt={asset.alt || asset.filename}
                  className="size-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-2 p-3.5">
                <div className="truncate text-xs font-semibold text-foreground">
                  {asset.filename}
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{formatBytes(asset.size)}</span>
                  <span className="truncate">{asset.mimeType}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => handleCopy(asset)}
                  >
                    {copiedId === asset.id ? (
                      <Check className="size-3" />
                    ) : (
                      <Copy className="size-3" />
                    )}
                    {copiedId === asset.id ? "Tersalin" : "Salin URL"}
                  </Button>
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    onClick={() => handleDelete(asset)}
                    aria-label={`Hapus ${asset.filename}`}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
