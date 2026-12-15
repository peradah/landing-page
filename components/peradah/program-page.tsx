"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@ui-sdk/react/button"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Input, InputClear, InputGroup } from "@ui-sdk/react/input"
import { ArrowUpRight, Calendar, Search, Target, Users, X } from "lucide-react"

import { SiteFooter } from "@/components/peradah/site-footer"
import { SiteNavbar } from "@/components/peradah/site-navbar"
import { Separator } from "@/components/ui/separator"
import {
  GBHK_META,
  PRIORITY_PILLARS,
  PROGRAM_DIVISIONS,
  TOTAL_PROGRAM_COUNT,
} from "@/lib/program-data"

export function ProgramPage() {
  const [query, setQuery] = React.useState("")
  const normalizedQuery = query.trim().toLowerCase()

  const filteredDivisions = React.useMemo(() => {
    if (!normalizedQuery) return PROGRAM_DIVISIONS
    return PROGRAM_DIVISIONS.map((division) => {
      const divisionMatches =
        `${division.name} ${division.shortName} ${division.policy} ${division.wakilKetuaName} ${division.koordinatorName}`
          .toLowerCase()
          .includes(normalizedQuery)

      if (divisionMatches) return division

      const matchedItems = division.items.filter((item) =>
        `${item.title} ${item.objective} ${item.target} ${item.timeline}`
          .toLowerCase()
          .includes(normalizedQuery)
      )

      if (matchedItems.length === 0) return null
      return { ...division, items: matchedItems }
    }).filter((entry): entry is NonNullable<typeof entry> => entry !== null)
  }, [normalizedQuery])

  const visibleProgramCount = React.useMemo(
    () => filteredDivisions.reduce((sum, d) => sum + d.items.length, 0),
    [filteredDivisions]
  )

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteNavbar />

      <main className="pt-32 md:pt-36">
        <section className="mx-auto flex max-w-[1140px] flex-col gap-12 px-5 md:px-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex min-w-0 flex-col gap-2">
              <h1 className="font-serif text-[clamp(38px,4.8vw,56px)] leading-[1.06] font-normal tracking-[-0.025em]">
                Program Kerja <em className="text-primary italic">2026–2029</em>
              </h1>
              <p className="max-w-[660px] text-[14.5px] leading-6 text-muted-foreground">
                {GBHK_META.vision}
              </p>
            </div>

            <Field className="flex w-full sm:max-w-[340px]">
              <FieldLabel className="sr-only">Cari program kerja</FieldLabel>
              <InputGroup className="flex h-11 w-full items-center gap-2.5 rounded-xl border border-border bg-secondary/50 px-3.5 focus-within:border-primary focus-within:bg-background focus-within:ring-2 focus-within:ring-primary/15">
                <Search
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground"
                />
                <Input
                  type="search"
                  enterKeyHint="search"
                  value={query}
                  onValueChange={setQuery}
                  placeholder="Cari program, bidang, atau target..."
                  className="w-full bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none md:text-[14px]"
                />
                <InputClear
                  aria-label="Hapus pencarian program kerja"
                  className="grid size-6 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </InputClear>
              </InputGroup>
            </Field>
          </div>

          {!normalizedQuery && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PRIORITY_PILLARS.map((pillar) => (
                <div
                  key={pillar.num}
                  className="flex flex-col gap-2 rounded-2xl border border-border bg-secondary/45 p-5"
                >
                  <span className="font-mono text-xs font-semibold text-primary">
                    PILAR {pillar.num}
                  </span>
                  <h2 className="text-[15px] leading-snug font-semibold tracking-tight text-foreground">
                    {pillar.title}
                  </h2>
                  <p className="text-[13px] leading-5 text-muted-foreground">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 text-xs font-medium text-muted-foreground">
            <span className="tabular-nums">
              Menampilkan {visibleProgramCount} dari {TOTAL_PROGRAM_COUNT} program
              kerja · {filteredDivisions.length} bidang
            </span>
            <Link
              href="/pengurus"
              className="inline-flex items-center gap-1 font-semibold text-foreground transition-colors hover:text-primary"
            >
              Lihat Struktur Pengurus
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>

          {filteredDivisions.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-secondary/40 px-6 py-14 text-center">
              <p className="text-sm font-medium text-foreground">
                Tidak ada program kerja yang cocok dengan &ldquo;{query.trim()}&rdquo;.
              </p>
              <Button
                onClick={() => setQuery("")}
                className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-border bg-background px-4 text-xs font-semibold text-foreground transition-[background-color,border-color,transform] duration-150 ease-(--ease-out) hover:border-primary/40 hover:bg-secondary active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                Tampilkan Semua Program
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-12">
              {filteredDivisions.map((division) => (
                <section
                  key={division.id}
                  id={division.id}
                  className="flex flex-col gap-5 scroll-mt-28"
                >
                  <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <span className="font-mono text-xs font-semibold tracking-[0.06em] text-primary">
                        BIDANG {division.num}
                      </span>
                      <h2 className="font-serif text-[clamp(26px,3vw,34px)] leading-tight font-medium tracking-[-0.02em] text-foreground [overflow-wrap:anywhere]">
                        {division.name}
                      </h2>
                      <p className="max-w-[740px] text-[14px] leading-6 text-muted-foreground [overflow-wrap:anywhere]">
                        {division.policy}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 rounded-xl border border-border bg-secondary/50 px-3.5 py-2 text-xs text-muted-foreground">
                      <Users
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-primary"
                      />
                      <span className="[overflow-wrap:anywhere]">
                        <strong className="font-semibold text-foreground">
                          {division.wakilKetuaName}
                        </strong>{" "}
                        ({division.wakilKetuaRole}) &amp;{" "}
                        <strong className="font-semibold text-foreground">
                          {division.koordinatorName}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-border bg-background">
                    <div className="hidden grid-cols-[44px_minmax(0,1.2fr)_minmax(0,1.3fr)_minmax(0,1.3fr)_150px] gap-4 border-b border-border bg-secondary/60 px-5 py-3 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase lg:grid">
                      <span>No</span>
                      <span>Nama Program / Kegiatan</span>
                      <span>Tujuan &amp; Sasaran</span>
                      <span>Target Capaian</span>
                      <span>Waktu</span>
                    </div>

                    <div className="divide-y divide-border">
                      {division.items.map((item) => (
                        <article
                          key={item.id}
                          className="grid grid-cols-1 gap-3 px-5 py-4 lg:grid-cols-[44px_minmax(0,1.2fr)_minmax(0,1.3fr)_minmax(0,1.3fr)_150px] lg:items-start lg:gap-4"
                        >
                          <div className="flex items-center justify-between gap-2 lg:block">
                            <span className="font-mono text-xs font-semibold tabular-nums text-primary">
                              {String(item.no).padStart(2, "0")}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground lg:hidden">
                              <Calendar
                                aria-hidden="true"
                                className="size-3 text-primary"
                              />
                              {item.timeline}
                            </span>
                          </div>

                          <h3 className="text-[15px] leading-snug font-semibold text-foreground [overflow-wrap:anywhere]">
                            {item.title}
                          </h3>

                          <p className="text-[13.5px] leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                            {item.objective}
                          </p>

                          <div className="flex items-start gap-1.5 text-[13.5px] leading-5 text-foreground/85 [overflow-wrap:anywhere]">
                            <Target
                              aria-hidden="true"
                              className="mt-1 size-3.5 shrink-0 text-primary lg:hidden"
                            />
                            <span>{item.target}</span>
                          </div>

                          <div className="hidden items-start gap-1.5 text-xs font-medium text-muted-foreground lg:flex">
                            <Calendar
                              aria-hidden="true"
                              className="mt-0.5 size-3.5 shrink-0 text-primary"
                            />
                            <span>{item.timeline}</span>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                </section>
              ))}
            </div>
          )}

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{GBHK_META.decree}</span>
            <span>Ditetapkan di {GBHK_META.establishedAt}</span>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
