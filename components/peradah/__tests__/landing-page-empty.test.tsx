import { render, screen } from "@testing-library/react"
import { beforeAll, describe, expect, it, vi } from "vitest"

import { PeradahLandingPage } from "@/components/peradah/landing-page"
import { DEFAULT_SITE_SETTINGS } from "@/lib/cms/types"
import { AGENDAS, NEWS } from "@/lib/peradah-data"

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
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

describe("PeradahLandingPage empty-section hiding", () => {
  it("hides section headings when news, agendas, gallery, programs, localUnits, and social links are empty", () => {
    render(
      <PeradahLandingPage
        news={[]}
        agendas={[]}
        gallery={[]}
        programDivisions={[]}
        localUnits={[]}
        settings={{
          ...DEFAULT_SITE_SETTINGS,
          beraksi: [],
          socialLinks: [],
        }}
      />
    )

    expect(screen.queryByRole("heading", { name: /Program Kerja/i })).toBeNull()
    expect(screen.queryByRole("heading", { name: /Kabar Terbaru/i })).toBeNull()
    expect(screen.queryByRole("heading", { name: /Jadwal Aksi/i })).toBeNull()
    expect(screen.queryByRole("heading", { name: /Agenda Mendatang/i })).toBeNull()
    expect(screen.queryByRole("heading", { name: /Jejak Langkah/i })).toBeNull()
    expect(screen.queryByRole("heading", { name: /Jejaring Peradah/i })).toBeNull()
    expect(screen.queryByText(/Ikuti Gerak Peradah Mamuju/i)).toBeNull()
  })

  it("shows only news heading when news exists and agendas are empty", () => {
    render(
      <PeradahLandingPage
        news={NEWS.slice(0, 1)}
        agendas={[]}
        gallery={[]}
        programDivisions={[]}
      />
    )

    expect(screen.getByRole("heading", { name: /Kabar Terbaru/i })).toBeTruthy()
    expect(screen.queryByText(/Jadwal Aksi/i)).toBeNull()
    expect(screen.queryByText(/Agenda Mendatang/i)).toBeNull()
  })

  it("shows only Jadwal Aksi heading when agendas exist and news is empty", () => {
    render(
      <PeradahLandingPage
        news={[]}
        agendas={AGENDAS.slice(0, 1)}
        gallery={[]}
        programDivisions={[]}
      />
    )

    expect(screen.getByRole("heading", { name: /Jadwal Aksi/i })).toBeTruthy()
    expect(screen.queryByText(/Kabar Terbaru/i)).toBeNull()
    expect(screen.queryByText(/Semua Berita/i)).toBeNull()
    expect(screen.queryByText(/Agenda Mendatang/i)).toBeNull()
  })
})
