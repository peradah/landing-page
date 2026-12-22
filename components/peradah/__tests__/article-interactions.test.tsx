import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"

import { ArticleComments } from "@/components/peradah/article-comments"
import { ArticleShareBar } from "@/components/peradah/article-share-bar"

describe("ArticleShareBar", () => {
  test("renders share links and copies article URL", async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    })

    const url = "https://peradahmamuju.org/berita/rakerda-beraksi"
    const title = "DPK Peradah Mamuju Gelar Rakerda"

    render(<ArticleShareBar title={title} url={url} />)

    const waLink = screen.getByRole("link", { name: /Bagikan ke WhatsApp/i })
    expect(waLink.getAttribute("href")).toContain("https://wa.me/?text=")
    expect(decodeURIComponent(waLink.getAttribute("href") ?? "")).toContain(url)

    const fbLink = screen.getByRole("link", { name: /Bagikan ke Facebook/i })
    expect(fbLink.getAttribute("href")).toContain(
      "https://www.facebook.com/sharer/sharer.php?u="
    )

    const xLink = screen.getByRole("link", { name: /Bagikan ke X/i })
    expect(xLink.getAttribute("href")).toContain(
      "https://twitter.com/intent/tweet?"
    )

    await user.click(
      screen.getByRole("button", { name: /Salin tautan berita/i })
    )
    expect(writeText).toHaveBeenCalledWith(url)
    expect(await screen.findByText("Tersalin")).toBeTruthy()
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
