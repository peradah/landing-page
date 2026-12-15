"use client"

import * as React from "react"
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react"

import { ImagePickerField } from "@/components/dashboard/image-picker-field"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { useConfirm } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { CmsMediaMeta } from "@/lib/cms/types"
import type { ProgramDivision, ProgramEntry } from "@/lib/program-data"

interface ProgramManagerProps {
  divisions: ProgramDivision[]
  media: CmsMediaMeta[]
  onDivisionsChange: (next: ProgramDivision[]) => void
  onMediaUploaded: (asset: CmsMediaMeta) => void
}

interface EntryForm {
  id: string | null
  no: number
  title: string
  objective: string
  target: string
  timeline: string
}

export function ProgramManager({
  divisions,
  media,
  onDivisionsChange,
  onMediaUploaded,
}: ProgramManagerProps) {
  const confirm = useConfirm()
  const [selectedId, setSelectedId] = React.useState(divisions[0]?.id ?? "")
  const activeDivision =
    divisions.find((d) => d.id === selectedId) ?? divisions[0]

  const [divForm, setDivForm] = React.useState({
    name: activeDivision?.name ?? "",
    shortName: activeDivision?.shortName ?? "",
    wakilKetuaRole: activeDivision?.wakilKetuaRole ?? "",
    wakilKetuaName: activeDivision?.wakilKetuaName ?? "",
    koordinatorName: activeDivision?.koordinatorName ?? "",
    policy: activeDivision?.policy ?? "",
    image: activeDivision?.image ?? "/assets/kaderisasi.jpg",
  })

  const [entryForm, setEntryForm] = React.useState<EntryForm>({
    id: null,
    no: (activeDivision?.items.length ?? 0) + 1,
    title: "",
    objective: "",
    target: "",
    timeline: "",
  })

  const [savingDiv, setSavingDiv] = React.useState(false)
  const [savingEntry, setSavingEntry] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })

  const handleSelectDivision = (nextId: string) => {
    setSelectedId(nextId)
    const nextDiv = divisions.find((d) => d.id === nextId)
    if (!nextDiv) return
    setDivForm({
      name: nextDiv.name,
      shortName: nextDiv.shortName,
      wakilKetuaRole: nextDiv.wakilKetuaRole,
      wakilKetuaName: nextDiv.wakilKetuaName,
      koordinatorName: nextDiv.koordinatorName,
      policy: nextDiv.policy,
      image: nextDiv.image,
    })
    setEntryForm({
      id: null,
      no: nextDiv.items.length + 1,
      title: "",
      objective: "",
      target: "",
      timeline: "",
    })
    setFeedback({ kind: "idle", message: "" })
  }

  if (!activeDivision) {
    return (
      <div className="rounded-2xl border border-border p-8 text-sm text-muted-foreground">
        Belum ada bidang program kerja.
      </div>
    )
  }

  const handleSaveDivision = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingDiv(true)
    setFeedback({ kind: "idle", message: "" })
    try {
      const res = await fetch("/api/cms/programs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "division",
          id: activeDivision.id,
          ...divForm,
        }),
      })
      const json = (await res.json()) as {
        divisions?: ProgramDivision[]
        error?: string
      }
      if (!res.ok || !json.divisions) {
        setFeedback({
          kind: "error",
          message: json.error ?? "Gagal memperbarui bidang.",
        })
        return
      }
      onDivisionsChange(json.divisions)
      setFeedback({
        kind: "success",
        message: `Profil ${divForm.shortName} berhasil diperbarui.`,
      })
    } finally {
      setSavingDiv(false)
    }
  }

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingEntry(true)
    setFeedback({ kind: "idle", message: "" })
    try {
      const isEdit = Boolean(entryForm.id)
      const url = isEdit
        ? `/api/cms/programs/${entryForm.id}`
        : "/api/cms/programs"
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEdit
            ? {
                divisionId: activeDivision.id,
                no: Number(entryForm.no),
                title: entryForm.title,
                objective: entryForm.objective,
                target: entryForm.target,
                timeline: entryForm.timeline,
              }
            : {
                kind: "entry",
                divisionId: activeDivision.id,
                no: Number(entryForm.no),
                title: entryForm.title,
                objective: entryForm.objective,
                target: entryForm.target,
                timeline: entryForm.timeline,
              }
        ),
      })
      const json = (await res.json()) as {
        divisions?: ProgramDivision[]
        error?: string
      }
      if (!res.ok || !json.divisions) {
        setFeedback({
          kind: "error",
          message: json.error ?? "Gagal menyimpan program kerja.",
        })
        return
      }
      onDivisionsChange(json.divisions)
      setEntryForm({
        id: null,
        no: activeDivision.items.length + (isEdit ? 1 : 2),
        title: "",
        objective: "",
        target: "",
        timeline: "",
      })
      setFeedback({
        kind: "success",
        message: isEdit
          ? "Program kerja diperbarui."
          : "Program kerja baru ditambahkan.",
      })
    } finally {
      setSavingEntry(false)
    }
  }

  const handleDeleteEntry = async (entry: ProgramEntry) => {
    const ok = await confirm({
      title: "Hapus program kerja?",
      description: `Program "${entry.title}" akan dihapus dari bidang ini.`,
      confirmLabel: "Hapus Program",
    })
    if (!ok) return
    const res = await fetch(`/api/cms/programs/${entry.id}`, {
      method: "DELETE",
    })
    const json = (await res.json()) as { divisions?: ProgramDivision[] }
    if (res.ok && json.divisions) {
      onDivisionsChange(json.divisions)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="progDivSelect" className="text-xs font-semibold">
          Pilih Bidang:
        </label>
        <select
          id="progDivSelect"
          value={activeDivision.id}
          onChange={(e) => handleSelectDivision(e.target.value)}
          className="h-9 max-w-full rounded-lg border border-input bg-background px-3 text-sm font-medium"
        >
          {divisions.map((div) => (
            <option key={div.id} value={div.id}>
              {div.num}. {div.name} ({div.items.length} program)
            </option>
          ))}
        </select>
      </div>

      {feedback.kind !== "idle" && (
        <Alert variant={feedback.kind === "error" ? "destructive" : "default"}>
          <AlertDescription>{feedback.message}</AlertDescription>
        </Alert>
      )}

      <form
        onSubmit={handleSaveDivision}
        className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-5"
      >
        <h3 className="font-serif text-xl font-medium">
          Informasi Bidang {activeDivision.num}
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Nama Lengkap Bidang</label>
            <Input
              required
              value={divForm.name}
              onChange={(e) =>
                setDivForm((p) => ({ ...p, name: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Nama Ringkas</label>
            <Input
              required
              value={divForm.shortName}
              onChange={(e) =>
                setDivForm((p) => ({ ...p, shortName: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Wakil Ketua</label>
            <Input
              required
              value={divForm.wakilKetuaName}
              onChange={(e) =>
                setDivForm((p) => ({ ...p, wakilKetuaName: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Koordinator Bidang</label>
            <Input
              required
              value={divForm.koordinatorName}
              onChange={(e) =>
                setDivForm((p) => ({ ...p, koordinatorName: e.target.value }))
              }
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium">Arah Kebijakan Bidang</label>
          <Textarea
            required
            rows={2}
            value={divForm.policy}
            onChange={(e) =>
              setDivForm((p) => ({ ...p, policy: e.target.value }))
            }
          />
        </div>
        <ImagePickerField
          label="Ilustrasi Bidang (tampil di Beranda)"
          value={divForm.image}
          onChange={(image) => setDivForm((p) => ({ ...p, image }))}
          media={media}
          onMediaUploaded={onMediaUploaded}
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={savingDiv}>
            {savingDiv && <Loader2 className="size-4 animate-spin" />}
            Simpan Info Bidang
          </Button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <form
          onSubmit={handleSaveEntry}
          className="flex flex-col gap-3.5 rounded-2xl border border-border bg-background p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-medium">
              {entryForm.id ? "Sunting Program" : "Tambah Program Kerja"}
            </h3>
            {entryForm.id && (
              <Button
                type="button"
                size="xs"
                variant="ghost"
                onClick={() =>
                  setEntryForm({
                    id: null,
                    no: activeDivision.items.length + 1,
                    title: "",
                    objective: "",
                    target: "",
                    timeline: "",
                  })
                }
              >
                Batal Edit
              </Button>
            )}
          </div>

          <div className="grid grid-cols-[80px_1fr] gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium">No.</label>
              <Input
                type="number"
                min={1}
                required
                value={String(entryForm.no)}
                onChange={(e) =>
                  setEntryForm((p) => ({ ...p, no: Number(e.target.value) || 1 }))
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium">Nama Program</label>
              <Input
                required
                value={entryForm.title}
                onChange={(e) =>
                  setEntryForm((p) => ({ ...p, title: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Tujuan / Deskripsi</label>
            <Textarea
              required
              rows={3}
              value={entryForm.objective}
              onChange={(e) =>
                setEntryForm((p) => ({ ...p, objective: e.target.value }))
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Sasaran</label>
            <Input
              required
              value={entryForm.target}
              onChange={(e) =>
                setEntryForm((p) => ({ ...p, target: e.target.value }))
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium">Waktu Pelaksanaan</label>
            <Input
              required
              value={entryForm.timeline}
              onChange={(e) =>
                setEntryForm((p) => ({ ...p, timeline: e.target.value }))
              }
              placeholder="Contoh: Triwulan II 2027 / Rutin Tahunan"
            />
          </div>

          <Button type="submit" disabled={savingEntry} className="mt-1">
            {savingEntry ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Plus className="size-4" />
            )}
            {entryForm.id ? "Simpan Program" : "Tambah Program"}
          </Button>
        </form>

        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
          {activeDivision.items.map((item) => (
            <div key={item.id} className="flex items-start gap-3 p-4">
              <span className="mt-0.5 font-serif text-lg font-medium text-primary italic">
                {String(item.no).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-semibold">{item.title}</h4>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.objective}
                </p>
                <div className="mt-1.5 text-[11px] text-muted-foreground">
                  <strong className="text-foreground">Sasaran:</strong>{" "}
                  {item.target} ·{" "}
                  <strong className="text-foreground">Jadwal:</strong>{" "}
                  {item.timeline}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  onClick={() =>
                    setEntryForm({
                      id: item.id,
                      no: item.no,
                      title: item.title,
                      objective: item.objective,
                      target: item.target,
                      timeline: item.timeline,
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
                  onClick={() => handleDeleteEntry(item)}
                  aria-label={`Hapus ${item.title}`}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
