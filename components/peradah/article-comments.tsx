"use client"

import * as React from "react"
import {
  CheckCircle2,
  CornerDownRight,
  MessageSquare,
  Pencil,
  Send,
  Trash2,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { playSoftTap, playSuccessChord } from "@/lib/beraksi-sound"
import type { NewsCommentRecord } from "@/lib/cms/types"
import { getInitials } from "@/lib/format"
import { containsProfanity, PROFANITY_ERROR_MESSAGE } from "@/lib/profanity"

const COMMENTER_NAME_KEY = "peradah:commenter-name"

interface ArticleCommentsProps {
  slug: string
  initialComments: NewsCommentRecord[]
  canModerate?: boolean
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
  canModerate = false,
}: ArticleCommentsProps) {
  const [comments, setComments] =
    React.useState<NewsCommentRecord[]>(initialComments)
  const [savedName, setSavedName] = React.useState("")
  const [editingName, setEditingName] = React.useState(false)
  const [authorName, setAuthorName] = React.useState("")
  const [content, setContent] = React.useState("")
  const [website, setWebsite] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [status, setStatus] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })

  // Reply state
  const [replyingToId, setReplyingToId] = React.useState<string | null>(null)
  const [replyName, setReplyName] = React.useState("")
  const [replyContent, setReplyContent] = React.useState("")
  const [replySubmitting, setReplySubmitting] = React.useState(false)
  const [replyError, setReplyError] = React.useState("")
  const [deletingId, setDeletingId] = React.useState<string | null>(null)

  React.useEffect(() => {
    try {
      const stored = window.localStorage.getItem(COMMENTER_NAME_KEY)?.trim()
      if (stored) {
        setSavedName(stored)
        setAuthorName(stored)
        setReplyName(stored)
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [])

  const persistName = (name: string) => {
    const trimmed = name.trim()
    setSavedName(trimmed)
    setAuthorName(trimmed)
    setReplyName(trimmed)
    setEditingName(false)
    try {
      window.localStorage.setItem(COMMENTER_NAME_KEY, trimmed)
    } catch {
      // Ignore storage restrictions
    }
  }

  const broadcastCount = (count: number) => {
    window.dispatchEvent(
      new CustomEvent(`peradah:article-comment:${slug}`, {
        detail: { count },
      })
    )
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const activeName = (
      savedName && !editingName ? savedName : authorName
    ).trim()
    const trimmedContent = content.trim()

    if (activeName.length < 2 || trimmedContent.length < 2) {
      setStatus({
        kind: "error",
        message: "Mohon isi nama Anda (minimal 2 karakter) dan komentar Anda.",
      })
      return
    }

    if (containsProfanity(activeName) || containsProfanity(trimmedContent)) {
      setStatus({
        kind: "error",
        message: PROFANITY_ERROR_MESSAGE,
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
          authorName: activeName,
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

      persistName(activeName)

      if (data?.comment) {
        setComments((prev) => {
          const next = [data.comment!, ...prev]
          broadcastCount(next.length)
          return next
        })
      }
      playSuccessChord()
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

  const handleReplySubmit = async (
    event: React.FormEvent<HTMLFormElement>,
    parentId: string
  ) => {
    event.preventDefault()
    if (replySubmitting) return

    const activeName = (savedName || replyName).trim()
    const trimmedReply = replyContent.trim()

    if (activeName.length < 2 || trimmedReply.length < 2) {
      setReplyError("Mohon isi nama dan balasan Anda terlebih dahulu.")
      return
    }

    if (containsProfanity(activeName) || containsProfanity(trimmedReply)) {
      setReplyError(PROFANITY_ERROR_MESSAGE)
      return
    }

    setReplySubmitting(true)
    setReplyError("")
    playSoftTap()

    try {
      const res = await fetch(`/api/news/${encodeURIComponent(slug)}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: activeName,
          content: trimmedReply,
          parentId,
          website,
        }),
      })

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean
        comment?: NewsCommentRecord
        error?: string
      } | null

      if (!res.ok) {
        setReplyError(
          data?.error ?? "Gagal mengirim balasan. Silakan coba lagi."
        )
        return
      }

      persistName(activeName)

      if (data?.comment) {
        setComments((prev) => {
          const next = [data.comment!, ...prev]
          broadcastCount(next.length)
          return next
        })
      }
      playSuccessChord()
      setReplyContent("")
      setReplyingToId(null)
    } catch {
      setReplyError("Koneksi terganggu. Silakan coba kembali.")
    } finally {
      setReplySubmitting(false)
    }
  }

  const handleDelete = async (commentId: string) => {
    if (deletingId) return
    setDeletingId(commentId)
    playSoftTap()
    try {
      const res = await fetch(
        `/api/news/${encodeURIComponent(slug)}/comments/${encodeURIComponent(commentId)}`,
        { method: "DELETE" }
      )
      const data = (await res.json().catch(() => null)) as {
        comments?: NewsCommentRecord[]
      } | null
      if (res.ok && data?.comments) {
        setComments(data.comments)
        broadcastCount(data.comments.length)
      }
    } finally {
      setDeletingId(null)
    }
  }

  // Group into top-level comments (newest first) and their replies (oldest first)
  const topLevelComments = React.useMemo(
    () => comments.filter((c) => !c.parentId),
    [comments]
  )

  const repliesByParent = React.useMemo(() => {
    const map = new Map<string, NewsCommentRecord[]>()
    for (const c of comments) {
      if (!c.parentId) continue
      const list = map.get(c.parentId) ?? []
      list.push(c)
      map.set(c.parentId, list)
    }
    for (const list of map.values()) {
      list.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      )
    }
    return map
  }, [comments])

  const openReplyBox = (targetParentId: string, mentionName?: string) => {
    playSoftTap()
    setReplyError("")
    setReplyingToId(targetParentId)
    setReplyContent(mentionName ? `@${mentionName} ` : "")
  }

  const showNameInput = !savedName || editingName

  return (
    <section
      id="komentar"
      aria-labelledby="komentar-heading"
      className="mt-12 flex flex-col gap-7"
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

      {/* Comment form — only Name (saved once) + Comment */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 rounded-2xl border border-border/85 bg-background p-5 sm:p-6"
      >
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
          {showNameInput ? (
            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel htmlFor="commentAuthorName">Nama</FieldLabel>
                {savedName && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthorName(savedName)
                      setEditingName(false)
                    }}
                    className="cursor-pointer text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
                  >
                    Batal
                  </button>
                )}
              </div>
              <Input
                id="commentAuthorName"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Nama Anda (cukup diisi sekali)"
                maxLength={80}
                autoComplete="name"
                required
              />
            </Field>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-secondary/50 px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/12 text-[11px] font-semibold text-primary"
                >
                  {getInitials(savedName)}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  Berkomentar sebagai{" "}
                  <strong className="font-semibold text-foreground">
                    {savedName}
                  </strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAuthorName(savedName)
                  setEditingName(true)
                }}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                <Pencil aria-hidden="true" className="size-3" />
                <span>Ganti</span>
              </button>
            </div>
          )}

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
              placeholder="Tulis komentar atau tanggapan Anda..."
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
      {topLevelComments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/80 px-5 py-8 text-center text-sm text-muted-foreground">
          Belum ada komentar. Jadilah yang pertama memberikan tanggapan untuk berita ini.
        </div>
      ) : (
        <ul className="divide-y divide-border/80 border-t border-b border-border/80">
          {topLevelComments.map((item) => {
            const replies = repliesByParent.get(item.id) ?? []
            const isReplyingHere = replyingToId === item.id

            return (
              <li key={item.id} className="flex flex-col gap-3 py-5">
                <div className="flex items-start gap-3.5">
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

                    <div className="mt-1 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openReplyBox(item.id)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
                      >
                        <CornerDownRight
                          aria-hidden="true"
                          className="size-3.5"
                        />
                        <span>Balas</span>
                      </button>

                      {canModerate && (
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-destructive/80 transition-colors hover:text-destructive disabled:opacity-50"
                          aria-label={`Hapus komentar dari ${item.authorName}`}
                        >
                          <Trash2 aria-hidden="true" className="size-3" />
                          <span>
                            {deletingId === item.id ? "Menghapus..." : "Hapus"}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Inline reply form */}
                {isReplyingHere && (
                  <form
                    onSubmit={(e) => handleReplySubmit(e, item.id)}
                    noValidate
                    className="ml-12 flex flex-col gap-3 rounded-xl border border-border/80 bg-secondary/30 p-3.5"
                  >
                    {!savedName && (
                      <Input
                        aria-label="Nama untuk balasan"
                        value={replyName}
                        onChange={(e) => setReplyName(e.target.value)}
                        placeholder="Nama Anda"
                        maxLength={80}
                        required
                      />
                    )}
                    <Textarea
                      aria-label="Tulis balasan"
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder={`Balas ${item.authorName}...`}
                      rows={2}
                      maxLength={1000}
                      autoFocus
                      required
                    />
                    {replyError && (
                      <p className="text-xs font-medium text-destructive">
                        {replyError}
                      </p>
                    )}
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 rounded-full px-3 text-xs"
                        onClick={() => {
                          setReplyingToId(null)
                          setReplyError("")
                        }}
                      >
                        Batal
                      </Button>
                      <Button
                        type="submit"
                        size="sm"
                        disabled={replySubmitting}
                        className="h-8 rounded-full px-4 text-xs"
                      >
                        {replySubmitting ? "Mengirim..." : "Kirim Balasan"}
                      </Button>
                    </div>
                  </form>
                )}

                {/* Indented replies */}
                {replies.length > 0 && (
                  <ul className="ml-11 flex flex-col gap-4 border-l border-border/80 pl-4 sm:ml-12 sm:pl-5">
                    {replies.map((reply) => (
                      <li key={reply.id} className="flex items-start gap-3">
                        <div
                          aria-hidden="true"
                          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-foreground/80"
                        >
                          {getInitials(reply.authorName)}
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="text-[13.5px] font-semibold text-foreground [overflow-wrap:anywhere]">
                              {reply.authorName}
                            </span>
                            <time
                              dateTime={reply.createdAt}
                              className="text-[11px] text-muted-foreground"
                            >
                              · {formatCommentDate(reply.createdAt)}
                            </time>
                          </div>
                          <p className="text-[14px] leading-6 whitespace-pre-line text-foreground/90 [overflow-wrap:anywhere]">
                            {reply.content}
                          </p>
                          <div className="mt-0.5 flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                openReplyBox(item.id, reply.authorName)
                              }
                              className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-medium text-muted-foreground transition-colors hover:text-primary"
                            >
                              <CornerDownRight
                                aria-hidden="true"
                                className="size-3"
                              />
                              <span>Balas</span>
                            </button>

                            {canModerate && (
                              <button
                                type="button"
                                disabled={deletingId === reply.id}
                                onClick={() => handleDelete(reply.id)}
                                className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-medium text-destructive/80 transition-colors hover:text-destructive disabled:opacity-50"
                                aria-label={`Hapus balasan dari ${reply.authorName}`}
                              >
                                <Trash2 aria-hidden="true" className="size-3" />
                                <span>
                                  {deletingId === reply.id
                                    ? "Menghapus..."
                                    : "Hapus"}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
