import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { ArticleComments } from "@/components/peradah/article-comments"
import { ArticleEngagementBar } from "@/components/peradah/article-engagement-bar"
import { containsProfanity, PROFANITY_ERROR_MESSAGE } from "@/lib/profanity"

beforeEach(() => {
  window.localStorage.clear()
})

describe("profanity filter", () => {
  test("detects Indonesian and English profanity including leetspeak and spacing", () => {
    expect(containsProfanity("dasar anjing lu")).toBe(true)
    expect(containsProfanity("b4ngsat banget")).toBe(true)
    expect(containsProfanity("f u c k this")).toBe(true)
    expect(containsProfanity("Sangat menginspirasi untuk pemuda Hindu Mamuju")).toBe(false)
    expect(containsProfanity("Kepala Kanwil BPN Provinsi Sulawesi Barat")).toBe(false)
  })
})

describe("ArticleEngagementBar", () => {
  test("toggles likes and shares with a single clean share button", async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    })

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, likes: 5 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    )

    const url = "https://peradahmamuju.org/berita/rakerda-beraksi"
    const title = "DPK Peradah Mamuju Gelar Rakerda"

    render(
      <ArticleEngagementBar
        slug="rakerda-beraksi"
        title={title}
        url={url}
        author="Humas DPK Peradah Mamuju"
        initialLikes={4}
        initialCommentCount={2}
        variant="bottom"
      />
    )

    const likeBtn = screen.getByRole("button", { name: /Suka artikel ini/i })
    expect(likeBtn.textContent).toContain("4")

    await user.click(likeBtn)
    expect(likeBtn.getAttribute("aria-pressed")).toBe("true")
    expect(likeBtn.textContent).toContain("5")
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/news/rakerda-beraksi/like",
      expect.objectContaining({ method: "POST" })
    )

    const shareBtn = screen.getByRole("button", { name: /Bagikan artikel ini/i })
    await user.click(shareBtn)
    expect(writeText).toHaveBeenCalledWith(url)
    expect(await screen.findByText("Tautan tersalin")).toBeTruthy()

    fetchSpy.mockRestore()
  })
})

describe("ArticleComments", () => {
  test("blocks profanity, remembers commenter name once, supports replies, and allows admin deletion", async () => {
    const user = userEvent.setup()
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            comment: {
              id: "cmt-123",
              newsSlug: "rakerda-beraksi",
              parentId: null,
              authorName: "Ni Luh Sari",
              content: "Sangat menginspirasi untuk pemuda Hindu Mamuju!",
              createdAt: "2026-12-22T14:00:00.000Z",
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            comment: {
              id: "cmt-124",
              newsSlug: "rakerda-beraksi",
              parentId: "cmt-123",
              authorName: "Ni Luh Sari",
              content: "Terima kasih dukungannya!",
              createdAt: "2026-12-22T14:05:00.000Z",
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true, comments: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )

    render(
      <ArticleComments
        slug="rakerda-beraksi"
        initialComments={[]}
        canModerate
      />
    )

    // Profanity blocked before hitting API
    await user.type(screen.getByLabelText("Nama"), "Ni Luh Sari")
    await user.type(screen.getByLabelText("Tulis Komentar"), "dasar anjing")
    await user.click(screen.getByRole("button", { name: /Kirim Komentar/i }))
    expect(await screen.findByText(PROFANITY_ERROR_MESSAGE)).toBeTruthy()
    expect(fetchSpy).not.toHaveBeenCalled()

    // Valid comment succeeds and remembers name
    const textarea = screen.getByLabelText("Tulis Komentar")
    await user.clear(textarea)
    await user.type(textarea, "Sangat menginspirasi untuk pemuda Hindu Mamuju!")
    await user.click(screen.getByRole("button", { name: /Kirim Komentar/i }))

    expect(await screen.findByText("Komentar Terkirim")).toBeTruthy()
    expect(screen.getByText(/Berkomentar sebagai/i)).toBeTruthy()
    expect(screen.getByText(/1 komentar/i)).toBeTruthy()

    // Reply without re-entering name
    await user.click(screen.getByRole("button", { name: "Balas" }))
    await user.type(
      screen.getByLabelText("Tulis balasan"),
      "Terima kasih dukungannya!"
    )
    await user.click(screen.getByRole("button", { name: "Kirim Balasan" }))
    expect(await screen.findByText("Terima kasih dukungannya!")).toBeTruthy()
    expect(screen.getByText(/2 komentar/i)).toBeTruthy()

    // Admin can delete top-level comment
    await user.click(
      screen.getByRole("button", { name: /Hapus komentar dari Ni Luh Sari/i })
    )
    expect(await screen.findByText(/0 komentar/i)).toBeTruthy()

    fetchSpy.mockRestore()
  })
})
