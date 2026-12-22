"use client"

import * as React from "react"
import { CheckCircle2, MessageSquare, Send } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { playSoftTap, playSuccessChord } from "@/lib/beraksi-sound"
import type { NewsCommentRecord } from "@/lib/cms/types"
import { getInitials } from "@/lib/format"

interface ArticleCommentsProps {
  slug: string
  initialComments: NewsCommentRecord[]
}

function formatCommentDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export function ArticleComments({
  slug,
  initialComments,
}: ArticleCommentsProps) {
  const [comments, setComments] =
    React.useState<NewsCommentRecord[]>(initialComments)
  const [authorName, setAuthorName] = React.useState("")
  const [authorOrigin, setAuthorOrigin] = React.useState("")
  const [content, setContent] = React.useState("")
  const [website, setWebsite] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [status, setStatus] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const trimmedName = authorName.trim()
    const trimmedContent = content.trim()
    const trimmedOrigin = authorOrigin.trim()

    if (trimmedName.length < 2 || trimmedContent.length < 3) {
      setStatus({
        kind: "error",
        message: "Mohon isi nama Anda (minimal 2 karakter) dan komentar Anda.",
      })
      return
    }

    setIsSubmitting(true)
    setStatus({ kind: "idle", message: "" })
    playSoftTap()

    try {
      const res = await fetch(`/api/news/${encodeURIComponent(slug)}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: trimmedName,
          authorOrigin: trimmedOrigin,
          content: trimmedContent,
          website,
        }),
      })

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean
        comment?: NewsCommentRecord
        error?: string
      } | null

      if (!res.ok) {
        setStatus({
          kind: "error",
          message:
            data?.error ?? "Gagal mengirim komentar. Silakan coba lagi.",
        })
        return
      }

      if (data?.comment) {
        setComments((prev) => {
          const next = [data.comment!, ...prev]
          window.dispatchEvent(
            new CustomEvent(`peradah:article-comment:${slug}`, {
              detail: { count: next.length },
            })
          )
          return next
        })
      }
      playSuccessChord()
      setAuthorName("")
      setAuthorOrigin("")
      setContent("")
      setStatus({
        kind: "success",
        message: "Terima kasih, komentar Anda telah ditambahkan.",
      })
    } catch {
      setStatus({
        kind: "error",
        message:
          "Koneksi terganggu. Mohon periksa jaringan Anda dan coba kembali.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      id="komentar"
      aria-labelledby="komentar-heading"
      className="mt-14 flex flex-col gap-7"
    >
      <div className="flex items-baseline justify-between gap-4 border-b border-border/80 pb-4">
        <div className="flex items-center gap-2.5">
          <MessageSquare
            aria-hidden="true"
            className="size-4 shrink-0 text-primary"
          />
          <h2
            id="komentar-heading"
            className="font-serif text-[28px] leading-tight font-medium tracking-[-0.02em] text-foreground"
          >
            Komentar <em className="text-primary italic">Pembaca</em>
          </h2>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-muted-foreground">
          {comments.length} komentar
        </span>
      </div>

      {/* Comment form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 rounded-2xl border border-border/85 bg-background p-5 sm:p-6"
      >
        {/* Hidden honeypot for anti-spam */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <FieldGroup className="gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="commentAuthorName">Nama Lengkap</FieldLabel>
              <Input
                id="commentAuthorName"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Contoh: Ni Luh Sari"
                maxLength={80}
                autoComplete="name"
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="commentAuthorOrigin">
                Asal / Kecamatan (Opsional)
              </FieldLabel>
              <Input
                id="commentAuthorOrigin"
                value={authorOrigin}
                onChange={(e) => setAuthorOrigin(e.target.value)}
                placeholder="Contoh: Kec. Mamuju"
                maxLength={80}
              />
            </Field>
          </div>

          <Field>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor="commentContent">Tulis Komentar</FieldLabel>
              <span className="text-[11px] text-muted-foreground">
                {content.length}/1000
              </span>
            </div>
            <Textarea
              id="commentContent"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Bagikan tanggapan, apresiasi, atau pertanyaan Anda terkait berita ini..."
              rows={3}
              maxLength={1000}
              required
            />
          </Field>
        </FieldGroup>

        {status.kind !== "idle" && (
          <Alert variant={status.kind === "error" ? "destructive" : "default"}>
            <CheckCircle2 />
            <AlertTitle>
              {status.kind === "error"
                ? "Tidak Dapat Mengirim"
                : "Komentar Terkirim"}
            </AlertTitle>
            <AlertDescription>{status.message}</AlertDescription>
          </Alert>
        )}

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-10 rounded-full px-5 text-[13px]"
          >
            <Send aria-hidden="true" className="size-3.5" />
            <span>{isSubmitting ? "Mengirim..." : "Kirim Komentar"}</span>
          </Button>
        </div>
      </form>

      {/* Comment list */}
      {comments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/80 px-5 py-8 text-center text-sm text-muted-foreground">
          Belum ada komentar. Jadilah yang pertama memberikan tanggapan untuk berita ini.
        </div>
      ) : (
        <ul className="divide-y divide-border/80 border-t border-b border-border/80">
          {comments.map((item) => (
            <li key={item.id} className="flex items-start gap-3.5 py-5">
              <div
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
              >
                {getInitials(item.authorName)}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-sm font-semibold text-foreground [overflow-wrap:anywhere]">
                    {item.authorName}
                  </span>
                  {item.authorOrigin && (
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {item.authorOrigin}
                    </span>
                  )}
                  <time
                    dateTime={item.createdAt}
                    className="text-[11.5px] text-muted-foreground"
                  >
                    · {formatCommentDate(item.createdAt)}
                  </time>
                </div>
                <p className="text-[14.5px] leading-6 whitespace-pre-line text-foreground/90 [overflow-wrap:anywhere]">
                  {item.content}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
