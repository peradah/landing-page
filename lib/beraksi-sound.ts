/**
 * Balinese bronze gender-chime Web Audio synthesizer for Peradah Mamuju.
 * All audio honours the global user mute preference stored in localStorage.
 */

import * as React from "react"

const STORAGE_KEY = "peradah:sound"

const PENTATONIC_5_HZ = [587.33, 659.25, 783.99, 880.0, 1046.5] as const
const PENTATONIC_8_HZ = [
  587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98,
] as const

let sharedCtx: AudioContext | null = null
let cachedEnabled: boolean | null = null
const listeners = new Set<() => void>()

function readInitialEnabled(): boolean {
  if (typeof window === "undefined") return true
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === "off") return false
  } catch {
    // Ignore storage access errors
  }
  return true
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return true
  if (cachedEnabled === null) {
    cachedEnabled = readInitialEnabled()
  }
  return cachedEnabled
}

export function setSoundEnabled(next: boolean): void {
  cachedEnabled = next
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off")
    } catch {
      // Ignore storage access errors
    }
  }
  listeners.forEach((fn) => fn())
}

function subscribeSound(callback: () => void): () => void {
  listeners.add(callback)
  return () => listeners.delete(callback)
}

export function useSoundEnabled(): [boolean, (next: boolean) => void] {
  const enabled = React.useSyncExternalStore(
    subscribeSound,
    isSoundEnabled,
    () => true
  )
  return [enabled, setSoundEnabled]
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  const Ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctor) return null
  if (!sharedCtx) {
    sharedCtx = new Ctor()
  }
  return sharedCtx
}

/**
 * Unlocks the shared AudioContext on the first user gesture so subsequent
 * hover, swipe, and visible auto-cycle transitions play without delay.
 */
export function unlockBeraksiAudio(): void {
  if (!isSoundEnabled()) return
  try {
    const ctx = getAudioContext()
    if (ctx && ctx.state === "suspended") {
      void ctx.resume()
    }
  } catch {
    // Ignore audio errors in restricted environments
  }
}

function strikeNote(
  ctx: AudioContext,
  freq: number,
  startAt: number,
  volume: number,
  decaySec: number
): void {
  const master = ctx.createGain()
  master.gain.setValueAtTime(0.0001, startAt)
  master.gain.exponentialRampToValueAtTime(volume, startAt + 0.006)
  master.gain.exponentialRampToValueAtTime(0.0001, startAt + decaySec)
  master.connect(ctx.destination)

  // Paired detuned fundamentals for subtle Balinese bronze ombak shimmer
  const oscPrimary = ctx.createOscillator()
  oscPrimary.type = "sine"
  oscPrimary.frequency.setValueAtTime(freq, startAt)

  const oscShimmer = ctx.createOscillator()
  oscShimmer.type = "sine"
  oscShimmer.frequency.setValueAtTime(freq * 1.0035, startAt)

  const shimmerGain = ctx.createGain()
  shimmerGain.gain.setValueAtTime(0.45, startAt)

  // Delicate short octave overtone for soft wooden mallet strike articulation
  const oscAttack = ctx.createOscillator()
  oscAttack.type = "triangle"
  oscAttack.frequency.setValueAtTime(freq * 2, startAt)

  const attackGain = ctx.createGain()
  attackGain.gain.setValueAtTime(0.0001, startAt)
  attackGain.gain.exponentialRampToValueAtTime(0.16, startAt + 0.004)
  attackGain.gain.exponentialRampToValueAtTime(
    0.0001,
    startAt + Math.min(0.09, decaySec * 0.4)
  )

  oscPrimary.connect(master)
  oscShimmer.connect(shimmerGain)
  shimmerGain.connect(master)
  oscAttack.connect(attackGain)
  attackGain.connect(master)

  oscPrimary.start(startAt)
  oscShimmer.start(startAt)
  oscAttack.start(startAt)

  const stopAt = startAt + decaySec + 0.04
  oscPrimary.stop(stopAt)
  oscShimmer.stop(stopAt)
  oscAttack.stop(startAt + Math.min(0.11, decaySec * 0.5))
}

export interface ChimeOptions {
  /** Peak gain (default 0.075 for direct interaction, lower for ambient transitions). */
  volume?: number
  /** Skip attempting to resume a suspended context (used for background auto-cycle). */
  onlyIfUnlocked?: boolean
}

export function playBeraksiChime(
  index: number,
  options: ChimeOptions = {}
): void {
  if (!isSoundEnabled()) return
  const { volume = 0.075, onlyIfUnlocked = false } = options
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    if (ctx.state === "suspended") {
      if (onlyIfUnlocked) return
      void ctx.resume()
    }
    const freq =
      PENTATONIC_5_HZ[
        ((index % PENTATONIC_5_HZ.length) + PENTATONIC_5_HZ.length) %
          PENTATONIC_5_HZ.length
      ]
    strikeNote(ctx, freq, ctx.currentTime, volume, 0.48)
  } catch {
    // Gracefully ignore audio errors in restricted environments
  }
}

/**
 * Whisper-soft ascending Balinese micro-note for hovering through the 8 program divisions.
 */
export function playDivisionTick(index: number): void {
  if (!isSoundEnabled()) return
  try {
    const ctx = getAudioContext()
    if (!ctx || ctx.state === "suspended") return
    const freq =
      PENTATONIC_8_HZ[
        ((index % PENTATONIC_8_HZ.length) + PENTATONIC_8_HZ.length) %
          PENTATONIC_8_HZ.length
      ]
    strikeNote(ctx, freq, ctx.currentTime, 0.032, 0.24)
  } catch {
    // Ignore
  }
}

/**
 * Crisp two-note confirmation chime (used for click-to-copy and Agenda RSVP).
 */
export function playConfirmChime(): void {
  if (!isSoundEnabled()) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    if (ctx.state === "suspended") {
      void ctx.resume()
    }
    const now = ctx.currentTime
    strikeNote(ctx, 783.99, now, 0.052, 0.28)
    strikeNote(ctx, 1046.5, now + 0.08, 0.058, 0.36)
  } catch {
    // Ignore
  }
}

/**
 * Auspicious 3-note ascending Balinese resolution chord on contact form submit.
 */
export function playSuccessChord(): void {
  if (!isSoundEnabled()) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    if (ctx.state === "suspended") {
      void ctx.resume()
    }
    const now = ctx.currentTime
    strikeNote(ctx, 587.33, now, 0.055, 0.46)
    strikeNote(ctx, 783.99, now + 0.09, 0.055, 0.48)
    strikeNote(ctx, 1174.66, now + 0.18, 0.062, 0.56)
  } catch {
    // Ignore
  }
}

/**
 * Delicate single bronze tap for subtle UI confirmations (gallery click, unmuting sound).
 */
export function playSoftTap(): void {
  if (!isSoundEnabled()) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    if (ctx.state === "suspended") {
      void ctx.resume()
    }
    strikeNote(ctx, 880.0, ctx.currentTime, 0.042, 0.2)
  } catch {
    // Ignore
  }
}
