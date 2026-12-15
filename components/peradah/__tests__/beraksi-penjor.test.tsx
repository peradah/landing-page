import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { BeraksiPenjor } from "@/components/peradah/beraksi-penjor"
import { BERAKSI_ITEMS } from "@/lib/peradah-data"

const playChimeMock = vi.fn()

vi.mock("@/lib/beraksi-sound", () => ({
  playBeraksiChime: (index: number, options?: unknown) =>
    playChimeMock(index, options),
  unlockBeraksiAudio: vi.fn(),
}))

describe("BeraksiPenjor", () => {
  beforeEach(() => {
    playChimeMock.mockClear()
  })

  it("renders Aksara Bali furigana, links program proof, and plays chime on hover, click, and keyboard transitions", async () => {
    const user = userEvent.setup()
    render(<BeraksiPenjor items={BERAKSI_ITEMS} />)

    const berTab = screen.getByRole("tab", { name: "BER" })
    const aTab = screen.getByRole("tab", { name: "A" })
    const kTab = screen.getByRole("tab", { name: "K" })

    expect(berTab.getAttribute("aria-selected")).toBe("true")
    expect(berTab.textContent).toContain("ᬩᭂᬃ")
    expect(screen.getByRole("tabpanel").textContent).toContain("BERkarakter")
    expect(
      screen.getByRole("link", { name: /Agama, Seni & Budaya/i }).getAttribute("href")
    ).toBe("/program#agama-seni-budaya")
    expect(playChimeMock).not.toHaveBeenCalled()

    // Hover-scrub plays softer chime for A (index 1)
    fireEvent.pointerEnter(aTab, { pointerType: "mouse" })
    expect(aTab.getAttribute("aria-selected")).toBe("true")
    expect(playChimeMock).toHaveBeenCalledWith(1, { volume: 0.06 })

    // Hovering + clicking K plays a single chime (no double-strike) for K (index 2)
    await user.click(kTab)
    expect(kTab.getAttribute("aria-selected")).toBe("true")
    expect(screen.getByRole("tabpanel").textContent).toContain("Kolaboratif")
    expect(
      screen.getByRole("link", { name: /Organisasi & Keanggotaan/i }).getAttribute("href")
    ).toBe("/program#organisasi")
    expect(playChimeMock).toHaveBeenCalledTimes(2)
    expect(playChimeMock.mock.calls[1]?.[0]).toBe(2)

    // Keyboard ArrowLeft moves to A (index 1) and plays chime
    await user.keyboard("{ArrowLeft}")
    expect(aTab.getAttribute("aria-selected")).toBe("true")
    expect(screen.getByRole("tabpanel").textContent).toContain("Aktif")
    expect(playChimeMock).toHaveBeenCalledTimes(3)
    expect(playChimeMock.mock.calls[2]?.[0]).toBe(1)

    // Step button click moves to K (index 2) and plays chime
    await user.click(screen.getByRole("button", { name: "Nilai BERAKSI berikutnya" }))
    expect(kTab.getAttribute("aria-selected")).toBe("true")
    expect(playChimeMock).toHaveBeenCalledTimes(4)
    expect(playChimeMock.mock.calls[3]?.[0]).toBe(2)
  })
})
