import { describe, expect, it } from "vitest"

import {
  isRichHtmlBody,
  newsBodyToHtml,
  sanitizeNewsBody,
  sanitizeRichHtml,
  stripHtmlToText,
} from "@/lib/cms/rich-text"
import { estimateReadTime } from "@/lib/cms/slug"

describe("CMS rich text utilities", () => {
  it("converts legacy plain-text paragraph arrays into escaped HTML paragraphs", () => {
    const legacy = ["Paragraf pertama <aman>.", "Paragraf kedua & terakhir."]
    expect(isRichHtmlBody(legacy)).toBe(false)
    expect(newsBodyToHtml(legacy)).toBe(
      "<p>Paragraf pertama &lt;aman&gt;.</p><p>Paragraf kedua &amp; terakhir.</p>"
    )
  })

  it("preserves safe editorial markup while stripping XSS vectors", () => {
    const dirty =
      '<h2>Subjudul</h2><p>Teks <strong>tebal</strong> dan <a href="https://peradah.id">tautan</a><script>alert(1)</script></p><img src="/assets/pura-dawn.jpg" onerror="alert(1)" alt="Pura" /><a href="javascript:alert(1)">bad</a>'
    const clean = sanitizeRichHtml(dirty)

    expect(clean).toContain("<h2>Subjudul</h2>")
    expect(clean).toContain("<strong>tebal</strong>")
    expect(clean).toContain('href="https://peradah.id"')
    expect(clean).toContain('rel="noopener noreferrer"')
    expect(clean).toContain('src="/assets/pura-dawn.jpg"')
    expect(clean).not.toContain("<script")
    expect(clean).not.toContain("onerror")
    expect(clean).not.toContain("javascript:")
  })

  it("rejects empty rich HTML shells and estimates read time from stripped words", () => {
    expect(sanitizeNewsBody(["<p>   </p><p><br></p>"])).toEqual([])
    expect(stripHtmlToText("<p>Halo <strong>dunia</strong>&nbsp;Hindu</p>")).toBe(
      "Halo dunia Hindu"
    )
    expect(
      estimateReadTime([`<h2>Judul</h2><p>${"dharma ".repeat(360)}</p>`])
    ).toBe("2 menit baca")
  })
})
