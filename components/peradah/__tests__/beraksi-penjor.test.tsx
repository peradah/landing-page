import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { BeraksiPenjor } from "@/components/peradah/beraksi-penjor"
import { BERAKSI_ITEMS } from "@/lib/peradah-data"

const playChimeMock = vi.fn()
const playGamelanMock = vi.fn()

vi.mock("@/lib/beraksi-sound", async () => {
  const actual =
    await vi.importActual<typeof import("@/lib/beraksi-sound")>(
      "@/lib/beraksi-sound"
    )
  return {
    ...actual,
    playBeraksiChime: (index: number, options?: unknown) =>
      playChimeMock(index, options),
    playGamelanStrike: (index: number, options?: unknown) =>
      playGamelanMock(index, options),
    unlockBeraksiAudio: vi.fn(),
    useSoundEnabled: () => [true, vi.fn()] as const,
  }
})

describe("BeraksiPenjor", () => {
  beforeEach(() => {
    playChimeMock.mockClear()
    playGamelanMock.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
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

    // Number key "5" plays I (index 4) like a 5-key gamelan/piano
    await user.keyboard("5")
    expect(screen.getByRole("tab", { name: "I" }).getAttribute("aria-selected")).toBe(
      "true"
    )
    expect(playChimeMock).toHaveBeenCalledTimes(4)
    expect(playChimeMock.mock.calls[3]?.[0]).toBe(4)

    // Step button click moves back to BER (index 0) and plays chime
    await user.click(screen.getByRole("button", { name: "Nilai BERAKSI berikutnya" }))
    expect(berTab.getAttribute("aria-selected")).toBe("true")
    expect(playChimeMock).toHaveBeenCalledTimes(5)
    expect(playChimeMock.mock.calls[4]?.[0]).toBe(0)
  })

  it("plays arranged BERAKSI gamelan melodies, lights up matching letters in sync, and switches tracks", () => {
    vi.useFakeTimers()
    render(<BeraksiPenjor items={BERAKSI_ITEMS} />)

    const playBtn = screen.getByRole("button", {
      name: "Mainkan melodi gamelan BERAKSI",
    })
    fireEvent.click(playBtn)

    // First note of Tabuh Pembuka is index 0 (BER) with gong
    expect(playGamelanMock).toHaveBeenCalledTimes(1)
    expect(playGamelanMock.mock.calls[0]?.[0]).toBe(0)
    expect(screen.getByRole("tab", { name: "BER" }).getAttribute("aria-selected")).toBe(
      "true"
    )
    expect(screen.getByRole("button", { name: "Kotekan Beraksi" })).toBeTruthy()

    // Advance 2 beats (2 * 265ms = 530ms) -> second note is index 1 (A)
    act(() => {
      vi.advanceTimersByTime(530)
    })
    expect(playGamelanMock).toHaveBeenCalledTimes(2)
    expect(playGamelanMock.mock.calls[1]?.[0]).toBe(1)
    expect(screen.getByRole("tab", { name: "A" }).getAttribute("aria-selected")).toBe(
      "true"
    )

    // Switch melody to Kotekan Beraksi and verify stop button halts playback
    fireEvent.click(screen.getByRole("button", { name: "Kotekan Beraksi" }))
    expect(playGamelanMock).toHaveBeenCalledTimes(3)

    fireEvent.click(
      screen.getByRole("button", { name: "Hentikan melodi gamelan BERAKSI" })
    )
    const countAfterStop = playGamelanMock.mock.calls.length
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(playGamelanMock).toHaveBeenCalledTimes(countAfterStop)
  })
})
