import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"

import { SiteNavbar } from "@/components/peradah/site-navbar"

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

describe("SiteNavbar GabungKaderDialog", () => {
  test("opens on click, stays open on interaction, and forwards registration to WhatsApp", async () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null)
    const user = userEvent.setup()
    render(<SiteNavbar />)

    await user.click(screen.getByRole("button", { name: "Gabung Kader" }))

    const dialog = await screen.findByRole("dialog", {
      name: "Gabung Kader Peradah",
    })
    expect(dialog).toBeTruthy()
    expect(dialog.closest("header")).toBeNull()
    expect(dialog.className).toContain("pointer-events-auto")

    const nameInput = screen.getByLabelText("Nama Lengkap")
    await user.click(nameInput)
    await user.type(nameInput, "Putu Hendra")
    expect((nameInput as HTMLInputElement).value).toBe("Putu Hendra")
    expect(
      screen.getByRole("dialog", { name: "Gabung Kader Peradah" })
    ).toBeTruthy()

    const selectTrigger = screen.getByLabelText("Kecamatan")
    await user.click(selectTrigger)
    const kalukku = await screen.findByRole("option", { name: "Kec. Kalukku" })
    await user.click(kalukku)
    expect(
      screen.getByRole("dialog", { name: "Gabung Kader Peradah" })
    ).toBeTruthy()

    const contactInput = screen.getByLabelText("WhatsApp / Surel")
    await user.type(contactInput, "081234567890")
    await user.click(screen.getByRole("button", { name: "Kirim Pendaftaran" }))

    expect(await screen.findByText("Pendaftaran Diterima")).toBeTruthy()
    expect(openSpy).toHaveBeenCalledTimes(1)
    const openedUrl = String(openSpy.mock.calls[0]?.[0] ?? "")
    expect(openedUrl).toContain("https://wa.me/6285696809798?text=")
    expect(decodeURIComponent(openedUrl)).toContain("Putu Hendra")
    expect(decodeURIComponent(openedUrl)).toContain("Kec. Kalukku")

    const waLink = screen.getByRole("link", { name: /Lanjutkan ke WhatsApp/i })
    expect(waLink.getAttribute("href")).toBe(openedUrl)

    expect(
      screen.getByRole("dialog", { name: "Gabung Kader Peradah" })
    ).toBeTruthy()
    openSpy.mockRestore()
  })
})
