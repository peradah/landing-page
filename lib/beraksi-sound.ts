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

function strikeKempulGong(
  ctx: AudioContext,
  freq: number,
  startAt: number,
  volume: number
): void {
  const decaySec = 1.65
  const master = ctx.createGain()
  master.gain.setValueAtTime(0.0001, startAt)
  master.gain.exponentialRampToValueAtTime(volume, startAt + 0.022)
  master.gain.exponentialRampToValueAtTime(0.0001, startAt + decaySec)
  master.connect(ctx.destination)

  const oscBase = ctx.createOscillator()
  oscBase.type = "sine"
  oscBase.frequency.setValueAtTime(freq, startAt)

  const oscOmbak = ctx.createOscillator()
  oscOmbak.type = "sine"
  oscOmbak.frequency.setValueAtTime(freq * 1.0055, startAt)

  const ombakGain = ctx.createGain()
  ombakGain.gain.setValueAtTime(0.55, startAt)

  oscBase.connect(master)
  oscOmbak.connect(ombakGain)
  ombakGain.connect(master)

  oscBase.start(startAt)
  oscOmbak.start(startAt)
  oscBase.stop(startAt + decaySec + 0.05)
  oscOmbak.stop(startAt + decaySec + 0.05)
}

export interface GamelanNoteStep {
  /** Which BERAKSI key (0 = BER, 1 = A, 2 = K, 3 = S, 4 = I) is struck. */
  index: 0 | 1 | 2 | 3 | 4
  /** Beat duration multiplier relative to the melody's stepMs. */
  beats: number
  /** Optional octave shimmer (-1 jegogan, 0 gangsa, 1 kantilan). */
  octave?: -1 | 0 | 1
  /** Accentuates mallet strike brightness & volume. */
  accent?: boolean
  /** Sounds a deep warm Balinese kempul/gong underneath the beat. */
  gong?: boolean
}

export interface BeraksiMelody {
  id: string
  title: string
  subtitle: string
  stepMs: number
  decaySec: number
  steps: readonly GamelanNoteStep[]
}

export const BERAKSI_MELODIES: readonly BeraksiMelody[] = [
  {
    id: "tabuh-pembuka",
    title: "Tabuh Pembuka",
    subtitle: "Pelog · Hangat",
    stepMs: 265,
    decaySec: 0.62,
    steps: [
      { index: 0, beats: 2, gong: true, accent: true },
      { index: 1, beats: 1 },
      { index: 2, beats: 1 },
      { index: 3, beats: 2, accent: true },
      { index: 2, beats: 1 },
      { index: 1, beats: 1 },
      { index: 2, beats: 1 },
      { index: 3, beats: 1 },
      { index: 4, beats: 2, accent: true },
      { index: 3, beats: 1 },
      { index: 2, beats: 1 },
      { index: 3, beats: 2 },
      { index: 4, beats: 1, accent: true },
      { index: 3, beats: 1 },
      { index: 2, beats: 1 },
      { index: 1, beats: 1 },
      { index: 2, beats: 1 },
      { index: 3, beats: 1 },
      { index: 1, beats: 2 },
      { index: 2, beats: 1 },
      { index: 1, beats: 1 },
      { index: 0, beats: 4, gong: true, accent: true },
    ],
  },
  {
    id: "kotekan-beraksi",
    title: "Kotekan Beraksi",
    subtitle: "Lincah · Ritmis",
    stepMs: 185,
    decaySec: 0.42,
    steps: [
      { index: 0, beats: 1, gong: true, accent: true },
      { index: 2, beats: 1 },
      { index: 1, beats: 1 },
      { index: 3, beats: 1, accent: true },
      { index: 2, beats: 1 },
      { index: 4, beats: 1, accent: true },
      { index: 3, beats: 1 },
      { index: 2, beats: 1 },
      { index: 4, beats: 1, accent: true },
      { index: 2, beats: 1 },
      { index: 3, beats: 1 },
      { index: 1, beats: 1 },
      { index: 2, beats: 1 },
      { index: 0, beats: 1, accent: true },
      { index: 1, beats: 1 },
      { index: 2, beats: 1 },
      { index: 3, beats: 1, gong: true, accent: true },
      { index: 4, beats: 1 },
      { index: 3, beats: 1 },
      { index: 2, beats: 1 },
      { index: 4, beats: 1, accent: true },
      { index: 3, beats: 1 },
      { index: 1, beats: 1 },
      { index: 2, beats: 1 },
      { index: 0, beats: 1 },
      { index: 1, beats: 1 },
      { index: 2, beats: 1 },
      { index: 3, beats: 1 },
      { index: 4, beats: 2, accent: true },
      { index: 2, beats: 1 },
      { index: 0, beats: 3, gong: true, accent: true },
    ],
  },
  {
    id: "kidung-dharma",
    title: "Kidung Dharma",
    subtitle: "Teduh · Meditatif",
    stepMs: 360,
    decaySec: 0.96,
    steps: [
      { index: 0, beats: 2, gong: true, accent: true },
      { index: 2, beats: 2 },
      { index: 3, beats: 3, accent: true },
      { index: 2, beats: 1 },
      { index: 1, beats: 2 },
      { index: 0, beats: 2 },
      { index: 2, beats: 3, gong: true },
      { index: 1, beats: 1 },
      { index: 3, beats: 2 },
      { index: 4, beats: 3, accent: true },
      { index: 3, beats: 1 },
      { index: 2, beats: 2 },
      { index: 1, beats: 2 },
      { index: 2, beats: 1 },
      { index: 1, beats: 1 },
      { index: 0, beats: 4, gong: true, accent: true },
    ],
  },
] as const

