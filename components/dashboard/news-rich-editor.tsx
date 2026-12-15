"use client"

import * as React from "react"
import ImageExtension from "@tiptap/extension-image"
import Placeholder from "@tiptap/extension-placeholder"
import TextAlign from "@tiptap/extension-text-align"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  PencilLine,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
  Upload,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { sanitizeRichHtml, stripHtmlToText } from "@/lib/cms/rich-text"
import { estimateReadTime } from "@/lib/cms/slug"
import { BUILTIN_ASSETS, type CmsMediaMeta } from "@/lib/cms/types"
import { cn } from "@/lib/utils"

interface NewsRichEditorProps {
  value: string
  onChange: (nextHtml: string) => void
  media: CmsMediaMeta[]
  onMediaUploaded: (asset: CmsMediaMeta) => void
  placeholder?: string
}

interface ToolbarButtonProps {
  onClick: () => void
  active?: boolean
  disabled?: boolean
  label: string
  children: React.ReactNode
}

function ToolbarButton({
  onClick,
  active,
  disabled,
  label,
  children,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-foreground/80 transition-colors duration-150 ease-(--ease-out) hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/45 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35",
        active && "bg-primary/12 text-primary hover:bg-primary/15 hover:text-primary"
      )}
    >
      {children}
    </button>
  )
}

function ToolbarDivider() {
  return (
    <span
      aria-hidden="true"
      className="mx-0.5 h-5 w-px shrink-0 bg-border/80"
    />
  )
}

