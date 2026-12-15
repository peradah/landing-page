"use client"

import * as React from "react"
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react"

import { ImagePickerField } from "@/components/dashboard/image-picker-field"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useConfirm } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { CmsGalleryRecord, CmsMediaMeta } from "@/lib/cms/types"

interface GalleryManagerProps {
  items: CmsGalleryRecord[]
  media: CmsMediaMeta[]
  onItemsChange: (next: CmsGalleryRecord[]) => void
  onMediaUploaded: (asset: CmsMediaMeta) => void
}

const CATEGORIES = ["Dharma", "Kaderisasi", "Sosial", "Budaya"] as const

interface GalleryForm {
  id: string | null
  category: (typeof CATEGORIES)[number]
  wide: boolean
  image: string
  title: string
  location: string
  date: string
  meta: string
  desc: string
}

const EMPTY_FORM: GalleryForm = {
  id: null,
  category: "Dharma",
  wide: false,
  image: "/assets/pura-dawn.jpg",
  title: "",
  location: "Mamuju",
  date: "Desember 2026",
  meta: "",
  desc: "",
}

export function GalleryManager({
  items,
  media,
  onItemsChange,
  onMediaUploaded,
}: GalleryManagerProps) {
  const confirm = useConfirm()
  const [editing, setEditing] = React.useState(false)
  const [form, setForm] = React.useState<GalleryForm>(EMPTY_FORM)
  const [saving, setSaving] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ kind: "idle", message: "" })

    try {
      const url = form.id ? `/api/cms/gallery/${form.id}` : "/api/cms/gallery"
      const res = await fetch(url, {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: form.category,
          wide: form.wide,
          image: form.image,
          title: form.title,
          location: form.location,
          date: form.date,
          meta: form.meta || `${form.category} · ${form.date}`,
          desc: form.desc,
        }),
      })
      const json = (await res.json()) as {
        items?: CmsGalleryRecord[]
        error?: string
      }
      if (!res.ok || !json.items) {
        setFeedback({
          kind: "error",
          message: json.error ?? "Gagal menyimpan dokumentasi.",
        })
        return
      }
      onItemsChange(json.items)
      setEditing(false)
      setFeedback({
        kind: "success",
        message: form.id
          ? "Dokumentasi diperbarui."
          : "Foto dokumentasi baru ditambahkan.",
      })
    } catch {
      setFeedback({ kind: "error", message: "Gagal menghubungi server." })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item: CmsGalleryRecord) => {
    const ok = await confirm({
      title: "Hapus foto dari galeri?",
      description: `Foto "${item.title}" akan dihapus dari halaman dokumentasi.`,
      confirmLabel: "Hapus Foto",
    })
    if (!ok) return
    const res = await fetch(`/api/cms/gallery/${item.id}`, { method: "DELETE" })
    const json = (await res.json()) as { items?: CmsGalleryRecord[] }
    if (res.ok && json.items) {
      onItemsChange(json.items)
    }
  }

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="flex flex-col gap-5 rounded-2xl border border-border bg-background p-5 md:p-7"
      >
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h3 className="font-serif text-2xl font-medium">
            {form.id ? "Sunting Dokumentasi" : "Tambah Foto Dokumentasi"}
          </h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditing(false)}
          >
            Batal
          </Button>
        </div>

        {feedback.kind === "error" && (
          <Alert variant="destructive">
            <AlertDescription>{feedback.message}</AlertDescription>
          </Alert>
        )}

        <ImagePickerField
          id="galImg"
          label="Foto Kegiatan"
          value={form.image}
          onChange={(image) => setForm((p) => ({ ...p, image }))}
          media={media}
          onMediaUploaded={onMediaUploaded}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label htmlFor="galTitle" className="text-xs font-medium">
              Judul Foto
            </label>
            <Input
              id="galTitle"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="galCat" className="text-xs font-medium">
              Kategori
            </label>
            <select
              id="galCat"
              value={form.category}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  category: e.target.value as (typeof CATEGORIES)[number],
                }))
              }
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="galDate" className="text-xs font-medium">
              Tanggal / Bulan
            </label>
            <Input
              id="galDate"
              required
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="galLoc" className="text-xs font-medium">
              Lokasi
            </label>
            <Input
              id="galLoc"
              required
              value={form.location}
              onChange={(e) =>
                setForm((p) => ({ ...p, location: e.target.value }))
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="galMeta" className="text-xs font-medium">
              Label Meta Singkat
            </label>
            <Input
              id="galMeta"
              value={form.meta}
              onChange={(e) => setForm((p) => ({ ...p, meta: e.target.value }))}
              placeholder="Contoh: Bina Dharma · 15 Desember 2026"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="galDesc" className="text-xs font-medium">
            Keterangan Foto
          </label>
          <Textarea
            id="galDesc"
            required
            rows={3}
            value={form.desc}
            onChange={(e) => setForm((p) => ({ ...p, desc: e.target.value }))}
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.wide}
            onChange={(e) => setForm((p) => ({ ...p, wide: e.target.checked }))}
            className="size-4 accent-primary"
          />
          Tampilkan melebar di grid beranda (featured wide)
        </label>

        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => setEditing(false)}
          >
            Batal
          </Button>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="size-4 animate-spin" />}
            Simpan Foto
          </Button>
        </div>
      </form>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {items.length} foto dokumentasi aktif di galeri.
        </p>
        <Button
          onClick={() => {
            setForm(EMPTY_FORM)
            setEditing(true)
          }}
        >
          <Plus className="size-4" />
          Tambah Foto
        </Button>
      </div>

      {feedback.kind !== "idle" && (
        <Alert variant={feedback.kind === "error" ? "destructive" : "default"}>
          <AlertDescription>{feedback.message}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-border bg-background"
          >
            <div className="aspect-[16/10] bg-secondary">
              <img
                src={item.image}
                alt={item.title}
                className="size-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col gap-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary">{item.category}</Badge>
                <span className="text-[11px] text-muted-foreground">
                  {item.date}
                </span>
              </div>
              <h4 className="text-sm font-semibold">{item.title}</h4>
              <p className="line-clamp-2 text-xs text-muted-foreground">
                {item.desc}
              </p>
              <div className="mt-auto flex items-center justify-end gap-1.5 pt-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setForm({
                      id: item.id,
                      category: item.category,
                      wide: item.wide,
                      image: item.image,
                      title: item.title,
                      location: item.location,
                      date: item.date,
                      meta: item.meta,
                      desc: item.desc,
                    })
                    setEditing(true)
                  }}
                >
                  <Pencil className="size-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => handleDelete(item)}
                  aria-label={`Hapus ${item.title}`}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
