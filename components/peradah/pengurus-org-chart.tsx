"use client"

import * as React from "react"
import { Avatar, AvatarFallback } from "@ui-sdk/react/avatar"
import { Button } from "@ui-sdk/react/button"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@ui-sdk/react/drawer"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Input, InputClear, InputGroup } from "@ui-sdk/react/input"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control"
import { Separator } from "@ui-sdk/react/separator"
import {
  createTreeController,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
} from "@ui-sdk/react/tree"
import {
  ArrowUpRight,
  Calendar,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  GitFork,
  ListTree,
  Mail,
  MapPin,
  Maximize2,
  Minus,
  Plus,
  Search,
  X,
} from "lucide-react"

import { SiteNavbar } from "@/components/peradah/site-navbar"
import {
  ALL_ORG_PEOPLE,
  countDescendants,
  DEFAULT_EXPANDED_IDS,
  DEWAN_PEMBINA,
  getAncestorIds,
  ORG_PEOPLE_BY_ID,
  PENGURUS_TREE,
  PENGURUS_TREE_DATA,
  type OrgPerson,
} from "@/lib/pengurus-tree-data"
import { cn } from "@/lib/utils"

type LayoutMode = "chart" | "list"

const MIN_ZOOM = 0.55
const MAX_ZOOM = 1.5
const ZOOM_STEP = 0.15

const TIER_CARD_STYLES: Record<OrgPerson["tier"], string> = {
  pembina:
    "border-border bg-background/95 text-foreground hover:border-foreground/25",
  pimpinan:
    "border-foreground bg-foreground text-background shadow-[0_14px_30px_-14px_rgba(18,5,5,0.45)] hover:border-primary data-selected:ring-3 data-selected:ring-primary/35",
  harian:
    "border-border border-t-[3px] border-t-primary bg-background text-foreground shadow-[0_10px_24px_-14px_rgba(48,12,14,0.2)] hover:border-primary/50 data-selected:border-primary data-selected:ring-3 data-selected:ring-primary/15",
  bidang:
    "border-border bg-secondary text-foreground shadow-[0_6px_18px_-12px_rgba(48,12,14,0.16)] hover:border-primary/45 hover:bg-background data-selected:border-primary data-selected:bg-background data-selected:ring-3 data-selected:ring-primary/15",
  staf:
    "border-border/90 bg-background text-foreground shadow-[0_4px_12px_-8px_rgba(48,12,14,0.12)] hover:border-primary/40 data-selected:border-primary data-selected:ring-3 data-selected:ring-primary/15",
}

const CHART_WIDTH_BY_TIER: Record<OrgPerson["tier"], string> = {
  pembina: "w-[228px]",
  pimpinan: "w-[264px]",
  harian: "w-[214px]",
  bidang: "w-[184px]",
  staf: "w-[180px]",
}

function clampZoom(value: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 100) / 100))
}

interface OrgBranchProps {
  person: OrgPerson
  layout: LayoutMode
  matchedIds: Set<string> | null
  focusedId: string | null
}

