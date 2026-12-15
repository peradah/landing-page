"use client"

import * as React from "react"
import { Loader2, Save } from "lucide-react"

import { ImagePickerField } from "@/components/dashboard/image-picker-field"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { CmsMediaMeta, SiteContentSettings } from "@/lib/cms/types"

interface SiteSettingsManagerProps {
  settings: SiteContentSettings
  media: CmsMediaMeta[]
  onSettingsChange: (next: SiteContentSettings) => void
  onMediaUploaded: (asset: CmsMediaMeta) => void
}

export function SiteSettingsManager({
  settings,
  media,
  onSettingsChange,
  onMediaUploaded,
}: SiteSettingsManagerProps) {
  const [form, setForm] = React.useState<SiteContentSettings>(settings)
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
      const res = await fetch("/api/cms/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const json = (await res.json()) as {
        settings?: SiteContentSettings
        error?: string
      }
      if (!res.ok || !json.settings) {
        setFeedback({
          kind: "error",
          message: json.error ?? "Gagal menyimpan pengaturan situs.",
        })
        return
      }
      setForm(json.settings)
      onSettingsChange(json.settings)
      setFeedback({
        kind: "success",
        message: "Seluruh perubahan konten situs berhasil disimpan & diterbitkan.",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6">
      {feedback.kind !== "idle" && (
        <Alert variant={feedback.kind === "error" ? "destructive" : "default"}>
          <AlertDescription>{feedback.message}</AlertDescription>
        </Alert>
      )}

      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-5">
        <h3 className="font-serif text-xl font-medium">Hero &amp; Motto</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Baris Judul Utama</label>
            <Input
              value={form.heroTitlePrefix}
              onChange={(e) =>
                setForm((p) => ({ ...p, heroTitlePrefix: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Kata Sorotan (Serif Italic)</label>
            <Input
              value={form.heroTitleHighlight}
              onChange={(e) =>
                setForm((p) => ({ ...p, heroTitleHighlight: e.target.value }))
              }
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium">Motto Pergerakan</label>
          <Input
            value={form.heroMotto}
            onChange={(e) =>
              setForm((p) => ({ ...p, heroMotto: e.target.value }))
            }
          />
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-5">
        <h3 className="font-serif text-xl font-medium">Bagian Profil</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Awal Judul</label>
            <Input
              value={form.profilHeadlinePrefix}
              onChange={(e) =>
                setForm((p) => ({ ...p, profilHeadlinePrefix: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Sorotan Merah</label>
            <Input
              value={form.profilHeadlineHighlight}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  profilHeadlineHighlight: e.target.value,
                }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Akhir Judul</label>
            <Input
              value={form.profilHeadlineSuffix}
              onChange={(e) =>
                setForm((p) => ({ ...p, profilHeadlineSuffix: e.target.value }))
              }
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium">Ringkasan Profil (Beranda)</label>
          <Textarea
            rows={2}
            value={form.profilSummary}
            onChange={(e) =>
              setForm((p) => ({ ...p, profilSummary: e.target.value }))
            }
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium">Paragraf 1 (Halaman /profil)</label>
          <Textarea
            rows={3}
            value={form.profilParagraph1}
            onChange={(e) =>
              setForm((p) => ({ ...p, profilParagraph1: e.target.value }))
            }
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium">Paragraf 2 (Halaman /profil)</label>
          <Textarea
            rows={3}
            value={form.profilParagraph2}
            onChange={(e) =>
              setForm((p) => ({ ...p, profilParagraph2: e.target.value }))
            }
          />
        </div>

        <ImagePickerField
          label="Ilustrasi / Foto Profil"
          value={form.profilImage}
          onChange={(profilImage) => setForm((p) => ({ ...p, profilImage }))}
          media={media}
          onMediaUploaded={onMediaUploaded}
        />
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-5">
        <h3 className="font-serif text-xl font-medium">
          Nilai BERAKSI (Tali Tridatu)
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {form.beraksi.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col gap-2 rounded-xl border border-border p-3.5"
            >
              <div className="text-xs font-semibold text-primary">
                {item.prefix}
                {item.rest}
              </div>
              <Textarea
                rows={2}
                value={item.desc}
                onChange={(e) => {
                  const next = [...form.beraksi]
                  next[idx] = { ...next[idx], desc: e.target.value }
                  setForm((p) => ({ ...p, beraksi: next }))
                }}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-5">
        <h3 className="font-serif text-xl font-medium">
          Sekretariat, Kontak &amp; Visi GBHK
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Nama Sekretariat</label>
            <Input
              value={form.contactAddressTitle}
              onChange={(e) =>
                setForm((p) => ({ ...p, contactAddressTitle: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Surel Resmi</label>
            <Input
              type="email"
              value={form.contactEmail}
              onChange={(e) =>
                setForm((p) => ({ ...p, contactEmail: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-medium">Alamat Lengkap</label>
            <Input
              value={form.contactAddress}
              onChange={(e) =>
                setForm((p) => ({ ...p, contactAddress: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Label Telepon / WhatsApp</label>
            <Input
              value={form.contactPhoneLabel}
              onChange={(e) =>
                setForm((p) => ({ ...p, contactPhoneLabel: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Tautan Telepon / WA</label>
            <Input
              value={form.contactPhoneHref}
              onChange={(e) =>
                setForm((p) => ({ ...p, contactPhoneHref: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-medium">Jam Layanan</label>
            <Input
              value={form.contactHours}
              onChange={(e) =>
                setForm((p) => ({ ...p, contactHours: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Periode Agenda</label>
            <Input
              value={form.agendaPeriodLabel}
              onChange={(e) =>
                setForm((p) => ({ ...p, agendaPeriodLabel: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Periode GBHK</label>
            <Input
              value={form.gbhkPeriod}
              onChange={(e) =>
                setForm((p) => ({ ...p, gbhkPeriod: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-medium">Visi Program Kerja / GBHK</label>
            <Textarea
              rows={2}
              value={form.gbhkVision}
              onChange={(e) =>
                setForm((p) => ({ ...p, gbhkVision: e.target.value }))
              }
            />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-5">
        <h3 className="font-serif text-xl font-medium">Media Sosial Resmi</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {form.socialLinks.map((social, idx) => (
            <div
              key={social.id}
              className="flex flex-col gap-2.5 rounded-xl border border-border p-3.5"
            >
              <div className="text-xs font-semibold">{social.name}</div>
              <Input
                value={social.handle}
                onChange={(e) => {
                  const next = [...form.socialLinks]
                  next[idx] = { ...next[idx], handle: e.target.value }
                  setForm((p) => ({ ...p, socialLinks: next }))
                }}
                placeholder="@handle"
              />
              <Input
                value={social.href}
                onChange={(e) => {
                  const next = [...form.socialLinks]
                  next[idx] = { ...next[idx], href: e.target.value }
                  setForm((p) => ({ ...p, socialLinks: next }))
                }}
                placeholder="https://..."
              />
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          Simpan Semua Konten Situs
        </Button>
      </div>
    </form>
  )
}
