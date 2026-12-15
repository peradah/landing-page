import { describe, expect, it } from "vitest"

import { buildOrgGraph, getAncestorIdsFromMap } from "@/lib/cms/org-graph"
import { estimateReadTime, slugify } from "@/lib/cms/slug"
import { ALL_ORG_PEOPLE } from "@/lib/pengurus-tree-data"

describe("CMS core utilities", () => {
  it("slugifies Indonesian titles cleanly", () => {
    expect(
      slugify("DPK Peradah Mamuju Gelar Rapat Kerja Daerah, Teguhkan Arah BERAKSI!")
    ).toBe("dpk-peradah-mamuju-gelar-rapat-kerja-daerah-teguhkan-arah-beraksi")
  })

  it("estimates reading time in minutes", () => {
    const shortText = ["Satu dua tiga empat lima."]
    expect(estimateReadTime(shortText)).toBe("1 menit baca")

    const longText = [Array(400).fill("dharma").join(" ")]
    expect(estimateReadTime(longText)).toBe("2 menit baca")
  })

  it("reconstructs full Pengurus org graph from flat database rows", () => {
    const flat = ALL_ORG_PEOPLE.map((person) => ({
      ...person,
      children: undefined,
    }))
    const graph = buildOrgGraph(flat)

    expect(graph.allPeople).toHaveLength(ALL_ORG_PEOPLE.length)
    expect(graph.dewanPenasihat.length).toBeGreaterThanOrEqual(9)
    expect(graph.pengurusTree?.id).toBe("ketua")
    expect(graph.pengurusTree?.children?.length).toBeGreaterThan(0)

    const sampleMember = graph.allPeople.find((p) => p.tier === "anggota")
    expect(sampleMember).toBeDefined()
    if (sampleMember) {
      const ancestors = getAncestorIdsFromMap(sampleMember.id, graph.peopleById)
      expect(ancestors).toContain("ketua")
    }
  })
})
