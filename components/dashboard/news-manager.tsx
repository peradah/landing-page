"use client"

import * as React from "react"
import Link from "next/link"
import {
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react"

import { ImagePickerField } from "@/components/dashboard/image-picker-field"
import { NewsRichEditor } from "@/components/dashboard/news-rich-editor"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useConfirm } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  newsBodyToHtml,
  sanitizeRichHtml,
  stripHtmlToText,
} from "@/lib/cms/rich-text"
import { slugify } from "@/lib/cms/slug"
import type { CmsMediaMeta, CmsNewsRecord } from "@/lib/cms/types"

interface NewsManagerProps {
  items: CmsNewsRecord[]
  media: CmsMediaMeta[]
  onItemsChange: (next: CmsNewsRecord[]) => void
  onMediaUploaded: (asset: CmsMediaMeta) => void
}

interface NewsFormState {
  id: string | null
  title: string
  slug: string
  category: string
  date: string
  readTime: string
  author: string
  location: string
  image: string
  excerpt: string
  quote: string
  bodyHtml: string
  published: boolean
}

function emptyNewsForm(): NewsFormState {
  const today = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date())

  return {
    id: null,
    title: "",
    slug: "",
    category: "Organisasi",
    date: today,
    readTime: "",
    author: "Humas DPK Peradah Mamuju",
    location: "Mamuju",
    image: "/assets/kader-forum.jpg",
    excerpt: "",
    quote: "",
    bodyHtml: "",
    published: true,
  }
}

