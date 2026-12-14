import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { describe, expect, test, vi } from "vitest"

import { PengurusOrgChart } from "@/components/peradah/pengurus-org-chart"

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
  usePathname: () => "/pengurus",
}))

const agent = createAgent()

describe("PengurusOrgChart", () => {
  test("clicking a node opens the side drawer and navigates reporting lines", async () => {
    const user = userEvent.setup()
    render(<PengurusOrgChart />)

    const tree = screen.getByRole("tree", {
      name: "Struktur Pengurus DPK Peradah Mamuju",
    })
    expect(tree.getAttribute("data-layout")).toBe("chart")

    await user.click(screen.getByText("I Wayan Arya Kusuma"))

    expect(
      await screen.findByRole("dialog", { name: "I Wayan Arya Kusuma" })
    ).toBeTruthy()

    await user.click(
      screen.getByRole("button", { name: "Lihat profil anggota Ni Putu Sri Rahayu" })
    )

    expect(
      await screen.findByRole("dialog", { name: "Ni Putu Sri Rahayu" })
    ).toBeTruthy()
    expect(
      screen.getByRole("button", { name: "Lihat profil atasan I Wayan Arya Kusuma" })
    ).toBeTruthy()

    await user.click(screen.getByRole("button", { name: "Selesai" }))
  })

  test("searching and pressing Enter expands ancestors and jumps to the matching person", async () => {
    const user = userEvent.setup()
    render(<PengurusOrgChart />)

    expect(screen.queryByText("Ni Kadek Novianti")).toBeNull()

    const search = screen.getByLabelText("Cari pengurus")
    await user.type(search, "Novianti")
    expect(
      screen.getByRole("button", {
        name: "Loncat ke Ni Kadek Novianti, Staf Administrasi & Arsip",
      })
    ).toBeTruthy()

    await user.keyboard("{Enter}")

    expect(
      await screen.findByRole("dialog", { name: "Ni Kadek Novianti" })
    ).toBeTruthy()
  })

  test("zoom controls increase, decrease, and reset canvas scale", async () => {
    const user = userEvent.setup()
    render(<PengurusOrgChart />)

    const resetBtn = screen.getByRole("button", { name: "Reset zoom ke 100%" })
    expect(resetBtn.textContent).toBe("100%")

    await user.click(screen.getByRole("button", { name: "Perbesar bagan" }))
    expect(resetBtn.textContent).toBe("115%")

    await user.click(resetBtn)
    expect(resetBtn.textContent).toBe("100%")

    await user.click(screen.getByRole("button", { name: "Perkecil bagan" }))
    expect(resetBtn.textContent).toBe("85%")
  })

  test("an agent can inspect and operate every named control", async () => {
    render(<PengurusOrgChart />)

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
    for (const label of [
      "Cari pengurus",
      "Tampilan struktur pengurus",
      "Struktur Pengurus DPK Peradah Mamuju",
      "Buka Semua",
      "Ringkas",
      "Perbesar bagan",
      "Perkecil bagan",
      "Reset zoom ke 100%",
      "Sesuaikan ke layar",
      "Profil Pengurus",
    ]) {
      expect(labels, `${label} is missing from the snapshot`).toContain(label)
    }

    const result = await agent.act({
      steps: [
        {
          ref: "Tampilan struktur pengurus",
          action: "setValue",
          args: ["Daftar"],
        },
        {
          ref: "Perbesar bagan",
          action: "press",
        },
        {
          ref: "Struktur Pengurus DPK Peradah Mamuju",
          action: "setValue",
          args: ["Ni Putu Sri Rahayu — Sekretaris Umum"],
        },
      ],
    })

    expect(result.ok, result.error?.message).toBe(true)
    expect(
      screen
        .getByRole("tree", { name: "Struktur Pengurus DPK Peradah Mamuju" })
        .getAttribute("data-layout")
    ).toBe("list")
    expect(
      screen.getByRole("button", { name: "Reset zoom ke 100%" }).textContent
    ).toBe("115%")
    expect(
      await screen.findByRole("dialog", { name: "Ni Putu Sri Rahayu" })
    ).toBeTruthy()
  })
})
