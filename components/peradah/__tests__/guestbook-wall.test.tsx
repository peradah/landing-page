import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, test, vi } from "vitest"

import { GuestbookWall } from "@/components/peradah/guestbook-wall"
import { PROFANITY_ERROR_MESSAGE } from "@/lib/profanity"

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}))

vi.mock("next/navigation", () => ({
  usePathname: () => "/buku-tamu",
}))

beforeEach(() => {
  window.localStorage.clear()
  if (typeof globalThis.IntersectionObserver === "undefined") {
    globalThis.IntersectionObserver = class IntersectionObserver {
      readonly root = null
      readonly rootMargin = ""
      readonly thresholds = []
      disconnect() {}
      observe() {}
      takeRecords() {
        return []
      }
      unobserve() {}
    } as unknown as typeof IntersectionObserver
  }
})

describe("GuestbookWall", () => {
  test("expands floating toolbar, blocks profanity, posts a sticker, likes it, and lets admin delete it", async () => {
    const user = userEvent.setup()
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            note: {
              id: "gb-101",
              authorName: "Putu Hendra",
              message: "Putu was here! Semangat Peradah Mamuju!",
              strokes: [],
              color: "gold",
              rotation: -1,
              posX: 25,
              posY: 20,
              likes: 0,
              createdAt: "2026-12-22T14:30:00.000Z",
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true, likes: 1 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true, notes: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )

    render(<GuestbookWall initialNotes={[]} canModerate />)

    // Click compact floating toolbar to expand composer
    await user.click(screen.getByRole("button", { name: /Tempel Stiker/i }))
    expect(
      await screen.findByRole("button", { name: /Tempel ke Kanvas/i })
    ).toBeTruthy()

    // Profanity blocked before API call
    await user.type(screen.getByLabelText("Nama"), "Putu Hendra")
    await user.type(
      screen.getByLabelText(/Pesan \/ Jejak/i),
      "dasar bangsat"
    )
    await user.click(screen.getByRole("button", { name: /Tempel ke Kanvas/i }))
    expect(await screen.findByText(PROFANITY_ERROR_MESSAGE)).toBeTruthy()
    expect(fetchSpy).not.toHaveBeenCalled()

    // Pick gold paper & post valid sticker
    await user.click(screen.getByRole("radio", { name: "Kuning Cendana" }))
    const msgInput = screen.getByLabelText(/Pesan \/ Jejak/i)
    await user.clear(msgInput)
    await user.type(msgInput, "Putu was here! Semangat Peradah Mamuju!")
    await user.click(screen.getByRole("button", { name: /Tempel ke Kanvas/i }))

    expect(
      await screen.findByText("Putu was here! Semangat Peradah Mamuju!")
    ).toBeTruthy()

    // Like sticker
    const likeBtn = screen.getByRole("button", {
      name: /Suka catatan dari Putu Hendra/i,
    })
    await user.click(likeBtn)
    expect(likeBtn.getAttribute("aria-pressed")).toBe("true")
    expect(likeBtn.textContent).toContain("1")

    // Admin delete sticker
    await user.click(
      screen.getByRole("button", { name: /Hapus catatan dari Putu Hendra/i })
    )
    await waitFor(() => {
      expect(
        screen.queryByText("Putu was here! Semangat Peradah Mamuju!")
      ).toBeNull()
    })

    fetchSpy.mockRestore()
  })
})
