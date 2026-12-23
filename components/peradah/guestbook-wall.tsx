"use client"

import * as React from "react"
import {
  CheckCircle2,
  LayoutGrid,
  Pencil,
  Plus,
  Send,
  Shuffle,
  X,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { GuestbookDoodlePad } from "@/components/peradah/guestbook-doodle-pad"
import { GuestbookSticker } from "@/components/peradah/guestbook-sticker"
import { SiteNavbar } from "@/components/peradah/site-navbar"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  playHeartPop,
  playSoftTap,
  playStickerStick,
  playSuccessChord,
} from "@/lib/beraksi-sound"
import type { GuestbookNoteRecord } from "@/lib/cms/types"
import { getInitials } from "@/lib/format"
import {
  GUESTBOOK_COLOR_KEYS,
  GUESTBOOK_PAPER_THEMES,
  GUESTBOOK_STICKER_STYLES,
  GUESTBOOK_VINYL_SHAPES,
  type GuestbookNoteColor,
  type GuestbookStickerStyle,
  type GuestbookStroke,
  type GuestbookVinylShape,
} from "@/lib/guestbook"
import { containsProfanity, PROFANITY_ERROR_MESSAGE } from "@/lib/profanity"
import { cn } from "@/lib/utils"

const COMMENTER_NAME_KEY = "peradah:commenter-name"
const LIKED_NOTES_KEY = "peradah:guestbook-liked"

interface GuestbookWallProps {
  initialNotes: GuestbookNoteRecord[]
  canModerate?: boolean
}

