import { type TreeItemData } from "@ui-sdk/react/tree"

import { getInitials } from "@/lib/format"
import type { OrgPerson } from "@/lib/pengurus-tree-data"

export interface OrgGraphData {
  allPeople: OrgPerson[]
  peopleById: Record<string, OrgPerson>
  dewanPenasihat: OrgPerson[]
  pengurusTree: OrgPerson | null
  treeData: TreeItemData[]
  defaultExpandedIds: string[]
}

function toTreeItemData(person: OrgPerson): TreeItemData {
  return {
    value: person.id,
    label: `${person.name} — ${person.role}`,
    children: person.children?.map(toTreeItemData),
  }
}

export function buildOrgGraph(flatInput: OrgPerson[]): OrgGraphData {
  const cloned = flatInput.map((person) => ({
    ...person,
    initials: person.initials || getInitials(person.name),
    children: [] as OrgPerson[],
  }))

  const byId: Record<string, OrgPerson> = {}
  for (const person of cloned) {
    byId[person.id] = person
  }

  const dewanPenasihat: OrgPerson[] = []
  const roots: OrgPerson[] = []

  for (const person of cloned) {
    if (person.tier === "penasihat" && !person.parentId) {
      dewanPenasihat.push(person)
      continue
    }
    if (person.parentId && byId[person.parentId]) {
      byId[person.parentId].children = [
        ...(byId[person.parentId].children ?? []),
        person,
      ]
    } else {
      roots.push(person)
    }
  }

  const pengurusTree =
    roots.find((p) => p.tier === "pimpinan") ?? roots[0] ?? null

  const treeData: TreeItemData[] = pengurusTree
    ? [toTreeItemData(pengurusTree)]
    : []

  const defaultExpandedIds = [
    ...(pengurusTree ? [pengurusTree.id] : []),
    ...(pengurusTree?.children?.map((child) => child.id) ?? []),
  ]

  return {
    allPeople: cloned,
    peopleById: byId,
    dewanPenasihat,
    pengurusTree,
    treeData,
    defaultExpandedIds,
  }
}

export function getAncestorIdsFromMap(
  id: string,
  byId: Record<string, OrgPerson>
): string[] {
  const ancestors: string[] = []
  let current = byId[id]
  const seen = new Set<string>([id])
  while (current?.parentId && !seen.has(current.parentId)) {
    ancestors.push(current.parentId)
    seen.add(current.parentId)
    current = byId[current.parentId]
  }
  return ancestors
}

export function countPersonDescendants(person: OrgPerson): number {
  if (!person.children || person.children.length === 0) return 0
  return person.children.reduce(
    (sum, child) => sum + 1 + countPersonDescendants(child),
    0
  )
}