export function NewsManager({
  items,
  media,
  onItemsChange,
  onMediaUploaded,
}: NewsManagerProps) {
  const confirm = useConfirm()
  const [query, setQuery] = React.useState("")
  const [editing, setEditing] = React.useState(false)
  const [form, setForm] = React.useState<NewsFormState>(emptyNewsForm)
  const [slugTouched, setSlugTouched] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) =>
      `${item.title} ${item.category} ${item.author} ${item.location}`
        .toLowerCase()
        .includes(q)
    )
  }, [items, query])

  const startCreate = () => {
    setForm(emptyNewsForm())
    setSlugTouched(false)
    setFeedback({ kind: "idle", message: "" })
    setEditing(true)
  }

  const startEdit = (item: CmsNewsRecord) => {
    setForm({
      id: item.id,
      title: item.title,
      slug: item.slug,
      category: item.category,
      date: item.date,
      readTime: item.readTime,
      author: item.author,
      location: item.location,
      image: item.image,
      excerpt: item.excerpt,
      quote: item.quote ?? "",
      bodyHtml: newsBodyToHtml(item.body),
      published: item.published,
    })
    setSlugTouched(true)
    setFeedback({ kind: "idle", message: "" })
    setEditing(true)
  }

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setFeedback({ kind: "idle", message: "" })

    const cleanHtml = sanitizeRichHtml(form.bodyHtml)
    const hasContent =
      stripHtmlToText(cleanHtml).length > 0 || /<img\b/i.test(cleanHtml)

    if (!hasContent) {
      setSaving(false)
      setFeedback({
        kind: "error",
        message: "Isi berita tidak boleh kosong.",
      })
      return
    }

    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      category: form.category,
      date: form.date,
      readTime: form.readTime,
      author: form.author,
      location: form.location,
      image: form.image,
      excerpt: form.excerpt,
      quote: form.quote || null,
      body: [cleanHtml],
      published: form.published,
    }

    try {
      const url = form.id ? `/api/cms/news/${form.id}` : "/api/cms/news"
      const res = await fetch(url, {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const json = (await res.json()) as {
        items?: CmsNewsRecord[]
        error?: string
      }
      if (!res.ok || !json.items) {
        setFeedback({
          kind: "error",
          message: json.error ?? "Gagal menyimpan berita.",
        })
        return
      }
      onItemsChange(json.items)
      setEditing(false)
      setFeedback({
        kind: "success",
        message: form.id
          ? "Berita berhasil diperbarui dan langsung tayang di situs."
          : "Berita baru berhasil disimpan ke database Turso.",
      })
    } catch {
      setFeedback({
        kind: "error",
        message: "Terjadi gangguan koneksi saat menyimpan berita.",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item: CmsNewsRecord) => {
    const ok = await confirm({
      title: "Hapus berita ini?",
      description: `"${item.title}" akan dihapus permanen dari situs dan tidak dapat dipulihkan.`,
      confirmLabel: "Hapus Berita",
    })
    if (!ok) return
    const res = await fetch(`/api/cms/news/${item.id}`, { method: "DELETE" })
    const json = (await res.json()) as {
      items?: CmsNewsRecord[]
      error?: string
    }
    if (res.ok && json.items) {
      onItemsChange(json.items)
      setFeedback({ kind: "success", message: "Berita telah dihapus." })
    } else {
      setFeedback({
        kind: "error",
        message: json.error ?? "Gagal menghapus berita.",
      })
    }
  }

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="flex flex-col gap-6 rounded-2xl border border-border bg-background p-5 md:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="font-serif text-2xl font-medium">
              {form.id ? "Sunting Berita" : "Tulis Berita Baru"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Format subjudul, kutipan, daftar, tautan, dan gambar langsung
              dengan editor visual.
            </p>
          </div>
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label htmlFor="newsTitle" className="text-xs font-medium">
              Judul Berita
            </label>
            <Input
              id="newsTitle"
              required
              value={form.title}
              onChange={(e) => {
                const nextTitle = e.target.value
                setForm((prev) => ({
                  ...prev,
                  title: nextTitle,
                  slug: slugTouched ? prev.slug : slugify(nextTitle),
                }))
              }}
              placeholder="Contoh: DPK Peradah Mamuju Gelar Karya Bakti..."
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="newsSlug" className="text-xs font-medium">
              Slug URL (/berita/...)
            </label>
            <Input
              id="newsSlug"
              required
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true)
                setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))
              }}
              placeholder="judul-berita-anda"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="newsCategory" className="text-xs font-medium">
              Kategori
            </label>
            <Input
              id="newsCategory"
              required
              value={form.category}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, category: e.target.value }))
              }
              placeholder="Organisasi / Sosial & Alam / Keagamaan / Budaya"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="newsDate" className="text-xs font-medium">
              Tanggal Tampil
            </label>
            <Input
              id="newsDate"
              required
              value={form.date}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, date: e.target.value }))
              }
              placeholder="15 Desember 2026"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="newsAuthor" className="text-xs font-medium">
              Penulis / Bidang
            </label>
            <Input
              id="newsAuthor"
              required
              value={form.author}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, author: e.target.value }))
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="newsLocation" className="text-xs font-medium">
              Lokasi Kegiatan
            </label>
            <Input
              id="newsLocation"
              required
              value={form.location}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, location: e.target.value }))
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="newsReadTime" className="text-xs font-medium">
              Estimasi Baca (opsional, otomatis jika kosong)
            </label>
            <Input
              id="newsReadTime"
              value={form.readTime}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, readTime: e.target.value }))
              }
              placeholder="4 menit baca"
            />
          </div>
        </div>

        <ImagePickerField
          id="newsImage"
          label="Gambar Utama Berita"
          value={form.image}
          onChange={(image) => setForm((prev) => ({ ...prev, image }))}
          media={media}
          onMediaUploaded={onMediaUploaded}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="newsExcerpt" className="text-xs font-medium">
            Ringkasan (Excerpt)
          </label>
          <Textarea
            id="newsExcerpt"
            required
            rows={2}
            value={form.excerpt}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, excerpt: e.target.value }))
            }
            placeholder="Ringkasan singkat yang muncul di kartu berita dan pratinjau halaman utama."
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="newsQuote" className="text-xs font-medium">
            Kutipan Sorotan (Opsional)
          </label>
          <Input
            id="newsQuote"
            value={form.quote}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, quote: e.target.value }))
            }
            placeholder="Kutipan inspiratif yang ditampilkan sebagai blockquote di tengah artikel"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-foreground">
            Isi Berita Lengkap
          </span>
          <NewsRichEditor
            key={form.id ?? "new-article"}
            value={form.bodyHtml}
            onChange={(bodyHtml) => setForm((prev) => ({ ...prev, bodyHtml }))}
            media={media}
            onMediaUploaded={onMediaUploaded}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, published: e.target.checked }))
              }
              className="size-4 accent-primary"
            />
            Tayangkan di situs publik (uncheck untuk simpan sebagai Draf)
          </label>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditing(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="size-3.5 animate-spin" />}
              {form.id ? "Simpan Perubahan" : "Terbitkan Berita"}
            </Button>
          </div>
        </div>
      </form>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, kategori, penulis..."
            className="pl-9"
          />
        </div>
        <Button onClick={startCreate}>
          <Plus className="size-4" />
          Tulis Berita Baru
        </Button>
      </div>

      {feedback.kind !== "idle" && (
        <Alert variant={feedback.kind === "error" ? "destructive" : "default"}>
          <AlertDescription>{feedback.message}</AlertDescription>
        </Alert>
      )}

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Belum ada berita yang cocok dengan pencarian Anda.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
            >
              <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-border bg-secondary sm:w-32">
                <img
                  src={item.image}
                  alt={item.title}
                  className="size-full object-cover"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant={item.published ? "default" : "secondary"}>
                    {item.published ? "Tayang" : "Draf"}
                  </Badge>
                  <span className="font-medium text-primary">
                    {item.category}
                  </span>
                  <span>·</span>
                  <span>{item.date}</span>
                  <span>·</span>
                  <span>{item.location}</span>
                </div>
                <h3 className="text-sm font-semibold text-foreground sm:text-base">
                  {item.title}
                </h3>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {item.excerpt}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {item.published && (
                  <Button
                    render={
                      <Link href={`/berita/${item.slug}`} target="_blank" />
                    }
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Buka ${item.title}`}
                  >
                    <ExternalLink className="size-4" />
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => startEdit(item)}
                >
                  <Pencil className="size-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleDelete(item)}
                  aria-label={`Hapus ${item.title}`}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
