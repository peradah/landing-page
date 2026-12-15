"use client"

import * as React from "react"
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useConfirm } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { OrgPerson, OrgTier } from "@/lib/pengurus-tree-data"

interface PengurusManagerProps {
  items: OrgPerson[]
  onItemsChange: (next: OrgPerson[]) => void
}

const TIER_OPTIONS: { value: OrgTier; label: string }[] = [
  { value: "penasihat", label: "Dewan Penasihat" },
  { value: "pimpinan", label: "Pimpinan Tertinggi" },
  { value: "harian", label: "Pengurus Harian" },
  { value: "bidang", label: "Koordinator Bidang" },
  { value: "anggota", label: "Anggota Bidang" },
]

interface PersonForm {
  id: string | null
  name: string
  role: string
  division: string
  tier: OrgTier
  tierLabel: string
  tint: OrgPerson["tint"]
  period: string
  district: string
  focus: string
  bio: string
  responsibilitiesText: string
  email: string
  schedule: string
  parentId: string
}

const EMPTY_PERSON: PersonForm = {
  id: null,
  name: "",
  role: "",
  division: "Pengurus Harian",
  tier: "anggota",
  tierLabel: "Anggota Bidang",
  tint: "tint-crimson",
  period: "2026–2029",
  district: "Kabupaten Mamuju",
  focus: "",
  bio: "",
  responsibilitiesText: "",
  email: "",
  schedule: "",
  parentId: "ketua",
}

export function PengurusManager({
  items,
  onItemsChange,
}: PengurusManagerProps) {
  const confirm = useConfirm()
  const [query, setQuery] = React.useState("")
  const [editing, setEditing] = React.useState(false)
  const [form, setForm] = React.useState<PersonForm>(EMPTY_PERSON)
  const [saving, setSaving] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((p) =>
      `${p.name} ${p.role} ${p.division} ${p.tierLabel}`
        .toLowerCase()
        .includes(q)
    )
  }, [items, query])

  const startEdit = (p: OrgPerson) => {
    setForm({
      id: p.id,
      name: p.name,
      role: p.role,
      division: p.division,
      tier: p.tier,
      tierLabel: p.tierLabel,
      tint: p.tint,
      period: p.period,
      district: p.district,
      focus: p.focus,
      bio: p.bio,
      responsibilitiesText: p.responsibilities.join("\n"),
      email: p.email ?? "",
      schedule: p.schedule ?? "",
      parentId: p.parentId ?? "",
    })
    setFeedback({ kind: "idle", message: "" })
    setEditing(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ kind: "idle", message: "" })

    const responsibilities = form.responsibilitiesText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)

    try {
      const url = form.id
        ? `/api/cms/pengurus/${form.id}`
        : "/api/cms/pengurus"
      const res = await fetch(url, {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          role: form.role,
          division: form.division,
          tier: form.tier,
          tierLabel: form.tierLabel,
          tint: form.tint,
          period: form.period,
          district: form.district,
          focus: form.focus,
          bio: form.bio,
          responsibilities,
          programs: [],
          email: form.email || null,
          schedule: form.schedule || null,
          parentId: form.parentId || null,
        }),
      })
      const json = (await res.json()) as {
        items?: OrgPerson[]
        error?: string
      }
      if (!res.ok || !json.items) {
        setFeedback({
          kind: "error",
          message: json.error ?? "Gagal menyimpan data pengurus.",
        })
        return
      }
      onItemsChange(json.items)
      setEditing(false)
      setFeedback({
        kind: "success",
        message: form.id
          ? "Data pengurus diperbarui."
          : "Pengurus baru ditambahkan ke bagan.",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (p: OrgPerson) => {
    const ok = await confirm({
      title: "Hapus data pengurus?",
      description: `"${p.name}" (${p.role}) akan dihapus dari struktur kepengurusan organisasi.`,
      confirmLabel: "Hapus Pengurus",
    })
    if (!ok) return
    const res = await fetch(`/api/cms/pengurus/${p.id}`, { method: "DELETE" })
    const json = (await res.json()) as { items?: OrgPerson[] }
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
            {form.id ? "Sunting Pengurus" : "Tambah Pengurus Baru"}
          </h3>
          <Button
            type="button"
            size="sm"
            variant="outline"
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Nama Lengkap</label>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Jabatan</label>
            <Input
              required
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Bidang / Unit</label>
            <Input
              required
              value={form.division}
              onChange={(e) =>
                setForm((p) => ({ ...p, division: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Tingkatan Struktur</label>
            <select
              value={form.tier}
              onChange={(e) => {
                const tier = e.target.value as OrgTier
                const found = TIER_OPTIONS.find((t) => t.value === tier)
                setForm((p) => ({
                  ...p,
                  tier,
                  tierLabel: found?.label ?? p.tierLabel,
                }))
              }}
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
            >
              {TIER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Atasan Langsung (Node Induk)</label>
            <select
              value={form.parentId}
              onChange={(e) =>
                setForm((p) => ({ ...p, parentId: e.target.value }))
              }
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
            >
              <option value="">Tidak ada (Akar / Dewan Penasihat)</option>
              {items
                .filter((other) => other.id !== form.id)
                .map((other) => (
                  <option key={other.id} value={other.id}>
                    {other.name} — {other.role}
                  </option>
                ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Warna Avatar</label>
            <select
              value={form.tint}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  tint: e.target.value as OrgPerson["tint"],
                }))
              }
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
            >
              <option value="tint-crimson">Merah Tridatu (Crimson)</option>
              <option value="tint-obsidian">Hitam Arang (Obsidian)</option>
              <option value="tint-blush">Merah Muda Lembut (Blush)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium">Fokus Peran</label>
          <Textarea
            required
            rows={2}
            value={form.focus}
            onChange={(e) => setForm((p) => ({ ...p, focus: e.target.value }))}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium">Profil Singkat (Bio)</label>
          <Textarea
            required
            rows={3}
            value={form.bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium">
            Tugas Pokok (1 baris per poin)
          </label>
          <Textarea
            rows={3}
            value={form.responsibilitiesText}
            onChange={(e) =>
              setForm((p) => ({ ...p, responsibilitiesText: e.target.value }))
            }
          />
        </div>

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
            Simpan Pengurus
          </Button>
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
            placeholder="Cari nama, jabatan, bidang..."
            className="pl-9"
          />
        </div>
        <Button
          onClick={() => {
            setForm(EMPTY_PERSON)
            setEditing(true)
          }}
        >
          <Plus className="size-4" />
          Tambah Pengurus
        </Button>
      </div>

      {feedback.kind !== "idle" && (
        <Alert variant={feedback.kind === "error" ? "destructive" : "default"}>
          <AlertDescription>{feedback.message}</AlertDescription>
        </Alert>
      )}

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
        {filtered.map((person) => (
          <div
            key={person.id}
            className="flex flex-wrap items-center justify-between gap-3 p-4"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold">{person.name}</span>
                <Badge variant="secondary">{person.tierLabel}</Badge>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {person.role} · {person.division}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => startEdit(person)}
              >
                <Pencil className="size-3.5" />
                Edit
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                onClick={() => handleDelete(person)}
                aria-label={`Hapus ${person.name}`}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
