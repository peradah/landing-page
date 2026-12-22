import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { ArticleComments } from "@/components/peradah/article-comments"
import { ArticleEngagementBar } from "@/components/peradah/article-engagement-bar"

beforeEach(() => {
  window.localStorage.clear()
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
  test("validates input, posts a new comment, and prepends it to the list", async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: true,
          comment: {
            id: "cmt-123",
            newsSlug: "rakerda-beraksi",
            authorName: "Ni Luh Sari",
            authorOrigin: "Kec. Mamuju",
            content: "Sangat menginspirasi untuk pemuda Hindu Mamuju!",
            createdAt: "2026-12-22T14:00:00.000Z",
          },
        }),
        {
          status: 201,
          headers: { "Content-Type": "application/json" },
        }
      )
    )

    render(<ArticleComments slug="rakerda-beraksi" initialComments={[]} />)

    expect(screen.getByText(/0 komentar/i)).toBeTruthy()

    await user.type(screen.getByLabelText("Nama Lengkap"), "Ni Luh Sari")
    await user.type(
      screen.getByLabelText("Asal / Kecamatan (Opsional)"),
      "Kec. Mamuju"
    )
    await user.type(
      screen.getByLabelText("Tulis Komentar"),
      "Sangat menginspirasi untuk pemuda Hindu Mamuju!"
    )
    await user.click(screen.getByRole("button", { name: /Kirim Komentar/i }))

    expect(await screen.findByText("Komentar Terkirim")).toBeTruthy()
    expect(screen.getByText("Ni Luh Sari")).toBeTruthy()
    expect(
      screen.getByText("Sangat menginspirasi untuk pemuda Hindu Mamuju!")
    ).toBeTruthy()
    expect(screen.getByText(/1 komentar/i)).toBeTruthy()
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/news/rakerda-beraksi/comments",
      expect.objectContaining({ method: "POST" })
    )

    fetchSpy.mockRestore()
  })
})
