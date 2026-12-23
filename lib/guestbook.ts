export type GuestbookNoteColor = "cream" | "gold" | "blush" | "sage" | "sky"

export type GuestbookStickerStyle = "vinyl" | "washi" | "stamp" | "polaroid"

export type GuestbookVinylShape =
  | "rounded"
  | "ellipse"
  | "octagon"
  | "star"
  | "arch"

export type GuestbookStampId =
  | "kamboja"
  | "tridatu"
  | "beraksi"
  | "penjor"
  | "lotus"
  | "sparkle"

export interface GuestbookStroke {
  color: string
  width: number
  points: [number, number][]
}

export const GUESTBOOK_CANVAS_WIDTH = 320
export const GUESTBOOK_CANVAS_HEIGHT = 180

export const GUESTBOOK_INK_COLORS = [
  { id: "ink", label: "Tinta Hitam", hex: "#1f1919" },
  { id: "crimson", label: "Merah Peradah", hex: "#b81d24" },
  { id: "gold", label: "Emas Dharma", hex: "#b45309" },
  { id: "forest", label: "Hijau Alam", hex: "#166534" },
] as const

export const ALLOWED_INK_HEX = new Set<string>(
  GUESTBOOK_INK_COLORS.map((c) => c.hex)
)

export const GUESTBOOK_STICKER_STYLES: readonly {
  id: GuestbookStickerStyle
  label: string
}[] = [
  { id: "vinyl", label: "Vinyl" },
  { id: "washi", label: "Washi Tape" },
  { id: "stamp", label: "Prangko" },
  { id: "polaroid", label: "Kartu Pos" },
] as const

export const GUESTBOOK_STICKER_STYLE_IDS: GuestbookStickerStyle[] = [
  "vinyl",
  "washi",
  "stamp",
  "polaroid",
]

export const GUESTBOOK_VINYL_SHAPES: readonly {
  id: GuestbookVinylShape
  label: string
}[] = [
  { id: "rounded", label: "Kotak" },
  { id: "ellipse", label: "Elips" },
  { id: "octagon", label: "Oktagon" },
  { id: "star", label: "Bintang" },
  { id: "arch", label: "Kubah" },
] as const

export const GUESTBOOK_VINYL_SHAPE_IDS: GuestbookVinylShape[] = [
  "rounded",
  "ellipse",
  "octagon",
  "star",
  "arch",
]

export const GUESTBOOK_STAMPS: readonly {
  id: GuestbookStampId
  label: string
}[] = [
  { id: "kamboja", label: "Kamboja" },
  { id: "tridatu", label: "Tridatu" },
  { id: "beraksi", label: "BERAKSI" },
  { id: "penjor", label: "Penjor" },
  { id: "lotus", label: "Padma" },
  { id: "sparkle", label: "Kilau" },
] as const

export const GUESTBOOK_STAMP_IDS: GuestbookStampId[] = [
  "kamboja",
  "tridatu",
  "beraksi",
  "penjor",
  "lotus",
  "sparkle",
]

export const GUESTBOOK_PAPER_THEMES: Record<
  GuestbookNoteColor,
  {
    label: string
    cardClass: string
    swatchClass: string
    tapeClass: string
  }
> = {
  cream: {
    label: "Kertas Gading",
    cardClass:
      "bg-[#fdfaf2] border-[#e7dcc5] text-[#231c18] dark:bg-[#241e18] dark:border-[#3d3328] dark:text-[#f5efe4]",
    swatchClass: "bg-[#f8f0dc] border-[#d6c49e]",
    tapeClass: "bg-[#e7dcc5]/75 dark:bg-[#f5efe4]/20",
  },
  gold: {
    label: "Kuning Cendana",
    cardClass:
      "bg-[#fef7dc] border-[#eed995] text-[#292012] dark:bg-[#2a2313] dark:border-[#4b3e1d] dark:text-[#faf1d4]",
    swatchClass: "bg-[#fae8a8] border-[#dfc064]",
    tapeClass: "bg-[#e8cf7c]/75 dark:bg-[#faf1d4]/20",
  },
  blush: {
    label: "Merah Muda Lembut",
    cardClass:
      "bg-[#fef1f2] border-[#f4cfd3] text-[#2a1719] dark:bg-[#291719] dark:border-[#4a282c] dark:text-[#fae6e8]",
    swatchClass: "bg-[#fbd7db] border-[#e4a6ad]",
    tapeClass: "bg-[#eebec4]/75 dark:bg-[#fae6e8]/20",
  },
  sage: {
    label: "Hijau Daun",
    cardClass:
      "bg-[#f1f8f3] border-[#cbe3d2] text-[#17261c] dark:bg-[#16241b] dark:border-[#294232] dark:text-[#e4f3e8]",
    swatchClass: "bg-[#d5ebd9] border-[#9ec5a8]",
    tapeClass: "bg-[#bcdac4]/75 dark:bg-[#e4f3e8]/20",
  },
  sky: {
    label: "Biru Langit",
    cardClass:
      "bg-[#f0f7fe] border-[#c8dff5] text-[#162230] dark:bg-[#15212d] dark:border-[#273d54] dark:text-[#e4f0fb]",
    swatchClass: "bg-[#d2e7fa] border-[#9bc0e4]",
    tapeClass: "bg-[#bbd7f2]/75 dark:bg-[#e4f0fb]/20",
  },
}

