import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { describe, expect, test, vi } from "vitest"

import { ProgramPage } from "@/components/peradah/program-page"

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
  usePathname: () => "/program",
}))

const agent = createAgent()

describe("ProgramPage", () => {
  test("renders all 8 divisions and filters programs by live search", async () => {
    const user = userEvent.setup()
    render(<ProgramPage />)

    expect(screen.getByText("Bidang Organisasi dan Keanggotaan")).toBeTruthy()
    expect(screen.getByText("Bidang Pemuda, Olahraga, dan e-Sport")).toBeTruthy()
    expect(
      screen.getByText(
        "Turnamen E-Sport Pemuda Hindu (Mobile Legends, PUBG, e-Football)"
      )
    ).toBeTruthy()

    const search = screen.getByLabelText("Cari program kerja")
    await user.type(search, "Beasiswa")

    expect(
      screen.getByText("Klinik Beasiswa & Konsultasi Pendidikan Tinggi")
    ).toBeTruthy()
    expect(
      screen.queryByText(
        "Turnamen E-Sport Pemuda Hindu (Mobile Legends, PUBG, e-Football)"
      )
    ).toBeNull()
  })

  test("an agent can inspect and search program kerja controls", async () => {
    render(<ProgramPage />)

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
    expect(labels, "Cari program kerja is missing from the snapshot").toContain(
      "Cari program kerja"
    )

    const result = await agent.act({
      steps: [
        { ref: "Cari program kerja", action: "setValue", args: ["Ogoh-Ogoh"] },
      ],
    })

    expect(result.ok, result.error?.message).toBe(true)
    expect(
      screen.getByText(
        "Parade Budaya, Lomba Dharma Gita, Baleganjuran, & Ogoh-Ogoh Nyepi"
      )
    ).toBeTruthy()
  })
})
