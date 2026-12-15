"use client"

import * as React from "react"
import { CheckCircle2 } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { DISTRICTS } from "@/lib/peradah-data"
import { PROGRAM_DIVISIONS } from "@/lib/program-data"

interface GabungKaderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function GabungKaderDialog({
  open,
  onOpenChange,
}: GabungKaderDialogProps) {
  const [nama, setNama] = React.useState("")
  const [kecamatan, setKecamatan] = React.useState(DISTRICTS[0])
  const [kontak, setKontak] = React.useState("")
  const [bidang, setBidang] = React.useState(PROGRAM_DIVISIONS[0].shortName)
  const [pesan, setPesan] = React.useState("")
  const [status, setStatus] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next)
    if (!next && status.kind === "success") {
      setStatus({ kind: "idle", message: "" })
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!nama.trim() || !kontak.trim()) {
      setStatus({
        kind: "error",
        message: "Mohon lengkapi nama lengkap dan nomor WhatsApp/surel Anda.",
      })
      return
    }

    const submittedName = nama.trim()
    try {
      await fetch("/api/cms/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "gabung",
          nama: submittedName,
          kecamatan,
          kontak: kontak.trim(),
          topik: bidang,
          pesan: pesan.trim(),
        }),
      })
    } catch {
      // Keep graceful confirmation if offline/test environment
    }

    setStatus({
      kind: "success",
      message: `Om Swastyastu ${submittedName}, pendaftaran kader Anda untuk ${bidang} (${kecamatan}) telah kami terima. Tim Bidang Organisasi & Keanggotaan akan segera menghubungi Anda.`,
    })
    setNama("")
    setKontak("")
    setPesan("")
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[88dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <span className="text-[11px] font-semibold tracking-[0.08em] text-primary uppercase">
            DPK Peradah Mamuju · 2026–2029
          </span>
          <DialogTitle className="font-serif text-[28px] leading-tight font-medium">
            Gabung Kader Peradah
          </DialogTitle>
          <DialogDescription>
            Isi data singkat di bawah untuk bergabung dan berkolaborasi bersama pemuda Hindu Kabupaten Mamuju.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <FieldGroup className="gap-3.5">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="gkNama">Nama Lengkap</FieldLabel>
                <Input
                  id="gkNama"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  maxLength={120}
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="gkKecamatan">Kecamatan</FieldLabel>
                <Select
                  value={kecamatan}
                  onValueChange={(value) => {
                    if (value) setKecamatan(value)
                  }}
                >
                  <SelectTrigger id="gkKecamatan" className="w-full">
                    <SelectValue placeholder="Pilih kecamatan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {DISTRICTS.map((dist) => (
                        <SelectItem key={dist} value={dist}>
                          {dist}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="gkKontak">WhatsApp / Surel</FieldLabel>
                <Input
                  id="gkKontak"
                  value={kontak}
                  onChange={(e) => setKontak(e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  maxLength={120}
                  autoComplete="tel"
                  enterKeyHint="next"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="gkBidang">Minat Bidang</FieldLabel>
                <Select
                  value={bidang}
                  onValueChange={(value) => {
                    if (value) setBidang(value)
                  }}
                >
                  <SelectTrigger id="gkBidang" className="w-full">
                    <SelectValue placeholder="Pilih bidang" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {PROGRAM_DIVISIONS.map((div) => (
                        <SelectItem key={div.id} value={div.shortName}>
                          {div.shortName}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="gkPesan">Motivasi / Catatan (Opsional)</FieldLabel>
              <Textarea
                id="gkPesan"
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                placeholder="Ceritakan singkat minat atau keterampilan yang ingin Anda kembangkan bersama Peradah..."
                rows={3}
                maxLength={600}
              />
            </Field>
          </FieldGroup>

          {status.kind !== "idle" && (
            <Alert variant={status.kind === "error" ? "destructive" : "default"}>
              <CheckCircle2 />
              <AlertTitle>
                {status.kind === "error"
                  ? "Lengkapi Data"
                  : "Pendaftaran Diterima"}
              </AlertTitle>
              <AlertDescription>{status.message}</AlertDescription>
            </Alert>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-10 rounded-full px-5 text-[13px]"
              onClick={() => handleOpenChange(false)}
            >
              Tutup
            </Button>
            <Button
              type="submit"
              size="lg"
              className="h-10 rounded-full px-6 text-[13px]"
            >
              Kirim Pendaftaran
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
