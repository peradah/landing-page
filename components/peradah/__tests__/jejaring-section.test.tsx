import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeAll, describe, expect, it, vi } from "vitest"

import { JejaringSection } from "@/components/peradah/jejaring-section"
import { DEFAULT_LOCAL_UNITS } from "@/lib/jejaring-data"

vi.mock("@/lib/beraksi-sound", () => ({
  playSoftTap: vi.fn(),
}))

beforeAll(() => {
  if (typeof window.IntersectionObserver === "undefined") {
    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null
      readonly rootMargin = ""
      readonly thresholds = []
      disconnect() {}
      observe() {}
      takeRecords(): IntersectionObserverEntry[] {
        return []
      }
      unobserve() {}
    }
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver)
  }
})

describe("JejaringSection", () => {
  it("hides completely when units list is empty", () => {
    const { container } = render(<JejaringSection units={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it("reveals unit and leader info on hover/tap and filters by category", async () => {
    const user = userEvent.setup()
    render(<JejaringSection units={DEFAULT_LOCAL_UNITS} />)

    expect(
      screen.getByRole("heading", { name: /Jejaring Peradah/i })
    ).toBeTruthy()

    const dharmaBtn = screen.getByRole("button", {
      name: /STT Dharma Laksana — Ketua Putu Hendra Mahendra/i,
    })
    expect(dharmaBtn.getAttribute("aria-expanded")).toBe("false")

    // Hover reveals info smoothly
    fireEvent.pointerEnter(dharmaBtn, { pointerType: "mouse" })
    expect(dharmaBtn.getAttribute("aria-expanded")).toBe("true")
    expect(dharmaBtn.textContent).toContain("Putu Hendra Mahendra")

    // Filter to Peradah Desa only
    await user.click(
      screen.getByRole("button", { name: /^Peradah Desa \(1\)$/ })
    )
    expect(
      screen.getByRole("button", {
        name: /Peradah Toabo — Ketua Made Sunariyasa/i,
      })
    ).toBeTruthy()
    expect(
      screen.queryByRole("button", { name: /STT Taman Sari/i })
    ).toBeNull()
  })
})
