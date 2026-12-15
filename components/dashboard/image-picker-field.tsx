"use client"

import * as React from "react"
import { ImagePlus, Loader2, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { BUILTIN_ASSETS, type CmsMediaMeta } from "@/lib/cms/types"
import { cn } from "@/lib/utils"

interface ImagePickerFieldProps {
  label: string
  value: string
  onChange: (nextUrl: string) => void
  media: CmsMediaMeta[]
  onMediaUploaded: (asset: CmsMediaMeta) => void
  id?: string
}

export function ImagePickerField({
  label,
  value,
  onChange,
  media,
  onMediaUploaded,
  id,
}: ImagePickerFieldProps) {
  const [uploading, setUploading] = React.useState(false)
  const [uploadError, setUploadError] = React.useState("")
  const [pickerOpen, setPickerOpen] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleFileChange = async (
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
      formData.append("alt", file.name)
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
      onChange(json.item.url)
    } catch {
      setUploadError("Terjadi kesalahan jaringan saat mengunggah gambar.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-xs font-medium text-foreground"
      >
        {label}
      </label>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-secondary/40 p-3 sm:flex-row sm:items-center">
        <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg border border-border bg-background sm:w-36">
          {value ? (
            <img
              src={value}
              alt={label}
              className="size-full object-cover"
            />
          ) : (
            <div className="grid size-full place-items-center text-xs text-muted-foreground">
              Belum ada gambar
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Input
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/assets/... atau /api/media/..."
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              onChange={handleFileChange}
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
              {uploading ? "Mengunggah..." : "Unggah Gambar"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setPickerOpen(true)}
            >
              <ImagePlus className="size-3.5" />
              Pilih dari Pustaka
            </Button>
          </div>
          {uploadError && (
            <p className="text-xs text-destructive">{uploadError}</p>
          )}
        </div>
      </div>

      <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
        <DialogContent className="max-h-[84dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl font-medium">
              Pilih Gambar
            </DialogTitle>
            <DialogDescription>
              Pilih gambar dari hasil unggahan di database Turso atau aset bawaan situs.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-5">
            {media.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <h4 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Media Diunggah ({media.length})
                </h4>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {media.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onChange(item.url)
                        setPickerOpen(false)
                      }}
                      className={cn(
                        "group overflow-hidden rounded-xl border text-left transition-colors",
                        value === item.url
                          ? "border-primary ring-2 ring-primary/20"
                          : "border-border hover:border-foreground/30"
                      )}
                    >
                      <div className="aspect-[16/10] bg-secondary">
                        <img
                          src={item.url}
                          alt={item.alt || item.filename}
                          className="size-full object-cover"
                        />
                      </div>
                      <div className="truncate px-2.5 py-1.5 text-[11px] font-medium text-foreground">
                        {item.filename}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              <h4 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Aset Ilustrasi Bawaan
              </h4>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {BUILTIN_ASSETS.map((asset) => (
                  <button
                    key={asset.url}
                    type="button"
                    onClick={() => {
                      onChange(asset.url)
                      setPickerOpen(false)
                    }}
                    className={cn(
                      "group overflow-hidden rounded-xl border text-left transition-colors",
                      value === asset.url
                        ? "border-primary ring-2 ring-primary/20"
                        : "border-border hover:border-foreground/30"
                    )}
                  >
                    <div className="aspect-[16/10] bg-secondary">
                      <img
                        src={asset.url}
                        alt={asset.label}
                        className="size-full object-cover"
                      />
                    </div>
                    <div className="truncate px-2.5 py-1.5 text-[11px] font-medium text-foreground">
                      {asset.label}
                    </div>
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
