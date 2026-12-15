const SUFFIXES = new Set(["jr", "sr", "ii", "iii", "iv", "v", "phd", "md", "s.ag", "m.pd", "drs"])

function firstGrapheme(text: string): string {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("id", { granularity: "grapheme" })
    const first = segmenter.segment(text)[Symbol.iterator]().next().value
    return first ? first.segment : ""
  }
  return Array.from(text)[0] ?? ""
}

export function getInitials(name: string, fallback = "?"): string {
  const cleaned = name.trim().replace(/\s+/g, " ")
  if (!cleaned) return fallback

  const words = cleaned
    .split(" ")
    .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter(Boolean)

  if (words.length === 0) {
    return firstGrapheme(cleaned).toUpperCase() || fallback
  }

  const meaningful = words.filter(
    (word) => !SUFFIXES.has(word.toLowerCase().replace(/\.$/, ""))
  )
  const list = meaningful.length > 0 ? meaningful : words

  if (list.length === 1) {
    return firstGrapheme(list[0]).toUpperCase() || fallback
  }

  const first = firstGrapheme(list[0]).toUpperCase()
  const last = firstGrapheme(list[list.length - 1]).toUpperCase()
  return `${first}${last}` || fallback
}

const numberFormatter = new Intl.NumberFormat("id-ID")

export function formatCount(value: number): string {
  if (!Number.isFinite(value)) return "0"
  return numberFormatter.format(value)
}