function OrgBranch({ person, layout, matchedIds, focusedId }: OrgBranchProps) {
  const hasChildren = Boolean(person.children && person.children.length > 0)
  const descendantCount = countDescendants(person)
  const isMatched = matchedIds ? matchedIds.has(person.id) : true
  const isFocused = focusedId === person.id
  const isPimpinan = person.tier === "pimpinan"
  const isStaf = person.tier === "staf"

  return (
    <TreeItem
      key={person.id}
      value={person.id}
      label={`${person.name} — ${person.role}`}
    >
      <TreeItemLabel
        data-person-id={person.id}
        className={cn(
          "group relative flex cursor-pointer rounded-2xl border text-left transition-[background-color,border-color,box-shadow,opacity] duration-200 select-none",
          TIER_CARD_STYLES[person.tier],
          layout === "chart"
            ? cn(
                "flex-col gap-2.5 p-3.5",
                isStaf && "gap-2 px-3 py-2.5",
                CHART_WIDTH_BY_TIER[person.tier]
              )
            : "w-full flex-row items-center gap-3.5 px-4 py-3",
          matchedIds && !isMatched && "opacity-35",
          (isFocused || (matchedIds && isMatched)) &&
            "ring-3 ring-primary/40 border-primary"
        )}
      >
        <div
          className={cn(
            "flex items-center gap-2.5",
            layout === "list" && "min-w-0 flex-1 gap-3"
          )}
        >
          <Avatar
            aria-hidden="true"
            className={cn(
              "grid shrink-0 place-items-center overflow-hidden rounded-full border font-serif font-semibold",
              isPimpinan
                ? "size-11 border-white/20 bg-primary text-base text-primary-foreground"
                : person.tier === "harian"
                  ? "size-9 border-primary/20 bg-accent text-sm text-accent-foreground"
                  : isStaf
                    ? "size-8 border-border bg-secondary text-xs text-foreground"
                    : "size-9 border-border bg-background text-sm text-primary"
            )}
          >
            <AvatarFallback>{person.initials}</AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div
              className={cn(
                "truncate font-sans leading-tight font-semibold tracking-tight",
                isPimpinan
                  ? "text-[15px] text-background"
                  : isStaf
                    ? "text-[12.5px] text-foreground"
                    : "text-[13.5px] text-foreground"
              )}
            >
              {person.name}
            </div>
            <div
              className={cn(
                "mt-0.5 line-clamp-2 leading-snug font-medium",
                isPimpinan
                  ? "text-xs text-background/80"
                  : isStaf
                    ? "text-[11px] text-muted-foreground"
                    : "text-[11.5px] text-primary"
              )}
            >
              {person.role}
            </div>
          </div>
        </div>

        <div
          className={cn(
            "flex items-center justify-between gap-2",
            layout === "list" && "shrink-0"
          )}
        >
          <span
            className={cn(
              "truncate text-[11px] font-medium",
              isPimpinan ? "text-background/70" : "text-muted-foreground"
            )}
          >
            {layout === "list" ? person.division : person.tierLabel}
          </span>

          {hasChildren ? (
            <TreeItemIndicator
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold transition-colors",
                isPimpinan
                  ? "border-white/20 bg-white/10 text-background hover:bg-white/20"
                  : "border-border bg-background text-foreground hover:border-primary/40 hover:text-primary"
              )}
            >
              <ChevronRight
                data-org-chevron=""
                aria-hidden="true"
                className="size-3"
              />
              <span>{descendantCount}</span>
            </TreeItemIndicator>
          ) : (
            <span
              aria-hidden="true"
              className="inline-flex size-5 items-center justify-center rounded-full text-muted-foreground/60 transition-colors group-hover:text-primary"
            >
              <ArrowUpRight className="size-3.5" />
            </span>
          )}
        </div>
      </TreeItemLabel>

      {hasChildren && (
        <TreeGroup>
          {person.children!.map((child) => (
            <OrgBranch
              key={child.id}
              person={child}
              layout={layout}
              matchedIds={matchedIds}
              focusedId={focusedId}
            />
          ))}
        </TreeGroup>
      )}
    </TreeItem>
  )
}

