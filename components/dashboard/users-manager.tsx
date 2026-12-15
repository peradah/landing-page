"use client"

import * as React from "react"
import { Loader2, Trash2, UserPlus } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useConfirm } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import type { CmsRole, CmsUserRecord } from "@/lib/cms/types"

interface UsersManagerProps {
  currentUserId: string
  items: CmsUserRecord[]
  onItemsChange: (next: CmsUserRecord[]) => void
}

export function UsersManager({
  currentUserId,
  items,
  onItemsChange,
}: UsersManagerProps) {
  const confirm = useConfirm()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [role, setRole] = React.useState<CmsRole>("editor")
  const [saving, setSaving] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ kind: "idle", message: "" })
    try {
      const res = await fetch("/api/cms/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      })
      const json = (await res.json()) as {
        items?: CmsUserRecord[]
        error?: string
      }
      if (!res.ok || !json.items) {
        setFeedback({
          kind: "error",
          message: json.error ?? "Gagal membuat akun pengguna.",
        })
        return
      }
      onItemsChange(json.items)
      setName("")
      setEmail("")
      setPassword("")
      setRole("editor")
      setFeedback({
        kind: "success",
        message: "Akun baru berhasil dibuat dan siap digunakan login.",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleRoleUpdate = async (id: string, nextRole: CmsRole) => {
    const res = await fetch(`/api/cms/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    })
    const json = (await res.json()) as {
      items?: CmsUserRecord[]
      error?: string
    }
    if (res.ok && json.items) {
      onItemsChange(json.items)
    } else if (json.error) {
      setFeedback({ kind: "error", message: json.error })
    }
  }

  const handleDelete = async (user: CmsUserRecord) => {
    const ok = await confirm({
      title: "Hapus akun pengelola?",
      description: `Akun ${user.email} tidak lagi dapat masuk ke dashboard CMS.`,
      confirmLabel: "Hapus Akun",
    })
    if (!ok) return
    const res = await fetch(`/api/cms/users/${user.id}`, { method: "DELETE" })
    const json = (await res.json()) as {
      items?: CmsUserRecord[]
      error?: string
    }
    if (res.ok && json.items) {
      onItemsChange(json.items)
    } else if (json.error) {
      setFeedback({ kind: "error", message: json.error })
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <form
        onSubmit={handleCreate}
        className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-5"
      >
        <div>
          <h3 className="font-serif text-xl font-medium">
            Tambah Admin / Editor
          </h3>
          <p className="text-xs text-muted-foreground">
            Admin memiliki kendali penuh termasuk kelola akun. Editor dapat menulis berita, mengunggah gambar, dan menyunting konten.
          </p>
        </div>

        {feedback.kind !== "idle" && (
          <Alert variant={feedback.kind === "error" ? "destructive" : "default"}>
            <AlertDescription>{feedback.message}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium">Nama Lengkap</label>
          <Input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Made Kariana"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium">Email</label>
          <Input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="editor@peradahmamuju.or.id"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium">Kata Sandi Awal (min. 8 karakter)</label>
          <Input
            required
            type="password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium">Peran (Authorization Role)</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as CmsRole)}
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="editor">Editor Konten</option>
            <option value="admin">Admin Utama</option>
            <option value="user">Pengguna Biasa (Tanpa Akses CMS)</option>
          </select>
        </div>

        <Button type="submit" disabled={saving}>
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <UserPlus className="size-4" />
          )}
          Buat Akun
        </Button>
      </form>

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
        {items.map((user) => {
          const isSelf = user.id === currentUserId
          return (
            <div
              key={user.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{user.name}</span>
                  {isSelf && <Badge variant="secondary">Anda</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  disabled={isSelf}
                  value={user.role}
                  onChange={(e) =>
                    handleRoleUpdate(user.id, e.target.value as CmsRole)
                  }
                  className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs font-medium disabled:opacity-60"
                  aria-label={`Peran ${user.email}`}
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="user">User</option>
                </select>
                {!isSelf && (
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    onClick={() => handleDelete(user)}
                    aria-label={`Hapus ${user.email}`}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
