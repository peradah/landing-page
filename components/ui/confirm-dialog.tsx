"use client"

import * as React from "react"
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  createConfirm,
} from "@ui-sdk/react/alert-dialog"
import { AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"

export interface ConfirmDialogOptions {
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: "destructive" | "default"
}

type ConfirmFn = (options: ConfirmDialogOptions) => Promise<boolean>

const ConfirmContext = React.createContext<ConfirmFn | null>(null)

export function ConfirmDialogProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [confirm] = React.useState(() => createConfirm<ConfirmDialogOptions>())

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <AlertDialog controller={confirm.controller}>
        <AlertDialogBackdrop className="pointer-events-auto fixed inset-0 z-50 bg-black/35 backdrop-blur-xs transition-opacity duration-150 ease-(--ease-out) data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
        <AlertDialogContent<ConfirmDialogOptions> className="pointer-events-auto fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-5 rounded-[24px] bg-popover p-6 text-popover-foreground shadow-xl ring-1 ring-foreground/8 outline-none transition-[opacity,transform] duration-200 ease-(--ease-out) data-starting-style:translate-y-[calc(-50%+10px)] data-starting-style:scale-96 data-starting-style:opacity-0 data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-140 motion-reduce:transition-none sm:max-w-[420px]">
          {(state) => {
            const payload = state.payload
            const isDestructive = (payload?.tone ?? "destructive") === "destructive"

            return (
              <>
                <div className="flex items-start gap-3.5">
                  {isDestructive && (
                    <span
                      aria-hidden="true"
                      className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-2xl bg-destructive/10 text-destructive"
                    >
                      <AlertTriangle className="size-4.5" />
                    </span>
                  )}
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <AlertDialogTitle className="font-serif text-[22px] leading-snug font-medium tracking-[-0.015em] text-foreground">
                      {payload?.title ?? "Konfirmasi Tindakan"}
                    </AlertDialogTitle>
                    {payload?.description && (
                      <AlertDialogDescription className="text-[13.5px] leading-relaxed text-muted-foreground">
                        {payload.description}
                      </AlertDialogDescription>
                    )}
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <AlertDialogClose
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        className="rounded-full px-4"
                      />
                    }
                  >
                    {payload?.cancelLabel ?? "Batal"}
                  </AlertDialogClose>
                  <AlertDialogClose
                    value="confirm"
                    render={
                      <Button
                        type="button"
                        variant={isDestructive ? "destructive" : "default"}
                        className="rounded-full px-5"
                      />
                    }
                  >
                    {payload?.confirmLabel ?? "Hapus"}
                  </AlertDialogClose>
                </div>
              </>
            )
          }}
        </AlertDialogContent>
      </AlertDialog>
    </ConfirmContext.Provider>
  )
}

export function useConfirm(): ConfirmFn {
  const ctx = React.useContext(ConfirmContext)
  if (!ctx) {
    throw new Error("useConfirm must be used within a ConfirmDialogProvider")
  }
  return ctx
}