export function NewsRichEditor({
  value,
  onChange,
  media,
  onMediaUploaded,
  placeholder = "Tulis isi berita lengkap di sini — gunakan toolbar di atas untuk subjudul, kutipan, daftar, tautan, atau foto...",
}: NewsRichEditorProps) {
  const [mode, setMode] = React.useState<"write" | "preview">("write")
  const [linkBarOpen, setLinkBarOpen] = React.useState(false)
  const [linkUrl, setLinkUrl] = React.useState("")
  const [imageDialogOpen, setImageDialogOpen] = React.useState(false)
  const [customImageUrl, setCustomImageUrl] = React.useState("")
  const [customImageAlt, setCustomImageAlt] = React.useState("")
  const [uploading, setUploading] = React.useState(false)
  const [uploadError, setUploadError] = React.useState("")
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: {
            rel: "noopener noreferrer",
            target: "_blank",
          },
        },
        underline: {},
      }),
      ImageExtension.configure({
        allowBase64: false,
        HTMLAttributes: {
          loading: "lazy",
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          "berita-prose min-h-[300px] px-5 py-4 focus:outline-none md:min-h-[360px] md:px-6",
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getHTML())
    },
  })

  // Keep editor synced when switching between different articles in NewsManager
  React.useEffect(() => {
    if (!editor) return
    if (editor.getHTML() !== value) {
      editor.commands.setContent(value || "", { emitUpdate: false })
    }
  }, [editor, value])

  const plainText = React.useMemo(() => stripHtmlToText(value), [value])
  const wordCount = React.useMemo(
    () => (plainText ? plainText.split(/\s+/).filter(Boolean).length : 0),
    [plainText]
  )
  const charCount = plainText.length
  const readTime = React.useMemo(() => estimateReadTime([value]), [value])
  const safePreviewHtml = React.useMemo(() => sanitizeRichHtml(value), [value])

  const openLinkEditor = () => {
    if (!editor) return
    const existingHref = (editor.getAttributes("link").href as string) ?? ""
    setLinkUrl(existingHref)
    setLinkBarOpen(true)
  }

  const applyLink = () => {
    if (!editor) return
    const trimmed = linkUrl.trim()
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run()
    } else {
      const normalized = /^(https?:\/\/|mailto:|\/)/i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: normalized })
        .run()
    }
    setLinkBarOpen(false)
    setLinkUrl("")
  }

  const removeLink = () => {
    if (!editor) return
    editor.chain().focus().extendMarkRange("link").unsetLink().run()
    setLinkBarOpen(false)
    setLinkUrl("")
  }

  const insertImage = (src: string, alt = "") => {
    if (!editor || !src.trim()) return
    editor
      .chain()
      .focus()
      .setImage({ src: src.trim(), alt: alt.trim() || "Dokumentasi berita" })
      .run()
    setImageDialogOpen(false)
    setCustomImageUrl("")
    setCustomImageAlt("")
  }

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    setUploading(true)
    setUploadError("")
    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("alt", customImageAlt.trim() || file.name)
      const res = await fetch("/api/cms/media", {
        method: "POST",
        body: formData,
      })
      const json = (await res.json()) as { item?: CmsMediaMeta; error?: string }
      if (!res.ok || !json.item) {
        setUploadError(json.error ?? "Gagal mengunggah gambar.")
        return
      }
      onMediaUploaded(json.item)
      insertImage(json.item.url, json.item.alt || file.name)
    } catch {
      setUploadError("Terjadi gangguan koneksi saat mengunggah gambar.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-background transition-colors focus-within:border-primary/45">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/55 px-2.5 py-2">
        <div
          role="toolbar"
          aria-label="Pemformatan teks berita"
          className={cn(
            "flex flex-wrap items-center gap-0.5",
            mode === "preview" && "pointer-events-none opacity-40"
          )}
        >
          <ToolbarButton
            label="Urungkan (Undo)"
            disabled={!editor?.can().undo()}
            onClick={() => editor?.chain().focus().undo().run()}
          >
            <Undo2 className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Ulangi (Redo)"
            disabled={!editor?.can().redo()}
            onClick={() => editor?.chain().focus().redo().run()}
          >
            <Redo2 className="size-4" />
          </ToolbarButton>

          <ToolbarDivider />

          <ToolbarButton
            label="Paragraf biasa"
            active={editor?.isActive("paragraph")}
            onClick={() => editor?.chain().focus().setParagraph().run()}
          >
            <Pilcrow className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Subjudul H2"
            active={editor?.isActive("heading", { level: 2 })}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <Heading2 className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Subjudul H3"
            active={editor?.isActive("heading", { level: 3 })}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            <Heading3 className="size-4" />
          </ToolbarButton>

          <ToolbarDivider />

          <ToolbarButton
            label="Tebal (Bold)"
            active={editor?.isActive("bold")}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Miring (Italic)"
            active={editor?.isActive("italic")}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Garis bawah (Underline)"
            active={editor?.isActive("underline")}
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
          >
            <UnderlineIcon className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Coret (Strikethrough)"
            active={editor?.isActive("strike")}
            onClick={() => editor?.chain().focus().toggleStrike().run()}
          >
            <Strikethrough className="size-4" />
          </ToolbarButton>

          <ToolbarDivider />

          <ToolbarButton
            label="Daftar poin"
            active={editor?.isActive("bulletList")}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <List className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Daftar bernomor"
            active={editor?.isActive("orderedList")}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Kutipan (Blockquote)"
            active={editor?.isActive("blockquote")}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          >
            <Quote className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Garis pemisah"
            onClick={() => editor?.chain().focus().setHorizontalRule().run()}
          >
            <Minus className="size-4" />
          </ToolbarButton>

          <ToolbarDivider />

          <ToolbarButton
            label="Rata kiri"
            active={editor?.isActive({ textAlign: "left" })}
            onClick={() => editor?.chain().focus().setTextAlign("left").run()}
          >
            <AlignLeft className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Rata tengah"
            active={editor?.isActive({ textAlign: "center" })}
            onClick={() => editor?.chain().focus().setTextAlign("center").run()}
          >
            <AlignCenter className="size-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Rata kanan"
            active={editor?.isActive({ textAlign: "right" })}
            onClick={() => editor?.chain().focus().setTextAlign("right").run()}
          >
            <AlignRight className="size-4" />
          </ToolbarButton>

          <ToolbarDivider />

          <ToolbarButton
            label="Sisipkan tautan"
            active={editor?.isActive("link") || linkBarOpen}
            onClick={openLinkEditor}
          >
            <Link2 className="size-4" />
          </ToolbarButton>
          {editor?.isActive("link") && (
            <ToolbarButton label="Hapus tautan" onClick={removeLink}>
              <Unlink className="size-4" />
            </ToolbarButton>
          )}
          <ToolbarButton
            label="Sisipkan gambar dalam artikel"
            onClick={() => {
              setUploadError("")
              setImageDialogOpen(true)
            }}
          >
            <ImagePlus className="size-4" />
          </ToolbarButton>
        </div>

        {/* Write / Live Preview segmented switch */}
        <div className="inline-flex items-center rounded-lg border border-border bg-background p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode("write")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors",
              mode === "write"
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <PencilLine className="size-3.5" />
            Tulis
          </button>
          <button
            type="button"
            onClick={() => setMode("preview")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors",
              mode === "preview"
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Eye className="size-3.5" />
            Pratinjau
          </button>
        </div>
      </div>

      {/* Inline link URL bar (no browser window.prompt) */}
      {linkBarOpen && mode === "write" && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border bg-secondary/35 px-3 py-2">
          <Input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                applyLink()
              } else if (e.key === "Escape") {
                setLinkBarOpen(false)
              }
            }}
            placeholder="https://peradahmamuju.org/..."
            className="h-8 max-w-sm flex-1 bg-background text-xs"
            autoFocus
          />
          <Button type="button" size="sm" className="h-8" onClick={applyLink}>
            Terapkan
          </Button>
          {editor?.isActive("link") && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8"
              onClick={removeLink}
            >
              Hapus
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8"
            onClick={() => setLinkBarOpen(false)}
          >
            Tutup
          </Button>
        </div>
      )}

      {/* Editor surface or live WYSIWYG preview */}
      {mode === "write" ? (
        <EditorContent editor={editor} />
      ) : (
        <div className="min-h-[300px] px-5 py-5 md:min-h-[360px] md:px-6">
          {safePreviewHtml ? (
            <div
              className="berita-prose"
              dangerouslySetInnerHTML={{ __html: safePreviewHtml }}
            />
          ) : (
            <p className="text-sm text-muted-foreground italic">
              Belum ada isi berita untuk dipratinjau.
            </p>
          )}
        </div>
      )}

      {/* Status footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-secondary/35 px-4 py-2 text-[11.5px] text-muted-foreground tabular-nums">
        <span>
          {wordCount} kata · {charCount} karakter
        </span>
        <span>Estimasi baca: {readTime}</span>
      </div>

      {/* Inline image picker & upload dialog */}
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl font-medium">
              Sisipkan Gambar ke Artikel
            </DialogTitle>
            <DialogDescription>
              Unggah foto baru, pilih dari pustaka media, atau tempel tautan
              gambar.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-5">
            {/* Direct upload or custom URL */}
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-secondary/40 p-4">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Input
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  placeholder="URL gambar (/assets/... atau https://...)"
                  className="bg-background"
                />
                <Input
                  value={customImageAlt}
                  onChange={(e) => setCustomImageAlt(e.target.value)}
                  placeholder="Keterangan / teks alt gambar (opsional)"
                  className="bg-background"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Upload className="size-3.5" />
                  )}
                  Unggah dari Perangkat
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={!customImageUrl.trim()}
                  onClick={() => insertImage(customImageUrl, customImageAlt)}
                >
                  Sisipkan URL
                </Button>
              </div>

              {uploadError && (
                <p className="text-xs text-destructive">{uploadError}</p>
              )}
            </div>

            {/* Uploaded media library */}
            {media.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-foreground">
                  Pustaka Media Unggahan ({media.length})
                </span>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {media.map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => insertImage(asset.url, asset.alt || asset.filename)}
                      className="group cursor-pointer overflow-hidden rounded-xl border border-border bg-background text-left transition-colors hover:border-primary"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-secondary">
                        <img
                          src={asset.url}
                          alt={asset.alt || asset.filename}
                          className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                      <span className="block truncate px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground">
                        {asset.filename}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Built-in assets */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-foreground">
                Ilustrasi Bawaan Peradah
              </span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {BUILTIN_ASSETS.map((asset) => (
                  <button
                    key={asset.url}
                    type="button"
                    onClick={() => insertImage(asset.url, asset.label)}
                    className="group cursor-pointer overflow-hidden rounded-xl border border-border bg-background text-left transition-colors hover:border-primary"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-secondary">
                      <img
                        src={asset.url}
                        alt={asset.label}
                        className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    </div>
                    <span className="block truncate px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground">
                      {asset.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
