import { toNextJsHandler } from "better-auth/next-js"

import { auth } from "@/lib/auth"
import { ensureDatabaseReady } from "@/lib/db/bootstrap"

const handlers = toNextJsHandler(auth)

export async function GET(request: Request) {
  await ensureDatabaseReady()
  return handlers.GET(request)
}

export async function POST(request: Request) {
  await ensureDatabaseReady()
  return handlers.POST(request)
}

export async function PATCH(request: Request) {
  await ensureDatabaseReady()
  return handlers.PATCH(request)
}

export async function PUT(request: Request) {
  await ensureDatabaseReady()
  return handlers.PUT(request)
}

export async function DELETE(request: Request) {
  await ensureDatabaseReady()
  return handlers.DELETE(request)
}