export interface GamelanStrikeOptions {
  volume?: number
  decaySec?: number
  octave?: -1 | 0 | 1
  accent?: boolean
  gong?: boolean
}

/**
 * Strikes one of the 5 BERAKSI Balinese bronze gamelan keys with optional
 * upper kantilan shimmer and warm kempul gong resonance on phrase downbeats.
 */
export function playGamelanStrike(
  index: number,
  options: GamelanStrikeOptions = {}
): void {
  if (!isSoundEnabled()) return
  const {
    volume = 0.082,
    decaySec = 0.58,
    octave = 0,
    accent = false,
    gong = false,
  } = options
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    if (ctx.state === "suspended") {
      void ctx.resume()
    }
    const safeIdx =
      ((index % PENTATONIC_5_HZ.length) + PENTATONIC_5_HZ.length) %
      PENTATONIC_5_HZ.length
    const baseFreq = PENTATONIC_5_HZ[safeIdx] * Math.pow(2, octave)
    const now = ctx.currentTime
    const strikeVol = accent ? Math.min(0.11, volume * 1.18) : volume

    // Main gangsa bronze key
    strikeNote(ctx, baseFreq, now, strikeVol, decaySec)

    // Delicate octave sparkle on accented melody hits (like paired kantilan)
    if (accent) {
      strikeNote(ctx, baseFreq * 2, now + 0.008, strikeVol * 0.24, decaySec * 0.55)
    }

    // Warm low Kempul/Gong foundation on phrase anchors
    if (gong) {
      const gongFreq = safeIdx === 2 || safeIdx === 4 ? 196.0 : 146.83
      strikeKempulGong(ctx, gongFreq, now, 0.072)
    }
  } catch {
    // Gracefully ignore audio errors in restricted environments
  }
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

/**
 * Tactile papery peel-up sound when grabbing a guestbook sticker off the board.
 */
export function playStickerPeel(): void {
  if (!isSoundEnabled()) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    if (ctx.state === "suspended") {
      void ctx.resume()
    }
    const now = ctx.currentTime

    // Short rising filtered noise whisper (paper lifting off adhesive)
    const bufferSize = Math.floor(ctx.sampleRate * 0.085)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = "bandpass"
    filter.frequency.setValueAtTime(1400, now)
    filter.frequency.exponentialRampToValueAtTime(3400, now + 0.08)
    filter.Q.setValueAtTime(1.4, now)

    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.0001, now)
    noiseGain.gain.exponentialRampToValueAtTime(0.055, now + 0.018)
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085)

    noise.connect(filter)
    filter.connect(noiseGain)
    noiseGain.connect(ctx.destination)
    noise.start(now)
    noise.stop(now + 0.09)

    // Subtle upward tactile lift harmonic
    const osc = ctx.createOscillator()
    osc.type = "sine"
    osc.frequency.setValueAtTime(480, now)
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.065)

    const oscGain = ctx.createGain()
    oscGain.gain.setValueAtTime(0.0001, now)
    oscGain.gain.exponentialRampToValueAtTime(0.028, now + 0.012)
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075)

    osc.connect(oscGain)
    oscGain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.08)
  } catch {
    // Ignore
  }
}

/**
 * Warm muted press-down thud when sticking a guestbook sticker back onto the board.
 */
export function playStickerStick(): void {
  if (!isSoundEnabled()) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    if (ctx.state === "suspended") {
      void ctx.resume()
    }
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    osc.type = "triangle"
    osc.frequency.setValueAtTime(210, now)
    osc.frequency.exponentialRampToValueAtTime(98, now + 0.075)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.006)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.09)

    // Tiny crisp adhesive pat
    strikeNote(ctx, 659.25, now + 0.004, 0.018, 0.09)
  } catch {
    // Ignore
  }
}

/**
 * Bright joyful sparkle for heart/petal bursts on guestbook stickers.
 */
export function playHeartPop(): void {
  if (!isSoundEnabled()) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    if (ctx.state === "suspended") {
      void ctx.resume()
    }
    const now = ctx.currentTime
    strikeNote(ctx, 880.0, now, 0.048, 0.22)
    strikeNote(ctx, 1318.51, now + 0.055, 0.055, 0.32)
  } catch {
    // Ignore
  }
}
