"use client"

import * as React from "react"
import { Loader2, Pencil, Plus, Trash2, Users } from "lucide-react"

import { ImagePickerField } from "@/components/dashboard/image-picker-field"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useConfirm } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { CmsLocalUnitRecord, CmsMediaMeta } from "@/lib/cms/types"
import {
  LOCAL_UNIT_CATEGORY_LABELS,
  LOCAL_UNIT_PLACEHOLDER_LOGOS,
  type LocalUnitCategory,
  type LocalUnitOfficer,
} from "@/lib/jejaring-data"
import { DISTRICTS } from "@/lib/peradah-data"

interface UnitsManagerProps {
  items: CmsLocalUnitRecord[]
  media: CmsMediaMeta[]
  onItemsChange: (next: CmsLocalUnitRecord[]) => void
  onMediaUploaded: (asset: CmsMediaMeta) => void
}

const CATEGORIES: LocalUnitCategory[] = ["komisariat", "peradah-desa", "stt"]

interface UnitForm {
  id: string | null
  category: LocalUnitCategory
  name: string
  kecamatan: string
  desa: string
  period: string
  logo: string
  summary: string
  secretariat: string
  officers: LocalUnitOfficer[]
}

const EMPTY_FORM: UnitForm = {
  id: null,
  category: "stt",
  name: "",
  kecamatan: DISTRICTS[0],
  desa: "",
  period: "2026–2029",
  logo: LOCAL_UNIT_PLACEHOLDER_LOGOS.stt,
  summary: "",
  secretariat: "",
  officers: [{ role: "Ketua", name: "" }],
}

