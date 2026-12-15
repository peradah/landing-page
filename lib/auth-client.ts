"use client"

import { inferAdditionalFields } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

import type { AuthInstance } from "@/lib/auth"

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<AuthInstance>()],
})
