import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { describe, expect, test, vi } from "vitest"

import { BeritaListPage } from "@/components/peradah/berita-list-page"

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
  usePathname: () => "/berita",
}))

const agent = createAgent()

describe("BeritaListPage", () => {
  test("renders Agenda timeline above news and filters articles by search", async () => {
    const user = userEvent.setup()
    render(<BeritaListPage />)

    expect(screen.getByText("Agenda Mendatang")).toBeTruthy()
    expect(
      screen.getByText("Dharma Tula & Persembahyangan Purnama Pemuda")
    ).toBeTruthy()

    const search = screen.getByLabelText("Cari berita")
    await user.type(search, "Mangrove")

    expect(
      screen.getByText(
        "Ratusan Bibit Mangrove Ditanam Pemuda Hindu Bersama Komunitas Pesisir Mamuju"
      )
    ).toBeTruthy()
    expect(
      screen.queryByText(
        "DPK Peradah Mamuju Gelar Rapat Kerja Daerah, Teguhkan Arah BERAKSI"
      )
    ).toBeNull()
  })

  test("an agent can search and filter news controls", async () => {
    render(<BeritaListPage />)

    const components = agent
      .snapshot()
      .filter((entry) => !entry.offPage && entry.component !== "more")

    for (const entry of components) {
      expect(
        entry.label,
        `${entry.component} ${entry.ref} has no name`
      ).toBeTruthy()
    }

    const labels = components.map((entry) => entry.label)
    expect(labels, "Cari berita is missing from the snapshot").toContain(
      "Cari berita"
    )

    const result = await agent.act({
      steps: [
        { ref: "Cari berita", action: "setValue", args: ["Dharma Tula"] },
      ],
    })

    expect(result.ok, result.error?.message).toBe(true)
    expect(
      screen.getByText(
        "Dharma Tula Pemuda: Merawat Ketenteraman Batin di Tengah Arus Digital"
      )
    ).toBeTruthy()
  })
})