export function GuestbookWall({
  initialNotes,
  canModerate = false,
}: GuestbookWallProps) {
  const canvasRef = React.useRef<HTMLDivElement | null>(null)
  const [notes, setNotes] = React.useState<GuestbookNoteRecord[]>(initialNotes)
  const [zOrder, setZOrder] = React.useState<string[]>(() =>
    initialNotes.map((n) => n.id)
  )
  const [newlyAddedId, setNewlyAddedId] = React.useState<string | null>(null)
  const [isTidied, setIsTidied] = React.useState(false)
  const [isArranging, setIsArranging] = React.useState(false)

  const [toolbarExpanded, setToolbarExpanded] = React.useState(false)
  const [savedName, setSavedName] = React.useState("")
  const [editingName, setEditingName] = React.useState(false)
  const [authorName, setAuthorName] = React.useState("")
  const [message, setMessage] = React.useState("")
  const [color, setColor] = React.useState<GuestbookNoteColor>("cream")
  const [stickerStyle, setStickerStyle] =
    React.useState<GuestbookStickerStyle>("vinyl")
  const [vinylShape, setVinylShape] =
    React.useState<GuestbookVinylShape>("rounded")
  const [strokes, setStrokes] = React.useState<GuestbookStroke[]>([])
  const [website, setWebsite] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [likedIds, setLikedIds] = React.useState<Set<string>>(new Set())
  const [deletingId, setDeletingId] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState<{
    kind: "idle" | "error" | "success"
    message: string
  }>({ kind: "idle", message: "" })

  React.useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const storedName = window.localStorage
          .getItem(COMMENTER_NAME_KEY)
          ?.trim()
        if (storedName) {
          setSavedName(storedName)
          setAuthorName(storedName)
        }
        const rawLikes = window.localStorage.getItem(LIKED_NOTES_KEY)
        if (rawLikes) {
          const parsed = JSON.parse(rawLikes) as unknown
          if (Array.isArray(parsed)) {
            setLikedIds(
              new Set(parsed.filter((v): v is string => typeof v === "string"))
            )
          }
        }
      } catch {
        // Ignore storage restrictions
      }
    })
    return () => window.cancelAnimationFrame(id)
  }, [])

  const persistName = (name: string) => {
    const trimmed = name.trim()
    setSavedName(trimmed)
    setAuthorName(trimmed)
    setEditingName(false)
    try {
      window.localStorage.setItem(COMMENTER_NAME_KEY, trimmed)
    } catch {
      // Ignore storage restrictions
    }
  }

  const handleBringToFront = React.useCallback((id: string) => {
    setZOrder((prev) => {
      if (prev[prev.length - 1] === id) return prev
      return [...prev.filter((item) => item !== id), id]
    })
  }, [])

  const handleMoveEnd = React.useCallback(
    async (id: string, posX: number, posY: number, rotation?: number) => {
      setIsTidied(false)
      setNotes((prev) =>
        prev.map((n) =>
          n.id === id
            ? {
                ...n,
                posX,
                posY,
                rotation: typeof rotation === "number" ? rotation : n.rotation,
              }
            : n
        )
      )
      try {
        await fetch(`/api/guestbook/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            typeof rotation === "number"
              ? { posX, posY, rotation }
              : { posX, posY }
          ),
        })
      } catch {
        // Keep optimistic client position
      }
    },
    []
  )

  const handleToggleArrange = () => {
    if (notes.length === 0) return
    playStickerStick()
    setIsArranging(true)
    window.setTimeout(() => setIsArranging(false), 540)

    if (!isTidied) {
      // Arrange into a clean, breathable gallery grid
      const cols = notes.length <= 2 ? notes.length : 3
      const xStep = cols === 1 ? 0 : Math.floor(66 / Math.max(1, cols - 1))
      const xStart = cols === 1 ? 38 : 8
      setNotes((prev) =>
        prev.map((n, idx) => {
          const col = idx % cols
          const row = Math.floor(idx / cols)
          return {
            ...n,
            posX: Math.min(76, xStart + col * Math.min(28, xStep)),
            posY: Math.min(74, 15 + row * 32),
            rotation: idx % 2 === 0 ? -1 : 1,
          }
        })
      )
      setIsTidied(true)
    } else {
      // Playfully scatter back across the board
      const angles = [-4, -3, -2, 2, 3, 4]
      setNotes((prev) =>
        prev.map((n, idx) => {
          const col = idx % 3
          const row = Math.floor(idx / 3)
          const jitterX = Math.floor(Math.random() * 14) - 4
          const jitterY = Math.floor(Math.random() * 14) - 4
          return {
            ...n,
            posX: Math.max(6, Math.min(74, 10 + col * 26 + jitterX)),
            posY: Math.max(14, Math.min(72, 16 + (row % 3) * 26 + jitterY)),
            rotation: angles[Math.floor(Math.random() * angles.length)] ?? 0,
          }
        })
      )
      setIsTidied(false)
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const activeName = (
      savedName && !editingName ? savedName : authorName
    ).trim()
    const trimmedMessage = message.trim()

    if (activeName.length < 2) {
      setStatus({
        kind: "error",
        message: "Mohon isi nama Anda terlebih dahulu (minimal 2 karakter).",
      })
      return
    }

    if (!trimmedMessage && strokes.length === 0) {
      setStatus({
        kind: "error",
        message: "Tulis pesan singkat atau buat coretan terlebih dahulu.",
      })
      return
    }

    if (containsProfanity(activeName) || containsProfanity(trimmedMessage)) {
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
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: activeName,
          message: trimmedMessage,
          strokes,
          color,
          style: stickerStyle,
          shape: vinylShape,
          website,
        }),
      })

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean
        note?: GuestbookNoteRecord
        error?: string
      } | null

      if (!res.ok) {
        setStatus({
          kind: "error",
          message:
            data?.error ?? "Gagal menempelkan stiker. Silakan coba kembali.",
        })
        return
      }

      persistName(activeName)

      if (data?.note) {
        const createdNote = data.note
        setNotes((prev) => [createdNote, ...prev])
        setZOrder((prev) => [...prev, createdNote.id])
        setNewlyAddedId(createdNote.id)
      }
      playSuccessChord()
      setMessage("")
      setStrokes([])
      setStatus({ kind: "idle", message: "" })
      setToolbarExpanded(false)
    } catch {
      setStatus({
        kind: "error",
        message: "Koneksi terganggu. Silakan coba kembali.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleLike = async (noteId: string) => {
    const alreadyLiked = likedIds.has(noteId)
    const nextLiked = !alreadyLiked

    setLikedIds((prev) => {
      const next = new Set(prev)
      if (nextLiked) {
        next.add(noteId)
      } else {
        next.delete(noteId)
      }
      try {
        window.localStorage.setItem(LIKED_NOTES_KEY, JSON.stringify([...next]))
      } catch {
        // Ignore storage errors
      }
      return next
    })

    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId
          ? { ...n, likes: Math.max(0, n.likes + (nextLiked ? 1 : -1)) }
          : n
      )
    )

    if (nextLiked) {
      playHeartPop()
    } else {
      playSoftTap()
    }

    try {
      const res = await fetch(
        `/api/guestbook/${encodeURIComponent(noteId)}/like`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: nextLiked ? "like" : "unlike" }),
        }
      )
      const data = (await res.json().catch(() => null)) as {
        likes?: number
      } | null
      if (res.ok && typeof data?.likes === "number") {
        setNotes((prev) =>
          prev.map((n) => (n.id === noteId ? { ...n, likes: data.likes! } : n))
        )
      }
    } catch {
      // Keep optimistic state if offline
    }
  }

  const handleDelete = async (noteId: string) => {
    if (deletingId) return
    setDeletingId(noteId)
    playSoftTap()
    try {
      const res = await fetch(`/api/guestbook/${encodeURIComponent(noteId)}`, {
        method: "DELETE",
      })
      const data = (await res.json().catch(() => null)) as {
        notes?: GuestbookNoteRecord[]
      } | null
      if (res.ok && data?.notes) {
        setNotes(data.notes)
      }
    } finally {
      setDeletingId(null)
    }
  }

  const openToolbarWithColor = (nextColor?: GuestbookNoteColor) => {
    playSoftTap()
    if (nextColor) setColor(nextColor)
    setStatus({ kind: "idle", message: "" })
    setToolbarExpanded(true)
  }

  const activeTheme = GUESTBOOK_PAPER_THEMES[color]
  const showNameInput = !savedName || editingName

  return (
    <div className="guestbook-dot-canvas relative min-h-dvh w-full overflow-hidden text-foreground">
      <SiteNavbar />

      {/* The whole page IS the sticker canvas */}
      <main
        ref={canvasRef}
        className="relative min-h-dvh w-full overflow-hidden pt-24 pb-28"
      >
        <h1 className="sr-only">
          Buku Tamu &amp; Dinding Jejak — DPK Peradah Indonesia Kabupaten Mamuju
        </h1>

        {notes.map((note, idx) => {
          const stackIndex = zOrder.indexOf(note.id)
          const zIndex = stackIndex >= 0 ? 10 + stackIndex : 10 + idx
          return (
            <GuestbookSticker
              key={note.id}
              note={note}
              canvasRef={canvasRef}
              zIndex={zIndex}
              isLiked={likedIds.has(note.id)}
              isNew={newlyAddedId === note.id}
              isArranging={isArranging}
              canModerate={canModerate}
              isDeleting={deletingId === note.id}
              onBringToFront={handleBringToFront}
              onMoveEnd={handleMoveEnd}
              onToggleLike={handleToggleLike}
              onDelete={handleDelete}
            />
          )
        })}
      </main>

      {/* Single expanding bottom toolbar shell — width, height & radius spring together in lockstep */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom,0px)]">
        <motion.div
          initial={false}
          animate={{
            width: toolbarExpanded ? "min(520px, calc(100vw - 32px))" : "auto",
            borderRadius: toolbarExpanded ? 26 : 999,
          }}
          transition={{
            type: "spring",
            stiffness: 400,
            damping: 32,
          }}
          className={cn(
            "pointer-events-auto overflow-hidden border shadow-[0_18px_46px_-14px_rgba(24,18,16,0.28)] backdrop-blur-xl transition-colors duration-200",
            toolbarExpanded
              ? activeTheme.cardClass
              : "border-border/90 bg-background/92"
          )}
        >
          <AnimatePresence initial={false} mode="wait">
            {!toolbarExpanded ? (
              <motion.div
                key="toolbar-pill"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                className="flex items-center gap-2 p-1.5 pl-3"
              >
                {notes.length > 0 && (
                  <div className="hidden items-center gap-1.5 border-r border-border/80 pr-2.5 sm:flex">
                    <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                      {notes.length} Jejak
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleArrange}
                      title={isTidied ? "Acak posisi stiker" : "Rapikan stiker"}
                      aria-label={
                        isTidied ? "Acak posisi stiker" : "Rapikan stiker"
                      }
                      className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground active:scale-95"
                    >
                      {isTidied ? (
                        <Shuffle aria-hidden="true" className="size-3.5" />
                      ) : (
                        <LayoutGrid aria-hidden="true" className="size-3.5" />
                      )}
                    </button>
                  </div>
                )}

                <div
                  className="hidden items-center gap-1.5 pr-1 sm:flex"
                  aria-label="Pilih warna stiker cepat"
                >
                  {GUESTBOOK_COLOR_KEYS.map((key) => {
                    const swatch = GUESTBOOK_PAPER_THEMES[key]
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => openToolbarWithColor(key)}
                        aria-label={`Buat stiker ${swatch.label}`}
                        className={cn(
                          "size-5 cursor-pointer rounded-full border transition-transform hover:scale-115 active:scale-95",
                          swatch.swatchClass
                        )}
                      />
                    )
                  })}
                </div>

                <Button
                  type="button"
                  size="sm"
                  onClick={() => openToolbarWithColor()}
                  className="h-9 rounded-full px-4 text-xs font-semibold"
                >
                  <Plus aria-hidden="true" className="size-3.5" />
                  <span>Tempel Stiker</span>
                </Button>
              </motion.div>
            ) : (
              <motion.form
                key="toolbar-composer"
                onSubmit={handleSubmit}
                noValidate
                initial={{ opacity: 0, height: 48 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 48 }}
                transition={{
                  height: { type: "spring", stiffness: 400, damping: 32 },
                  opacity: { duration: 0.15 },
                }}
                className="max-h-[82dvh] overflow-y-auto"
              >
                <div className="p-5 sm:p-6">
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

                  <div className="mb-3.5 flex items-center justify-between gap-3">
                    <div
                      className="flex items-center gap-2"
                      role="radiogroup"
                      aria-label="Pilih warna stiker"
                    >
                      {GUESTBOOK_COLOR_KEYS.map((key) => {
                        const swatch = GUESTBOOK_PAPER_THEMES[key]
                        const selected = color === key
                        return (
                          <button
                            key={key}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            aria-label={swatch.label}
                            onClick={() => {
                              playSoftTap()
                              setColor(key)
                            }}
                            className={cn(
                              "size-5 cursor-pointer rounded-full border transition-transform",
                              swatch.swatchClass,
                              selected
                                ? "scale-115 ring-2 ring-primary ring-offset-2 ring-offset-background"
                                : "hover:scale-105"
                            )}
                          />
                        )
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playSoftTap()
                        setToolbarExpanded(false)
                      }}
                      aria-label="Tutup pembuat stiker"
                      className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-current/15 bg-background/70 transition-colors hover:text-primary"
                    >
                      <X aria-hidden="true" className="size-3.5" />
                    </button>
                  </div>

                  {/* Sticker Style & Vinyl Shape Row */}
                  <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-background/65 px-2.5 py-2">
                    <div
                      className="flex flex-wrap items-center gap-1"
                      role="radiogroup"
                      aria-label="Pilih gaya stiker"
                    >
                      {GUESTBOOK_STICKER_STYLES.map((opt) => {
                        const selected = stickerStyle === opt.id
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => {
                              playSoftTap()
                              setStickerStyle(opt.id)
                            }}
                            className={cn(
                              "cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                              selected
                                ? "bg-foreground text-background shadow-xs"
                                : "text-foreground/70 hover:bg-background/80 hover:text-foreground"
                            )}
                          >
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>

                    {stickerStyle === "vinyl" && (
                      <div
                        className="flex items-center gap-1 border-l border-foreground/10 pl-2"
                        role="radiogroup"
                        aria-label="Pilih bentuk stiker vinyl"
                      >
                        {GUESTBOOK_VINYL_SHAPES.map((opt) => {
                          const selected = vinylShape === opt.id
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              aria-label={`Bentuk ${opt.label}`}
                              title={opt.label}
                              onClick={() => {
                                playSoftTap()
                                setVinylShape(opt.id)
                              }}
                              className={cn(
                                "inline-flex size-7 cursor-pointer items-center justify-center rounded-full transition-all",
                                selected
                                  ? "bg-foreground text-background shadow-xs"
                                  : "text-foreground/65 hover:bg-background/80 hover:text-foreground"
                              )}
                            >
                              <svg
                                viewBox="0 0 20 20"
                                aria-hidden="true"
                                className="size-4"
                              >
                                {opt.id === "rounded" && (
                                  <rect
                                    x="3"
                                    y="4"
                                    width="14"
                                    height="12"
                                    rx="3"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                  />
                                )}
                                {opt.id === "ellipse" && (
                                  <ellipse
                                    cx="10"
                                    cy="10"
                                    rx="7.5"
                                    ry="5.5"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                  />
                                )}
                                {opt.id === "octagon" && (
                                  <polygon
                                    points="6.5,2.5 13.5,2.5 17.5,6.5 17.5,13.5 13.5,17.5 6.5,17.5 2.5,13.5 2.5,6.5"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinejoin="round"
                                  />
                                )}
                                {opt.id === "star" && (
                                  <polygon
                                    points="10,2 12.1,4.3 15.2,3.7 15.8,6.8 18,9 16.7,11.8 17.5,14.8 14.5,15.6 12.8,18 10,16.8 7.2,18 5.5,15.6 2.5,14.8 3.3,11.8 2,9 4.2,6.8 4.8,3.7 7.9,4.3"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinejoin="round"
                                  />
                                )}
                                {opt.id === "arch" && (
                                  <path
                                    d="M4 17 V9.5 A6 6 0 0 1 16 9.5 V17 Z"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinejoin="round"
                                  />
                                )}
                              </svg>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  <FieldGroup className="gap-3.5">
                    {showNameInput ? (
                      <Field>
                        <div className="flex items-center justify-between gap-2">
                          <FieldLabel htmlFor="gbAuthorName">Nama</FieldLabel>
                          {savedName && (
                            <button
                              type="button"
                              onClick={() => {
                                setAuthorName(savedName)
                                setEditingName(false)
                              }}
                              className="cursor-pointer text-xs font-medium opacity-70 hover:opacity-100"
                            >
                              Batal
                            </button>
                          )}
                        </div>
                        <Input
                          id="gbAuthorName"
                          value={authorName}
                          onChange={(e) => setAuthorName(e.target.value)}
                          placeholder="Contoh: Putu Hendra"
                          maxLength={60}
                          autoComplete="name"
                          className="bg-background/90"
                          required
                        />
                      </Field>
                    ) : (
                      <div className="flex items-center justify-between gap-3 rounded-xl bg-background/75 px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/12 text-[10px] font-semibold text-primary"
                          >
                            {getInitials(savedName)}
                          </span>
                          <span className="truncate text-xs opacity-80">
                            Stiker dari{" "}
                            <strong className="font-semibold opacity-100">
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
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-medium opacity-75 hover:text-primary hover:opacity-100"
                        >
                          <Pencil aria-hidden="true" className="size-3" />
                          <span>Ganti</span>
                        </button>
                      </div>
                    )}

                    <Field>
                      <FieldLabel htmlFor="gbMessage" className="sr-only">
                        Pesan / Jejak
                      </FieldLabel>
                      <Textarea
                        id="gbMessage"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Putu was here! Semangat terus Peradah Mamuju..."
                        rows={2}
                        maxLength={240}
                        className="font-handwriting bg-background/90 text-[24px]! leading-[1.25]! font-medium placeholder:text-[22px]!"
                      />
                    </Field>

                    <GuestbookDoodlePad
                      strokes={strokes}
                      onChange={setStrokes}
                    />
                  </FieldGroup>

                  {status.kind !== "idle" && (
                    <Alert
                      variant={
                        status.kind === "error" ? "destructive" : "default"
                      }
                      className="mt-3.5 bg-background"
                    >
                      <CheckCircle2 />
                      <AlertTitle>
                        {status.kind === "error"
                          ? "Belum Dapat Ditempel"
                          : "Stiker Ditempel!"}
                      </AlertTitle>
                      <AlertDescription>{status.message}</AlertDescription>
                    </Alert>
                  )}

                  <div className="mt-4 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        playSoftTap()
                        setToolbarExpanded(false)
                      }}
                      className="h-9 rounded-full px-4 text-xs"
                    >
                      Batal
                    </Button>
                    <Button
                      type="submit"
                      size="sm"
                      disabled={isSubmitting}
                      className="h-9 rounded-full px-5 text-xs font-semibold"
                    >
                      <Send aria-hidden="true" className="size-3.5" />
                      <span>
                        {isSubmitting ? "Menempelkan..." : "Tempel ke Kanvas"}
                      </span>
                    </Button>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}
