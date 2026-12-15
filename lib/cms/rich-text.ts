import sanitizeHtml from "sanitize-html"

const RICH_HTML_PATTERN =
  /^\s*<(?:p|h[1-6]|ul|ol|blockquote|div|figure|img|hr|pre)\b/i

const ALLOWED_TAGS = [
  "p",
  "br",
  "h2",
  "h3",
  "h4",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "hr",
  "code",
  "pre",
]

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ALLOWED_TAGS,
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "title"],
    p: ["style"],
    h2: ["style"],
    h3: ["style"],
    h4: ["style"],
  },
  allowedStyles: {
    "*": {
      "text-align": [/^(left|center|right|justify)$/],
    },
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: {
    img: ["http", "https"],
  },
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href?.trim() ?? ""
      const isExternal = /^https?:\/\//i.test(href)
      return {
        tagName,
        attribs: {
          ...attribs,
          ...(isExternal
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {}),
        },
      }
    },
  },
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export function isRichHtmlBody(body: string[]): boolean {
  if (body.length === 0) return false
  return body.some((entry) => RICH_HTML_PATTERN.test(entry))
}

export function sanitizeRichHtml(html: string): string {
  return sanitizeHtml(html, SANITIZE_OPTIONS).trim()
}

export function stripHtmlToText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim()
}

/**
 * Converts a stored news `body` array (either rich HTML or legacy plain-text paragraphs)
 * into clean HTML suitable for TipTap or rich rendering.
 */
export function newsBodyToHtml(body: string[]): string {
  if (body.length === 0) return ""
  if (isRichHtmlBody(body)) {
    return sanitizeRichHtml(body.join("\n"))
  }
  return body
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join("")
}

/**
 * Sanitizes an incoming `body` array from the CMS API before saving to Turso.
 * Preserves legacy plain-text arrays while sanitizing rich HTML entries.
 */
export function sanitizeNewsBody(body: string[]): string[] {
  if (isRichHtmlBody(body)) {
    const clean = sanitizeRichHtml(body.join("\n"))
    if (!stripHtmlToText(clean) && !/<img\b/i.test(clean)) {
      return []
    }
    return [clean]
  }
  return body.map((line) => line.trim()).filter(Boolean)
}
