import { describe, expect, test } from "vitest"

import { formatCount, getInitials } from "@/lib/format"
import {
  WORST_CASE_GALLERY,
  WORST_CASE_NEWS,
  WORST_CASE_PEOPLE,
} from "@/lib/worst-case-fixtures"

describe("break-ui formatting & worst-case fixtures", () => {
  test("getInitials handles suffixes, diacritics, emoji, CJK, and short names safely", () => {
    expect(getInitials("Christopher Alexander Montgomery III")).toBe("CM")
    expect(getInitials("Aleksandra Wiśniewska-Kowalczyk")).toBe("AW")
    expect(getInitials("Đặng Thị Ngọc Hân")).toBe("ĐH")
    expect(getInitials("Jo")).toBe("J")
    expect(getInitials("  Sam   Lee ")).toBe("SL")
    expect(getInitials("👩🏽‍💻 Priya")).toBe("P")
    expect(getInitials("王秀英")).toBe("王")
    expect(getInitials("")).toBe("?")
  })

  test("formatCount formats large counts and guards non-finite numbers", () => {
    expect(formatCount(1284)).toBe("1.284")
    expect(formatCount(0)).toBe("0")
    expect(formatCount(Number.NaN)).toBe("0")
  })

  test("worst-case fixtures stay structurally valid", () => {
    expect(WORST_CASE_PEOPLE.length).toBeGreaterThanOrEqual(3)
    expect(WORST_CASE_NEWS[0].slug).toBeTruthy()
    expect(WORST_CASE_GALLERY[0].image).toBeTruthy()
  })
})
