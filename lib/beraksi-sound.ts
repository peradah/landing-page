/**
 * Synthesizes a subtle Balinese bronze gender-chime note on the warm
 * 5-tone pentatonic scale (D5, E5, G5, A5, C6) using Web Audio API.
 * Designed exclusively for explicit user click / keyboard interactions.
 */

const PENTATONIC_FREQS_HZ = [587.33, 659.25, 783.99, 880.0, 1046.5] as const

let sharedCtx: AudioContext | null = null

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

export function playBeraksiChime(index: number): void {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    if (ctx.state === "suspended") {
      void ctx.resume()
    }

    const freq =
      PENTATONIC_FREQS_HZ[
        ((index % PENTATONIC_FREQS_HZ.length) + PENTATONIC_FREQS_HZ.length) %
          PENTATONIC_FREQS_HZ.length
      ]

    const now = ctx.currentTime
    const master = ctx.createGain()
    master.gain.setValueAtTime(0.0001, now)
    master.gain.exponentialRampToValueAtTime(0.075, now + 0.006)
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.48)
    master.connect(ctx.destination)

    // Paired detuned fundamentals for subtle Balinese bronze ombak shimmer
    const oscPrimary = ctx.createOscillator()
    oscPrimary.type = "sine"
    oscPrimary.frequency.setValueAtTime(freq, now)

    const oscShimmer = ctx.createOscillator()
    oscShimmer.type = "sine"
    oscShimmer.frequency.setValueAtTime(freq * 1.0035, now)

    const shimmerGain = ctx.createGain()
    shimmerGain.gain.setValueAtTime(0.45, now)

    // Delicate short octave overtone for soft mallet strike articulation
    const oscAttack = ctx.createOscillator()
    oscAttack.type = "triangle"
    oscAttack.frequency.setValueAtTime(freq * 2, now)

    const attackGain = ctx.createGain()
    attackGain.gain.setValueAtTime(0.0001, now)
    attackGain.gain.exponentialRampToValueAtTime(0.18, now + 0.004)
    attackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09)

    oscPrimary.connect(master)
    oscShimmer.connect(shimmerGain)
    shimmerGain.connect(master)
    oscAttack.connect(attackGain)
    attackGain.connect(master)

    oscPrimary.start(now)
    oscShimmer.start(now)
    oscAttack.start(now)

    const stopAt = now + 0.52
    oscPrimary.stop(stopAt)
    oscShimmer.stop(stopAt)
    oscAttack.stop(now + 0.11)
  } catch {
    // Gracefully ignore audio errors in restricted environments
  }
}
