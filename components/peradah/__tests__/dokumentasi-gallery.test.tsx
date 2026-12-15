import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { describe, expect, test, vi } from "vitest"

import { DokumentasiGallery } from "@/components/peradah/dokumentasi-gallery"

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
  usePathname: () => "/dokumentasi",
  useSearchParams: () => new URLSearchParams(),
}))

const agent = createAgent()

describe("DokumentasiGallery", () => {
  test("opens the image viewer and navigates via next/prev buttons, keyboard, and clickable thumbnails", async () => {
    const user = userEvent.setup()
    render(<DokumentasiGallery />)

    await user.click(
      screen.getByRole("button", {
        name: "Lihat foto Fajar Persembahyangan Bersama",
      })
    )

    expect(
      await screen.findByRole("dialog", { name: "Fajar Persembahyangan Bersama" })
    ).toBeTruthy()
    expect(screen.getByText("1 / 8")).toBeTruthy()

    await user.click(screen.getByRole("button", { name: "Foto berikutnya" }))
    expect(
      await screen.findByRole("dialog", {
        name: "Bale Diskusi & Sekolah Kepemimpinan",
      })
    ).toBeTruthy()
    expect(screen.getByText("2 / 8")).toBeTruthy()

    await user.click(
      screen.getByRole("button", {
        name: "Pilih thumbnail Penanaman Mangrove Pesisir",
      })
    )
    expect(
      await screen.findByRole("dialog", { name: "Penanaman Mangrove Pesisir" })
    ).toBeTruthy()
    expect(screen.getByText("3 / 8")).toBeTruthy()

    await user.keyboard("{ArrowLeft}")
    expect(
      await screen.findByRole("dialog", {
        name: "Bale Diskusi & Sekolah Kepemimpinan",
      })
    ).toBeTruthy()

    await user.click(screen.getByRole("button", { name: "Tutup penampil gambar" }))
  })

  test("viewer zoom controls zoom in, zoom out, reset, and reset when switching photos", async () => {
    const user = userEvent.setup()
    render(<DokumentasiGallery />)

    await user.click(
      screen.getByRole("button", {
        name: "Lihat foto Fajar Persembahyangan Bersama",
      })
    )

    const zoomOutBtn = screen.getByRole("button", { name: "Perkecil gambar" })
    const resetBtn = screen.getByRole("button", { name: "Reset zoom gambar" })
    const zoomInBtn = screen.getByRole("button", { name: "Perbesar gambar" })

    expect(resetBtn.textContent).toBe("100%")
    expect((zoomOutBtn as HTMLButtonElement).disabled).toBe(true)

    await user.click(zoomInBtn)
    expect(resetBtn.textContent).toBe("150%")
    expect((zoomOutBtn as HTMLButtonElement).disabled).toBe(false)

    await user.click(zoomInBtn)
    expect(resetBtn.textContent).toBe("200%")

    await user.click(zoomOutBtn)
    expect(resetBtn.textContent).toBe("150%")

    await user.click(screen.getByRole("button", { name: "Foto berikutnya" }))
    expect(resetBtn.textContent).toBe("100%")

    await user.keyboard("+")
    expect(resetBtn.textContent).toBe("150%")

    await user.click(resetBtn)
    expect(resetBtn.textContent).toBe("100%")
  })

  test("an agent can filter the gallery and inspect named viewer controls", async () => {
    render(<DokumentasiGallery />)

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
      "Cari dokumentasi",
      "Lihat foto Fajar Persembahyangan Bersama",
      "Penampil Galeri Dokumentasi",
    ]) {
      expect(labels, `${label} is missing from the snapshot`).toContain(label)
    }

    const result = await agent.act({
      steps: [
        {
          ref: "Cari dokumentasi",
          action: "setValue",
          args: ["Persembahyangan"],
        },
        {
          ref: "Lihat foto Fajar Persembahyangan Bersama",
          action: "press",
        },
      ],
    })

    expect(result.ok, result.error?.message).toBe(true)
    expect(
      await screen.findByRole("dialog", { name: "Fajar Persembahyangan Bersama" })
    ).toBeTruthy()
    expect(screen.getByText("1 / 1")).toBeTruthy()
  })
})
