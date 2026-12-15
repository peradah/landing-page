"use client"

import * as React from "react"
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { useConfirm } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import type { CmsAgendaRecord } from "@/lib/cms/types"

interface AgendaManagerProps {
  items: CmsAgendaRecord[]
  onItemsChange: (next: CmsAgendaRecord[]) => void
}

interface AgendaForm {
  id: string | null
  day: string
  month: string
  title: string
  location: string
  status: string
}

const EMPTY_FORM: AgendaForm = {
  id: null,
  day: "15",
  month: "JAN",
  title: "",
  location: "",
  status: "Terbuka untuk Umum",
}

export function AgendaManager({ items, onItemsChange }: AgendaManagerProps) {
  const confirm = useConfirm()
  const [form, setForm] = React.useState<AgendaForm>(EMPTY_FORM)
  const [saving, setSaving] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ kind: "idle", message: "" })
    try {
      const url = form.id ? `/api/cms/agendas/${form.id}` : "/api/cms/agendas"
      const res = await fetch(url, {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          day: form.day,
          month: form.month,
          title: form.title,
          location: form.location,
          status: form.status,
        }),
      })
      const json = (await res.json()) as {
        items?: CmsAgendaRecord[]
        error?: string
      }
      if (!res.ok || !json.items) {
        setFeedback({
          kind: "error",
          message: json.error ?? "Gagal menyimpan agenda.",
        })
        return
      }
      onItemsChange(json.items)
      setForm(EMPTY_FORM)
      setFeedback({
        kind: "success",
        message: form.id
          ? "Agenda berhasil diperbarui."
          : "Agenda baru ditambahkan.",
      })
    } catch {
      setFeedback({ kind: "error", message: "Gagal menghubungi server." })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item: CmsAgendaRecord) => {
    const ok = await confirm({
      title: "Hapus agenda kegiatan?",
      description: `Agenda "${item.title}" akan dihapus dari jadwal kegiatan publik.`,
      confirmLabel: "Hapus Agenda",
    })
    if (!ok) return
    const res = await fetch(`/api/cms/agendas/${item.id}`, { method: "DELETE" })
    const json = (await res.json()) as { items?: CmsAgendaRecord[] }
    if (res.ok && json.items) {
      onItemsChange(json.items)
      if (form.id === item.id) setForm(EMPTY_FORM)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-medium">
            {form.id ? "Sunting Agenda" : "Tambah Agenda Baru"}
          </h3>
          {form.id && (
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => setForm(EMPTY_FORM)}
            >
              Reset
            </Button>
          )}
        </div>

        {feedback.kind !== "idle" && (
          <Alert variant={feedback.kind === "error" ? "destructive" : "default"}>
            <AlertDescription>{feedback.message}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="agDay" className="text-xs font-medium">
              Tanggal
            </label>
            <Input
              id="agDay"
              required
              value={form.day}
              onChange={(e) => setForm((p) => ({ ...p, day: e.target.value }))}
              placeholder="21"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="agMonth" className="text-xs font-medium">
              Bulan
            </label>
            <Input
              id="agMonth"
              required
              value={form.month}
              onChange={(e) =>
                setForm((p) => ({ ...p, month: e.target.value.toUpperCase() }))
              }
              placeholder="DES"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="agTitle" className="text-xs font-medium">
            Nama Kegiatan
          </label>
          <Input
            id="agTitle"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Dharma Tula & Refleksi Akhir Tahun"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="agLocation" className="text-xs font-medium">
            Lokasi
          </label>
          <Input
            id="agLocation"
            required
            value={form.location}
            onChange={(e) =>
              setForm((p) => ({ ...p, location: e.target.value }))
            }
            placeholder="Pura Agung Mamuju"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="agStatus" className="text-xs font-medium">
            Status Pendaftaran
          </label>
          <Input
            id="agStatus"
            required
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            placeholder="Terbuka untuk Umum / Khusus Pengurus"
          />
        </div>

        <Button type="submit" disabled={saving} className="mt-1">
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Plus className="size-4" />
          )}
          {form.id ? "Simpan Perubahan" : "Tambahkan Agenda"}
        </Button>
      </form>

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
        {items.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Belum ada agenda terjadwal.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-4 p-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 min-w-[46px] flex-col items-center justify-center rounded-xl border border-border bg-secondary px-2 text-center tabular-nums">
                  <span className="text-sm leading-none font-bold">
                    {item.day}
                  </span>
                  <span className="mt-0.5 text-[10px] leading-none font-semibold text-primary uppercase">
                    {item.month}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground">
                    {item.title}
                  </h4>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.location} · {item.status}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  onClick={() =>
                    setForm({
                      id: item.id,
                      day: item.day,
                      month: item.month,
                      title: item.title,
                      location: item.location,
                      status: item.status,
                    })
                  }
                  aria-label={`Edit ${item.title}`}
                >
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => handleDelete(item)}
                  aria-label={`Hapus ${item.title}`}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