export const GUESTBOOK_COLOR_KEYS: GuestbookNoteColor[] = [
  "cream",
  "gold",
  "blush",
  "sage",
  "sky",
]

/**
 * Deterministic fallback style for older notes created before styles existed,
 * giving the wall natural tactile variety right away.
 */
export function resolveStickerStyle(
  style: GuestbookStickerStyle | undefined,
  seedId: string
): GuestbookStickerStyle {
  if (style && GUESTBOOK_STICKER_STYLE_IDS.includes(style)) {
    return style
  }
  let hash = 0
  for (let i = 0; i < seedId.length; i++) {
    hash = (hash * 31 + seedId.charCodeAt(i)) >>> 0
  }
  return GUESTBOOK_STICKER_STYLE_IDS[hash % GUESTBOOK_STICKER_STYLE_IDS.length]
}

export function resolveVinylShape(
  shape: GuestbookVinylShape | undefined,
  seedId: string
): GuestbookVinylShape {
  if (shape && GUESTBOOK_VINYL_SHAPE_IDS.includes(shape)) {
    return shape
  }
  let hash = 0
  for (let i = 0; i < seedId.length; i++) {
    hash = (hash * 37 + seedId.charCodeAt(i)) >>> 0
  }
  return GUESTBOOK_VINYL_SHAPE_IDS[hash % GUESTBOOK_VINYL_SHAPE_IDS.length]
}

/**
 * Converts stroke points into a smooth SVG quadratic Bezier path string.
 */
export function strokesToSvgPath(points: [number, number][]): string {
  if (points.length === 0) return ""
  if (points.length === 1) {
    const [x, y] = points[0]
    return `M ${x} ${y} L ${x + 0.1} ${y + 0.1}`
  }
  if (points.length === 2) {
    const [[x0, y0], [x1, y1]] = points
    return `M ${x0} ${y0} L ${x1} ${y1}`
  }

  let d = `M ${points[0][0]} ${points[0][1]}`
  for (let i = 1; i < points.length - 1; i++) {
    const [cx, cy] = points[i]
    const [nx, ny] = points[i + 1]
    const mx = Number(((cx + nx) / 2).toFixed(1))
    const my = Number(((cy + ny) / 2).toFixed(1))
    d += ` Q ${cx} ${cy} ${mx} ${my}`
  }
  const last = points[points.length - 1]
  d += ` L ${last[0]} ${last[1]}`
  return d
}

function filterValidStrokes(items: unknown): GuestbookStroke[] {
  if (!Array.isArray(items)) return []
  return items.filter(
    (item): item is GuestbookStroke =>
      Boolean(item) &&
      typeof item.color === "string" &&
      typeof item.width === "number" &&
      Array.isArray(item.points) &&
      item.points.length > 0
  )
}

export interface GuestbookDrawingPayload {
  strokes: GuestbookStroke[]
  style?: GuestbookStickerStyle
  shape?: GuestbookVinylShape
  stamp?: GuestbookStampId | null
}

/**
 * Serializes strokes + optional sticker style & shape into drawingJson
 * without requiring any database schema migration.
 */
export function serializeGuestbookPayload(
  payload: GuestbookDrawingPayload
): string | null {
  const hasMetadata = Boolean(payload.style || payload.shape || payload.stamp)
  if (!hasMetadata && payload.strokes.length === 0) {
    return null
  }
  return JSON.stringify({
    v: 2,
    strokes: payload.strokes,
    style: payload.style,
    shape: payload.shape,
    stamp: payload.stamp ?? null,
  })
}

export function parseGuestbookPayload(
  raw: string | null | undefined
): GuestbookDrawingPayload {
  if (!raw) return { strokes: [] }
  try {
    const parsed = JSON.parse(raw) as unknown
    if (Array.isArray(parsed)) {
      return { strokes: filterValidStrokes(parsed) }
    }
    if (parsed && typeof parsed === "object") {
      const obj = parsed as {
        strokes?: unknown
        style?: unknown
        shape?: unknown
        stamp?: unknown
      }
      const style = GUESTBOOK_STICKER_STYLE_IDS.includes(
        obj.style as GuestbookStickerStyle
      )
        ? (obj.style as GuestbookStickerStyle)
        : undefined
      const shape = GUESTBOOK_VINYL_SHAPE_IDS.includes(
        obj.shape as GuestbookVinylShape
      )
        ? (obj.shape as GuestbookVinylShape)
        : undefined
      const stamp = GUESTBOOK_STAMP_IDS.includes(obj.stamp as GuestbookStampId)
        ? (obj.stamp as GuestbookStampId)
        : null
      return {
        strokes: filterValidStrokes(obj.strokes),
        style,
        shape,
        stamp,
      }
    }
    return { strokes: [] }
  } catch {
    return { strokes: [] }
  }
}

export function parseGuestbookStrokes(
  raw: string | null | undefined
): GuestbookStroke[] {
  return parseGuestbookPayload(raw).strokes
}
