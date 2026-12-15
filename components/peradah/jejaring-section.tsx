"use client"

import * as React from "react"

import { AksaraHeading } from "@/components/peradah/aksara-heading"
import { playSoftTap } from "@/lib/beraksi-sound"
import {
  LOCAL_UNIT_CATEGORY_LABELS,
  LOCAL_UNIT_CATEGORY_SHORT,
  type LocalUnit,
  type LocalUnitCategory,
} from "@/lib/jejaring-data"
import { cn } from "@/lib/utils"

interface JejaringSectionProps {
  units: LocalUnit[]
}

type FilterKey = "all" | LocalUnitCategory

const CATEGORY_ORDER: LocalUnitCategory[] = [
  "komisariat",
  "peradah-desa",
  "stt",
]

export function JejaringSection({ units }: JejaringSectionProps) {
  const [filter, setFilter] = React.useState<FilterKey>("all")
  const [activeId, setActiveId] = React.useState<string | null>(null)

  const availableCategories = React.useMemo(
    () =>
      CATEGORY_ORDER.filter((cat) =>
        units.some((unit) => unit.category === cat)
      ),
    [units]
  )

  const activeFilter: FilterKey =
    filter === "all" || availableCategories.includes(filter) ? filter : "all"

  const visibleUnits = React.useMemo(() => {
    if (activeFilter === "all") return units
    return units.filter((unit) => unit.category === activeFilter)
  }, [units, activeFilter])

  if (units.length === 0) return null

  return (
    <section id="jejaring" className="pt-20 md:pt-28">
      <div className="mx-auto flex max-w-[1140px] flex-col gap-8 px-5 md:px-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <AksaraHeading
              aksara="ᬧᬲᭂᬫᭂᬢᭀᬦᬦ᭄ · ᬚᭂᬚᬭᬶᬗ᭄"
              aksaraTitle="Pasemetonan · Jejaring"
            >
              Jejaring Peradah{" "}
              <em className="text-primary italic">&amp; STT</em>
            </AksaraHeading>
            <p className="max-w-[520px] text-[14px] leading-6 text-muted-foreground">
              Arahkan kursor atau ketuk logo untuk melihat nama lembaga dan ketuanya.
            </p>
          </div>

          {availableCategories.length > 1 && (
            <div
              role="group"
              aria-label="Filter kategori jejaring"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                aria-pressed={activeFilter === "all"}
                onClick={() => {
                  playSoftTap()
                  setActiveId(null)
                  setFilter("all")
                }}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-[background-color,color,transform] duration-150 ease-(--ease-out) active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  activeFilter === "all"
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary/80 text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                Semua ({units.length})
              </button>
              {availableCategories.map((cat) => {
                const count = units.filter((u) => u.category === cat).length
                const isSelected = activeFilter === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      playSoftTap()
                      setActiveId(null)
                      setFilter(cat)
                    }}
                    className={cn(
                      "cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-[background-color,color,transform] duration-150 ease-(--ease-out) active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary/80 text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    {LOCAL_UNIT_CATEGORY_LABELS[cat]} ({count})
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Open cardless logo wall — lightweight hover/tap info reveal */}
        <div
          onPointerLeave={() => setActiveId(null)}
          className="grid grid-cols-2 gap-x-4 gap-y-6 border-t border-border/80 pt-8 sm:grid-cols-4 lg:grid-cols-7"
        >
          {visibleUnits.map((unit) => {
            const leader = unit.officers[0]
            const isActive = activeId === unit.id
            const isDimmed = activeId !== null && !isActive

            return (
              <button
                key={unit.id}
                type="button"
                aria-expanded={isActive}
                aria-label={
                  leader
                    ? `${unit.name} — ${leader.role} ${leader.name}`
                    : unit.name
                }
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") {
                    setActiveId(unit.id)
                  }
                }}
                onFocus={() => setActiveId(unit.id)}
                onBlur={() =>
                  setActiveId((prev) => (prev === unit.id ? null : prev))
                }
                onClick={() => {
                  playSoftTap()
                  setActiveId((prev) => (prev === unit.id ? null : unit.id))
                }}
                className={cn(
                  "group relative flex cursor-pointer flex-col items-center gap-2.5 text-center outline-none transition-opacity duration-150 ease-(--ease-out) focus-visible:rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/45 focus-visible:ring-offset-4",
                  isDimmed && "opacity-45"
                )}
              >
                <span className="flex size-20 items-center justify-center sm:size-24">
                  <img
                    src={unit.logo}
                    alt={`Logo ${unit.name}`}
                    width={400}
                    height={400}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                      "size-full object-contain transition-transform duration-180 ease-(--ease-out) motion-reduce:transition-none",
                      isActive
                        ? "-translate-y-1 scale-[1.06]"
                        : "group-hover:-translate-y-1 group-hover:scale-[1.06]"
                    )}
                  />
                </span>

                {/* Revealed cleanly on hover, focus, or tap — zero layout shift */}
                <span
                  className={cn(
                    "flex min-h-[62px] flex-col items-center gap-0.5 transition-[opacity,transform] duration-150 ease-(--ease-out) motion-reduce:transition-none",
                    isActive
                      ? "translate-y-0 opacity-100"
                      : "pointer-events-none translate-y-1.5 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
                  )}
                >
                  <span className="font-mono text-[9.5px] font-semibold tracking-[0.08em] text-primary/85 uppercase">
                    {LOCAL_UNIT_CATEGORY_SHORT[unit.category]}
                  </span>
                  <span className="text-[13px] leading-tight font-semibold text-foreground [overflow-wrap:anywhere]">
                    {unit.name}
                  </span>
                  {leader && (
                    <span className="text-[11.5px] leading-snug text-muted-foreground [overflow-wrap:anywhere]">
                      {leader.role} ·{" "}
                      <strong className="font-medium text-foreground">
                        {leader.name}
                      </strong>
                    </span>
                  )}
                  {unit.desa && (
                    <span className="text-[10.5px] text-muted-foreground/80">
                      {unit.desa}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
