"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LogOut, ShieldAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

export function AccessDeniedCard({ email }: { email: string }) {
  const router = useRouter()
  const [loading, setLoading] = React.useState(false)

  const handleSignOut = async () => {
    setLoading(true)
    await authClient.signOut()
    router.replace("/dashboard/login")
    router.refresh()
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-secondary/50 px-5 py-12">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border border-border bg-background p-8 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="size-6" />
        </span>
        <h1 className="font-serif text-3xl font-medium">Akses Ditolak</h1>
        <p className="text-sm text-muted-foreground">
          Akun <strong className="text-foreground">{email}</strong> tidak
          memiliki peran Admin atau Editor untuk mengakses CMS ini.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button variant="outline" render={<Link href="/" />}>
            Kembali ke Beranda
          </Button>
          <Button onClick={handleSignOut} disabled={loading}>
            <LogOut className="size-4" />
            Keluar &amp; Ganti Akun
          </Button>
        </div>
      </div>
    </div>
  )
}