export function PengurusOrgChart() {
  const [treeController] = React.useState(() => createTreeController())
  const [layout, setLayout] = React.useState<LayoutMode>("chart")
  const [expanded, setExpanded] = React.useState<string[]>(DEFAULT_EXPANDED_IDS)
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [drawerMemberId, setDrawerMemberId] = React.useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [searchMenuOpen, setSearchMenuOpen] = React.useState(false)
  const [focusedId, setFocusedId] = React.useState<string | null>(null)
  const [zoom, setZoom] = React.useState(1)
  const [canvasSize, setCanvasSize] = React.useState({ width: 0, height: 0 })
  const [isPanning, setIsPanning] = React.useState(false)

  const viewportRef = React.useRef<HTMLDivElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const searchBoxRef = React.useRef<HTMLDivElement>(null)
  const panStateRef = React.useRef<{
    active: boolean
    startX: number
    startY: number
    scrollLeft: number
    scrollTop: number
  }>({ active: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 })
  const hasCenteredRef = React.useRef(false)
  const focusTimeoutRef = React.useRef<number | null>(null)

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const searchMatches = React.useMemo(() => {
    if (!normalizedQuery) return []
    return ALL_ORG_PEOPLE.filter((person) => {
      const haystack =
        `${person.name} ${person.role} ${person.division} ${person.district} ${person.tierLabel}`.toLowerCase()
      return haystack.includes(normalizedQuery)
    })
  }, [normalizedQuery])

  const matchedIds = React.useMemo(() => {
    if (!normalizedQuery) return null
    return new Set(searchMatches.map((person) => person.id))
  }, [normalizedQuery, searchMatches])

  React.useEffect(() => {
    const content = contentRef.current
    if (!content) return

    const updateSize = () => {
      const width = content.scrollWidth
      const height = content.scrollHeight
      setCanvasSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height }
      )
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(content)
    return () => observer.disconnect()
  }, [layout, expanded])

  React.useEffect(() => {
    if (hasCenteredRef.current || canvasSize.width === 0) return
    const vp = viewportRef.current
    if (!vp) return

    const overflowX = vp.scrollWidth - vp.clientWidth
    if (overflowX > 0) {
      vp.scrollLeft = overflowX / 2
    }
    hasCenteredRef.current = true
  }, [canvasSize.width])

  React.useEffect(() => {
    const vp = viewportRef.current
    if (!vp) return

    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      const delta = event.deltaY < 0 ? 0.08 : -0.08
      setZoom((prev) => clampZoom(prev + delta))
    }

    vp.addEventListener("wheel", onWheel, { passive: false })
    return () => vp.removeEventListener("wheel", onWheel)
  }, [])

  React.useEffect(() => {
    const onPointerDownOutside = (event: PointerEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target as Node)
      ) {
        setSearchMenuOpen(false)
      }
    }
    document.addEventListener("pointerdown", onPointerDownOutside)
    return () =>
      document.removeEventListener("pointerdown", onPointerDownOutside)
  }, [])

  React.useEffect(() => {
    return () => {
      if (focusTimeoutRef.current !== null) {
        window.clearTimeout(focusTimeoutRef.current)
      }
    }
  }, [])

  const scrollNodeIntoCenter = React.useCallback(
    (personId: string, accountForDrawer: boolean) => {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const vp = viewportRef.current
          if (!vp) return
          const nodeEl = vp.querySelector<HTMLElement>(
            `[data-person-id="${CSS.escape(personId)}"]`
          )
          if (!nodeEl) return

          const vpRect = vp.getBoundingClientRect()
          const nodeRect = nodeEl.getBoundingClientRect()
          const drawerAllowance =
            accountForDrawer && window.innerWidth >= 1024 ? 440 : 0
          const usableWidth = Math.max(240, vp.clientWidth - drawerAllowance)

          const targetLeft =
            vp.scrollLeft +
            (nodeRect.left - vpRect.left) -
            usableWidth / 2 +
            nodeRect.width / 2
          const targetTop =
            vp.scrollTop +
            (nodeRect.top - vpRect.top) -
            vp.clientHeight / 2 +
            nodeRect.height / 2

          const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches
          vp.scrollTo({
            left: Math.max(0, targetLeft),
            top: Math.max(0, targetTop),
            behavior: reduced ? "auto" : "smooth",
          })
        })
      })
    },
    []
  )

  const pulseFocusNode = React.useCallback((personId: string) => {
    setFocusedId(personId)
    if (focusTimeoutRef.current !== null) {
      window.clearTimeout(focusTimeoutRef.current)
    }
    focusTimeoutRef.current = window.setTimeout(() => {
      setFocusedId(null)
    }, 2200)
  }, [])

  const openPersonDrawer = React.useCallback(
    (personId: string, shouldFocusCanvas = false) => {
      const person = ORG_PEOPLE_BY_ID[personId]
      if (!person) return

      setDrawerMemberId(person.id)
      setDrawerOpen(true)

      if (person.tier !== "pembina") {
        setSelectedId(person.id)
        const ancestors = getAncestorIds(person.id)
        if (ancestors.length > 0) {
          setExpanded((prev) => Array.from(new Set([...prev, ...ancestors])))
        }
      } else {
        setSelectedId(null)
      }

      if (shouldFocusCanvas) {
        pulseFocusNode(person.id)
        scrollNodeIntoCenter(person.id, true)
      }
    },
    [pulseFocusNode, scrollNodeIntoCenter]
  )

  const jumpToPerson = React.useCallback(
    (personId: string) => {
      setSearchMenuOpen(false)
      openPersonDrawer(personId, true)
    },
    [openPersonDrawer]
  )

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    const query = value.trim().toLowerCase()
    setSearchMenuOpen(query.length > 0)
    if (!query) return

    const neededExpanded = new Set(expanded)
    for (const person of ALL_ORG_PEOPLE) {
      if (person.tier === "pembina") continue
      const haystack =
        `${person.name} ${person.role} ${person.division} ${person.district} ${person.tierLabel}`.toLowerCase()
      if (haystack.includes(query)) {
        for (const ancestorId of getAncestorIds(person.id)) {
          neededExpanded.add(ancestorId)
        }
      }
    }
    setExpanded(Array.from(neededExpanded))
  }

  const handleFitToScreen = () => {
    const vp = viewportRef.current
    const content = contentRef.current
    if (!vp || !content) return

    const availableW = Math.max(320, vp.clientWidth - 64)
    const availableH = Math.max(320, vp.clientHeight - 180)
    const naturalW = content.scrollWidth || 1
    const naturalH = content.scrollHeight || 1
    const nextZoom = clampZoom(Math.min(availableW / naturalW, availableH / naturalH, 1))
    setZoom(nextZoom)

    window.requestAnimationFrame(() => {
      const overflowX = vp.scrollWidth - vp.clientWidth
      vp.scrollTo({
        left: Math.max(0, overflowX / 2),
        top: 0,
        behavior: "smooth",
      })
    })
  }

  const handleCanvasPointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (event.button !== 0) return
    const target = event.target as HTMLElement
    if (
      target.closest(
        'button, a, input, [data-slot="tree-label"], [data-slot="tree-indicator"]'
      )
    ) {
      return
    }
    const vp = viewportRef.current
    if (!vp) return

    panStateRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: vp.scrollLeft,
      scrollTop: vp.scrollTop,
    }
    setIsPanning(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handleCanvasPointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (!panStateRef.current.active) return
    const vp = viewportRef.current
    if (!vp) return

    const dx = event.clientX - panStateRef.current.startX
    const dy = event.clientY - panStateRef.current.startY
    vp.scrollLeft = panStateRef.current.scrollLeft - dx
    vp.scrollTop = panStateRef.current.scrollTop - dy
  }

  const endPan = () => {
    if (!panStateRef.current.active) return
    panStateRef.current.active = false
    setIsPanning(false)
  }

  const activePerson = drawerMemberId ? ORG_PEOPLE_BY_ID[drawerMemberId] : null
  const parentPerson = activePerson?.parentId
    ? ORG_PEOPLE_BY_ID[activePerson.parentId]
    : null
  const directReports = activePerson?.children ?? []

  return (
    <div className="org-canvas-grid relative h-dvh w-screen overflow-hidden text-foreground">
      <SiteNavbar />

      <div className="pointer-events-none fixed inset-x-0 top-[82px] z-30 flex justify-center px-4">
        <div className="pointer-events-auto flex w-full max-w-[920px] flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/85 bg-background/94 px-3 py-2 shadow-[0_12px_32px_-12px_rgba(18,5,5,0.12)] backdrop-blur-md">
          <div ref={searchBoxRef} className="relative min-w-[200px] flex-1">
            <Field className="flex items-center">
              <FieldLabel className="sr-only">Cari pengurus</FieldLabel>
              <InputGroup className="flex h-9 w-full max-w-[360px] items-center gap-2 rounded-full border border-border bg-secondary px-3 focus-within:border-primary focus-within:bg-background focus-within:ring-2 focus-within:ring-primary/15">
                <Search
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-muted-foreground"
                />
                <Input
                  type="search"
                  value={searchQuery}
                  onValueChange={handleSearchChange}
                  onFocus={() => {
                    if (normalizedQuery) setSearchMenuOpen(true)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && searchMatches.length > 0) {
                      event.preventDefault()
                      jumpToPerson(searchMatches[0].id)
                    } else if (event.key === "Escape") {
                      setSearchMenuOpen(false)
                    }
                  }}
                  placeholder="Cari nama, jabatan, atau bidang..."
                  className="w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <InputClear
                  aria-label="Hapus pencarian pengurus"
                  className="grid size-5 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X aria-hidden="true" className="size-3" />
                </InputClear>
              </InputGroup>
            </Field>

            {searchMenuOpen && normalizedQuery && (
              <div className="absolute top-11 left-0 z-50 w-full max-w-[360px] overflow-hidden rounded-2xl border border-border bg-background p-1.5 shadow-[0_18px_40px_-14px_rgba(18,5,5,0.22)]">
                {searchMatches.length > 0 ? (
                  <div className="flex max-h-64 flex-col gap-0.5 overflow-y-auto">
                    {searchMatches.slice(0, 8).map((person) => (
                      <Button
                        key={person.id}
                        aria-label={`Loncat ke ${person.name}, ${person.role}`}
                        onClick={() => jumpToPerson(person.id)}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <Avatar
                          aria-hidden="true"
                          className="grid size-7 shrink-0 place-items-center rounded-full border border-border bg-secondary font-serif text-xs font-semibold text-primary"
                        >
                          <AvatarFallback>{person.initials}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold text-foreground">
                            {person.name}
                          </div>
                          <div className="truncate text-[11px] text-muted-foreground">
                            {person.role} · {person.division}
                          </div>
                        </div>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-muted-foreground"
                        />
                      </Button>
                    ))}
                  </div>
                ) : (
                  <div className="px-3 py-2.5 text-xs text-muted-foreground">
                    Tidak ada pengurus yang cocok.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <SegmentedControl
              aria-label="Tampilan struktur pengurus"
              value={layout}
              onValueChange={(next) => {
                if (next === "chart" || next === "list") {
                  setLayout(next)
                }
              }}
              className="org-segmented h-9 rounded-full border border-border bg-secondary p-1"
            >
              <SegmentedControlIndicator />
              <SegmentedControlItem
                value="chart"
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-muted-foreground transition-colors data-checked:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <GitFork aria-hidden="true" className="size-3.5" />
                Bagan
              </SegmentedControlItem>
              <SegmentedControlItem
                value="list"
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-muted-foreground transition-colors data-checked:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <ListTree aria-hidden="true" className="size-3.5" />
                Daftar
              </SegmentedControlItem>
            </SegmentedControl>

            <Button
              onClick={() => treeController.expandAll()}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ChevronsUpDown aria-hidden="true" className="size-3.5" />
              Buka Semua
            </Button>

            <Button
              onClick={() => setExpanded(DEFAULT_EXPANDED_IDS)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ChevronsDownUp aria-hidden="true" className="size-3.5" />
              Ringkas
            </Button>
          </div>
        </div>
      </div>

      <main
        ref={viewportRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={endPan}
        onPointerCancel={endPan}
        className={cn(
          "h-full w-full overflow-auto pt-44 pb-24 px-10",
          isPanning ? "cursor-grabbing select-none" : "cursor-grab"
        )}
      >
        <div
          className="mx-auto flex justify-center"
          style={
            canvasSize.width > 0
              ? {
                  width: Math.ceil(canvasSize.width * zoom),
                  height: Math.ceil(canvasSize.height * zoom),
                  minWidth: "100%",
                }
              : undefined
          }
        >
          <div
            ref={contentRef}
            className="flex w-max flex-col items-center"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: "top center",
            }}
          >
            <div className="flex w-full max-w-[740px] flex-col items-center">
              <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
                {DEWAN_PEMBINA.map((advisor) => {
                  const isMatched = matchedIds ? matchedIds.has(advisor.id) : true
                  const isSelected = drawerMemberId === advisor.id && drawerOpen
                  const isFocused = focusedId === advisor.id
                  return (
                    <Button
                      key={advisor.id}
                      data-person-id={advisor.id}
                      aria-label={`Buka profil ${advisor.name}, ${advisor.role}`}
                      onClick={() => openPersonDrawer(advisor.id)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-border bg-background/95 px-3.5 py-2.5 text-left transition-[background-color,border-color,box-shadow,opacity] duration-200 hover:border-primary/50 hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                        (isSelected || isFocused) &&
                          "border-solid border-primary ring-3 ring-primary/15",
                        matchedIds && !isMatched && "opacity-35",
                        matchedIds && isMatched && "ring-2 ring-primary/40"
                      )}
                    >
                      <Avatar
                        aria-hidden="true"
                        className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-secondary font-serif text-xs font-semibold text-foreground"
                      >
                        <AvatarFallback>{advisor.initials}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12.5px] font-semibold text-foreground">
                          {advisor.name}
                        </div>
                        <div className="truncate text-[11px] font-medium text-muted-foreground">
                          {advisor.role}
                        </div>
                      </div>
                    </Button>
                  )
                })}
              </div>
              <div
                aria-hidden="true"
                className="h-7 w-0 border-l-[1.5px] border-dashed border-(--org-line)"
              />
            </div>

            <Tree
              aria-label="Struktur Pengurus DPK Peradah Mamuju"
              items={PENGURUS_TREE_DATA}
              controller={treeController}
              value={selectedId}
              onValueChange={(nextValue, details) => {
                setSelectedId(nextValue)
                if (nextValue && details.source === "agent") {
                  openPersonDrawer(nextValue, true)
                }
              }}
              expanded={expanded}
              onExpandedChange={setExpanded}
              expandOnPress={false}
              onAction={(value) => openPersonDrawer(value, true)}
              data-layout={layout}
              className="org-tree"
            >
              <OrgBranch
                person={PENGURUS_TREE}
                layout={layout}
                matchedIds={matchedIds}
                focusedId={focusedId}
              />
            </Tree>
          </div>
        </div>
      </main>

      <div
        role="group"
        aria-label="Kontrol zoom bagan"
        className="fixed right-5 bottom-5 z-30 flex items-center gap-1 rounded-full border border-border bg-background/95 p-1 shadow-[0_12px_30px_-10px_rgba(18,5,5,0.18)] backdrop-blur-md"
      >
        <Button
          aria-label="Perkecil bagan"
          disabled={zoom <= MIN_ZOOM}
          onClick={() => setZoom((prev) => clampZoom(prev - ZOOM_STEP))}
          className="grid size-8 cursor-pointer place-items-center rounded-full text-foreground transition-colors hover:bg-secondary disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Minus aria-hidden="true" className="size-3.5" />
        </Button>

        <Button
          aria-label="Reset zoom ke 100%"
          onClick={() => setZoom(1)}
          className="inline-flex h-8 min-w-[52px] cursor-pointer items-center justify-center rounded-full px-2 text-xs font-semibold tabular-nums text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {Math.round(zoom * 100)}%
        </Button>

        <Button
          aria-label="Perbesar bagan"
          disabled={zoom >= MAX_ZOOM}
          onClick={() => setZoom((prev) => clampZoom(prev + ZOOM_STEP))}
          className="grid size-8 cursor-pointer place-items-center rounded-full text-foreground transition-colors hover:bg-secondary disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Plus aria-hidden="true" className="size-3.5" />
        </Button>

        <Separator
          orientation="vertical"
          aria-hidden="true"
          className="mx-0.5 h-5 w-px bg-border"
        />

        <Button
          aria-label="Sesuaikan ke layar"
          onClick={handleFitToScreen}
          className="grid size-8 cursor-pointer place-items-center rounded-full text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Maximize2 aria-hidden="true" className="size-3.5" />
        </Button>
      </div>

      <Drawer side="right" open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerBackdrop className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px]" />
        <DrawerContent
          keepMounted
          initialFocus="content"
          className="flex h-dvh w-full max-w-[440px] flex-col border-l border-border bg-background text-foreground shadow-2xl outline-none"
        >
          {activePerson ? (
            <>
              <div
                className={cn(
                  "relative flex shrink-0 items-end justify-between px-6 pt-6 pb-5",
                  activePerson.tint
                )}
              >
                <div className="flex items-end gap-4">
                  <Avatar
                    aria-hidden="true"
                    className="grid size-16 shrink-0 place-items-center rounded-2xl border border-foreground/10 bg-background/95 font-serif text-2xl font-semibold text-foreground shadow-sm"
                  >
                    <AvatarFallback>{activePerson.initials}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col gap-1 pb-0.5">
                    <span
                      className={cn(
                        "text-xs font-semibold tracking-[0.06em] uppercase",
                        activePerson.tint === "tint-blush"
                          ? "text-primary"
                          : "text-white/90"
                      )}
                    >
                      {activePerson.tierLabel}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        activePerson.tint === "tint-blush"
                          ? "text-foreground/75"
                          : "text-white/80"
                      )}
                    >
                      Masa Bakti {activePerson.period}
                    </span>
                  </div>
                </div>

                <DrawerClose
                  aria-label="Tutup panel profil"
                  className="grid size-9 cursor-pointer place-items-center rounded-full bg-background/92 text-foreground shadow-xs transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <X aria-hidden="true" className="size-4" />
                </DrawerClose>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                <div className="flex flex-col gap-1">
                  <DrawerTitle className="font-serif text-[28px] leading-tight font-medium text-foreground">
                    {activePerson.name}
                  </DrawerTitle>
                  <DrawerDescription className="text-sm font-semibold text-primary">
                    {activePerson.role} · {activePerson.division}
                  </DrawerDescription>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2 rounded-2xl border border-border bg-secondary/70 p-3.5 text-xs text-muted-foreground sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <MapPin
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-primary"
                    />
                    <span>Kec. {activePerson.district}, Mamuju</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-primary"
                    />
                    <span>{activePerson.schedule}</span>
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-2">
                    <Mail
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-primary"
                    />
                    <span className="truncate">{activePerson.email}</span>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <h3 className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    Profil &amp; Mandat
                  </h3>
                  <p className="text-[13.5px] leading-6 text-foreground/90">
                    {activePerson.bio}
                  </p>
                  <p className="rounded-xl bg-accent/60 px-3.5 py-2.5 text-[13px] leading-5 font-medium text-accent-foreground">
                    Fokus utama: {activePerson.focus}
                  </p>
                </div>

                <Separator aria-hidden="true" className="my-5 h-px bg-border" />

                <div className="flex flex-col gap-2.5">
                  <h3 className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    Tugas &amp; Tanggung Jawab
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {activePerson.responsibilities.map((task) => (
                      <li
                        key={task}
                        className="flex items-start gap-2.5 text-[13px] leading-5 text-muted-foreground"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                        />
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {(parentPerson || directReports.length > 0) && (
                  <>
                    <Separator aria-hidden="true" className="my-5 h-px bg-border" />
                    <div className="flex flex-col gap-4">
                      {parentPerson && (
                        <div className="flex flex-col gap-2">
                          <h3 className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                            Melapor Kepada
                          </h3>
                          <Button
                            aria-label={`Lihat profil atasan ${parentPerson.name}`}
                            onClick={() => openPersonDrawer(parentPerson.id, true)}
                            className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-secondary/70 px-3 py-2.5 text-left transition-colors hover:border-primary/45 hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          >
                            <Avatar
                              aria-hidden="true"
                              className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-background font-serif text-xs font-semibold text-primary"
                            >
                              <AvatarFallback>{parentPerson.initials}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[13px] font-semibold text-foreground">
                                {parentPerson.name}
                              </div>
                              <div className="truncate text-[11.5px] text-muted-foreground">
                                {parentPerson.role}
                              </div>
                            </div>
                            <ChevronRight
                              aria-hidden="true"
                              className="size-4 text-muted-foreground"
                            />
                          </Button>
                        </div>
                      )}

                      {directReports.length > 0 && (
                        <div className="flex flex-col gap-2">
                          <h3 className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                            Membawahi Langsung ({directReports.length})
                          </h3>
                          <div className="flex flex-col gap-2">
                            {directReports.map((child) => (
                              <Button
                                key={child.id}
                                aria-label={`Lihat profil anggota ${child.name}`}
                                onClick={() => openPersonDrawer(child.id, true)}
                                className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5 text-left transition-colors hover:border-primary/45 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                              >
                                <Avatar
                                  aria-hidden="true"
                                  className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-secondary font-serif text-xs font-semibold text-foreground"
                                >
                                  <AvatarFallback>{child.initials}</AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-[13px] font-semibold text-foreground">
                                    {child.name}
                                  </div>
                                  <div className="truncate text-[11.5px] text-muted-foreground">
                                    {child.role}
                                  </div>
                                </div>
                                <ChevronRight
                                  aria-hidden="true"
                                  className="size-4 text-muted-foreground"
                                />
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border bg-secondary/40 px-6 py-4">
                {activePerson.tier !== "pembina" ? (
                  <Button
                    onClick={() => {
                      const targetId = activePerson.id
                      setDrawerOpen(false)
                      treeController.setValue(targetId)
                      treeController.reveal(targetId)
                      scrollNodeIntoCenter(targetId, false)
                    }}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Fokus di Bagan
                  </Button>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Unsur Dewan Pembina
                  </span>
                )}
                <DrawerClose className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  Selesai
                </DrawerClose>
              </div>
            </>
          ) : (
            <div className="p-6">
              <DrawerTitle className="font-serif text-xl font-medium">
                Profil Pengurus
              </DrawerTitle>
              <DrawerDescription className="mt-1 text-sm text-muted-foreground">
                Pilih salah satu pengurus pada bagan untuk melihat profil lengkap.
              </DrawerDescription>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  )
}
