import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { describe, expect, it } from "vitest"

import {
  ConfirmDialogProvider,
  useConfirm,
} from "@/components/ui/confirm-dialog"

function DemoConfirmHost() {
  const confirm = useConfirm()
  const [result, setResult] = React.useState("idle")

  return (
    <div>
      <button
        type="button"
        onClick={async () => {
          const ok = await confirm({
            title: "Hapus berita ini?",
            description: "Berita akan dihapus secara permanen.",
            confirmLabel: "Hapus Berita",
          })
          setResult(ok ? "confirmed" : "cancelled")
        }}
      >
        Hapus
      </button>
      <output data-testid="confirm-result">{result}</output>
    </div>
  )
}

describe("ConfirmDialog (@ui-sdk/react/alert-dialog)", () => {
  it("resolves false on cancel and true on confirm", async () => {
    const user = userEvent.setup()
    render(
      <ConfirmDialogProvider>
        <DemoConfirmHost />
      </ConfirmDialogProvider>
    )

    await user.click(screen.getByRole("button", { name: "Hapus" }))
    expect(screen.getByRole("alertdialog")).toBeTruthy()
    expect(screen.getByText("Hapus berita ini?")).toBeTruthy()

    await user.click(screen.getByRole("button", { name: "Batal" }))
    expect(screen.getByTestId("confirm-result").textContent).toBe("cancelled")

    await user.click(screen.getByRole("button", { name: "Hapus" }))
    await user.click(screen.getByRole("button", { name: "Hapus Berita" }))
    expect(screen.getByTestId("confirm-result").textContent).toBe("confirmed")
  })

  it("can be inspected and confirmed by a ui-sdk agent", async () => {
    render(
      <ConfirmDialogProvider>
        <DemoConfirmHost />
      </ConfirmDialogProvider>
    )

    const agent = createAgent()
    const user = userEvent.setup()
    await user.click(screen.getByRole("button", { name: "Hapus" }))

    const snapshot = agent
      .snapshot()
      .filter((entry) => !entry.offPage && entry.component !== "more")
    for (const entry of snapshot) {
      expect(entry.label, `${entry.component} ${entry.ref} has no label`).toBeTruthy()
    }
    const labels = snapshot.map((entry) => entry.label)
    expect(labels).toContain("Hapus berita ini?")
    expect(labels).toContain("Batal")
    expect(labels).toContain("Hapus Berita")
  })
})
