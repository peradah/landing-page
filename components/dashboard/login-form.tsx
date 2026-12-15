"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Lock, ShieldPlus } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"

interface LoginFormProps {
  hasAdmin: boolean
}

export function DashboardLoginForm({ hasAdmin }: LoginFormProps) {
  const router = useRouter()
  const [setupMode, setSetupMode] = React.useState(!hasAdmin)
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError("")

    try {
      if (setupMode) {
        const res = await fetch("/api/cms/setup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        })
        const json = (await res.json()) as { ok?: boolean; error?: string }
        if (!res.ok) {
          setError(json.error ?? "Gagal membuat akun admin pertama.")
          if (res.status === 403) setSetupMode(false)
          return
        }

        // Sign in explicitly to ensure browser session cookie is established
        const signInRes = await authClient.signIn.email({
          email,
          password,
        })
        if (signInRes.error) {
          setError(
            signInRes.error.message ??
              "Akun admin dibuat, tetapi gagal masuk otomatis. Silakan login."
          )
          setSetupMode(false)
          return
        }

        router.replace("/dashboard")
        router.refresh()
        return
      }

      const result = await authClient.signIn.email({
        email,
        password,
      })

      if (result.error) {
        setError(
          result.error.message || "Email atau kata sandi tidak sesuai."
        )
        return
      }

      router.replace("/dashboard")
      router.refresh()
    } catch {
      setError("Terjadi gangguan koneksi saat mencoba masuk.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-secondary/50 px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-border bg-background p-7 shadow-xs md:p-9">
        <div className="flex items-center gap-3">
          <img
            src="/assets/logo-peradah.png"
            alt="Logo Peradah Indonesia"
            className="size-11 rounded-full object-contain"
          />
          <div>
            <div className="text-sm font-semibold text-foreground">
              Peradah Mamuju CMS
            </div>
            <div className="text-xs text-primary">
              Panel Pengelolaan Konten
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground">
            {setupMode ? "Buat Akun Admin Pertama" : "Masuk ke Dashboard"}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {setupMode
              ? "Belum ada akun admin di database. Daftarkan akun admin utama untuk mulai mengelola konten."
              : "Gunakan email dan kata sandi admin atau editor untuk mengakses CMS."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {setupMode && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="adminName" className="text-xs font-medium">
                Nama Lengkap Admin
              </label>
              <Input
                id="adminName"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Admin Peradah Mamuju"
                autoComplete="name"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="adminEmail" className="text-xs font-medium">
              Email
            </label>
            <Input
              id="adminEmail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@peradahmamuju.or.id"
              autoComplete="email"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="adminPassword" className="text-xs font-medium">
              Kata Sandi
            </label>
            <Input
              id="adminPassword"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              autoComplete={setupMode ? "new-password" : "current-password"}
            />
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="mt-2 h-11 rounded-full"
          >
            {submitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : setupMode ? (
              <ShieldPlus className="size-4" />
            ) : (
              <Lock className="size-4" />
            )}
            {setupMode ? "Buat Admin & Masuk" : "Masuk ke CMS"}
          </Button>
        </form>

        <div className="mt-6 border-t border-border pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-3.5" />
            Kembali ke situs utama
          </Link>
        </div>
      </div>
    </div>
  )
}