export function UnitsManager({
  items,
  media,
  onItemsChange,
  onMediaUploaded,
}: UnitsManagerProps) {
  const confirm = useConfirm()
  const [editing, setEditing] = React.useState(false)
  const [form, setForm] = React.useState<UnitForm>(EMPTY_FORM)
  const [saving, setSaving] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })

  const handleCategoryChange = (nextCategory: LocalUnitCategory) => {
    setForm((prev) => {
      const isUsingPlaceholder = Object.values(
        LOCAL_UNIT_PLACEHOLDER_LOGOS
      ).includes(prev.logo)
      return {
        ...prev,
        category: nextCategory,
        logo: isUsingPlaceholder
          ? LOCAL_UNIT_PLACEHOLDER_LOGOS[nextCategory]
          : prev.logo,
      }
    })
  }

  const updateOfficer = (
    index: number,
    field: keyof LocalUnitOfficer,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      officers: prev.officers.map((officer, i) =>
        i === index ? { ...officer, [field]: value } : officer
      ),
    }))
  }

  const addOfficerRow = () => {
    setForm((prev) => ({
      ...prev,
      officers: [...prev.officers, { role: "", name: "" }],
    }))
  }

  const removeOfficerRow = (index: number) => {
    setForm((prev) => ({
      ...prev,
      officers: prev.officers.filter((_, i) => i !== index),
    }))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ kind: "idle", message: "" })

    const cleanedOfficers = form.officers
      .map((o) => ({ role: o.role.trim(), name: o.name.trim() }))
      .filter((o) => o.role && o.name)

    try {
      const url = form.id ? `/api/cms/units/${form.id}` : "/api/cms/units"
      const res = await fetch(url, {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: form.category,
          name: form.name,
          kecamatan: form.kecamatan,
          desa: form.desa,
          period: form.period,
          logo: form.logo,
          summary: form.summary,
          secretariat: form.secretariat,
          officers: cleanedOfficers,
        }),
      })
      const json = (await res.json()) as {
        items?: CmsLocalUnitRecord[]
        error?: string
      }
      if (!res.ok || !json.items) {
        setFeedback({
          kind: "error",
          message: json.error ?? "Gagal menyimpan data jejaring.",
        })
        return
      }
      onItemsChange(json.items)
      setEditing(false)
      setFeedback({
        kind: "success",
        message: form.id
          ? "Data lembaga jejaring diperbarui."
          : "Lembaga jejaring baru ditambahkan.",
      })
    } catch {
      setFeedback({ kind: "error", message: "Gagal menghubungi server." })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item: CmsLocalUnitRecord) => {
    const ok = await confirm({
      title: "Hapus lembaga dari jejaring?",
      description: `"${item.name}" beserta daftar pengurusnya akan dihapus dari situs.`,
      confirmLabel: "Hapus Lembaga",
    })
    if (!ok) return
    const res = await fetch(`/api/cms/units/${item.id}`, { method: "DELETE" })
    const json = (await res.json()) as { items?: CmsLocalUnitRecord[] }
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
          <h2 className="font-serif text-2xl font-medium">
            {form.id ? "Edit Lembaga Jejaring" : "Tambah Komisariat / Desa / STT"}
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setEditing(false)}
          >
            Batal
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">
              Kategori Lembaga
            </label>
            <select
              value={form.category}
              onChange={(e) =>
                handleCategoryChange(e.target.value as LocalUnitCategory)
              }
              className="h-9 rounded-lg border border-border bg-background px-3 text-sm"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {LOCAL_UNIT_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">
              Nama Lembaga
            </label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: STT Dharma Putra / Komisariat Kec. Kalukku"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">
              Kecamatan
            </label>
            <select
              value={form.kecamatan}
              onChange={(e) => setForm({ ...form, kecamatan: e.target.value })}
              className="h-9 rounded-lg border border-border bg-background px-3 text-sm"
            >
              {DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">
              Desa / Kelurahan / Banjar (opsional)
            </label>
            <Input
              value={form.desa}
              onChange={(e) => setForm({ ...form, desa: e.target.value })}
              placeholder="Contoh: Desa Tampalang / Banjar Binanga"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">
              Masa Bakti
            </label>
            <Input
              value={form.period}
              onChange={(e) => setForm({ ...form, period: e.target.value })}
              placeholder="2026–2029"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">
              Sekretariat / Pura (opsional)
            </label>
            <Input
              value={form.secretariat}
              onChange={(e) =>
                setForm({ ...form, secretariat: e.target.value })
              }
              placeholder="Contoh: Wantilan Pura Agung Jagatnatha"
            />
          </div>
        </div>

        <ImagePickerField
          label="Logo Lembaga (PNG transparan disarankan)"
          value={form.logo}
          onChange={(url) => setForm({ ...form, logo: url })}
          media={media}
          onMediaUploaded={onMediaUploaded}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-foreground">
            Deskripsi Singkat (opsional)
          </label>
          <Textarea
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            rows={2}
            placeholder="Gambaran singkat peran atau kegiatan utama komisariat / Peradah Desa / STT..."
          />
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border bg-secondary/35 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-[0.06em]">
                Ketua &amp; Pengurus
              </h3>
              <p className="text-[11.5px] text-muted-foreground">
                Ditampilkan langsung di bawah logo lembaga pada bagian Jejaring.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={addOfficerRow}
            >
              <Plus className="size-3.5" />
              Tambah Pengurus
            </Button>
          </div>

          <div className="flex flex-col gap-2">
            {form.officers.map((officer, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 sm:grid-cols-[0.85fr_1.15fr_auto]"
              >
                <Input
                  value={officer.role}
                  onChange={(e) => updateOfficer(idx, "role", e.target.value)}
                  placeholder="Jabatan (mis. Ketua, Sekretaris)"
                />
                <Input
                  value={officer.name}
                  onChange={(e) => updateOfficer(idx, "name", e.target.value)}
                  placeholder="Nama lengkap pengurus"
                />
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Hapus baris pengurus"
                  onClick={() => removeOfficerRow(idx)}
                  className="text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        {feedback.kind === "error" && (
          <Alert variant="destructive">
            <AlertDescription>{feedback.message}</AlertDescription>
          </Alert>
        )}

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setEditing(false)}
          >
            Batal
          </Button>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="size-4 animate-spin" />}
            {form.id ? "Simpan Perubahan" : "Tambahkan Lembaga"}
          </Button>
        </div>
      </form>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {items.length} lembaga terdaftar (Komisariat Kecamatan, Peradah Desa &amp; STT)
        </p>
        <Button
          size="sm"
          onClick={() => {
            setForm(EMPTY_FORM)
            setEditing(true)
            setFeedback({ kind: "idle", message: "" })
          }}
        >
          <Plus className="size-4" />
          Tambah Lembaga
        </Button>
      </div>

      {feedback.kind === "success" && (
        <Alert>
          <AlertDescription>{feedback.message}</AlertDescription>
        </Alert>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-secondary/35 p-10 text-center text-sm text-muted-foreground">
          Belum ada Komisariat Kecamatan, Peradah Desa, atau STT yang ditambahkan.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex size-14 shrink-0 items-center justify-center">
                  <img
                    src={item.logo}
                    alt={`Logo ${item.name}`}
                    className="size-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Badge variant="outline" className="text-[10.5px]">
                    {LOCAL_UNIT_CATEGORY_LABELS[item.category]}
                  </Badge>
                  <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-foreground">
                    {item.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.desa
                      ? `${item.desa}, Kec. ${item.kecamatan}`
                      : `Kec. ${item.kecamatan}`}{" "}
                    · {item.period}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border/75 pt-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Users className="size-3.5 text-primary" />
                  {item.officers.length} pengurus
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="icon-sm"
                    variant="outline"
                    aria-label={`Edit ${item.name}`}
                    onClick={() => {
                      setForm({
                        id: item.id,
                        category: item.category,
                        name: item.name,
                        kecamatan: item.kecamatan,
                        desa: item.desa ?? "",
                        period: item.period,
                        logo: item.logo,
                        summary: item.summary ?? "",
                        secretariat: item.secretariat ?? "",
                        officers:
                          item.officers.length > 0
                            ? item.officers
                            : [{ role: "Ketua", name: "" }],
                      })
                      setEditing(true)
                      setFeedback({ kind: "idle", message: "" })
                    }}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="outline"
                    aria-label={`Hapus ${item.name}`}
                    className="text-destructive"
                    onClick={() => handleDelete(item)}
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
