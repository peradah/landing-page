"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@ui-sdk/react/button"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Input, InputClear, InputGroup } from "@ui-sdk/react/input"
import { ArrowRight, Calendar, MapPin, Search, X } from "lucide-react"

import { NewsCardStats } from "@/components/peradah/news-card-stats"
import { SiteFooter } from "@/components/peradah/site-footer"
import { SiteNavbar } from "@/components/peradah/site-navbar"
import {
  AGENDAS,
  NEWS,
  type AgendaItem,
  type NewsItem,
} from "@/lib/peradah-data"

interface BeritaListPageProps {
  news?: NewsItem[]
  agendas?: AgendaItem[]
  agendaPeriodLabel?: string
}

export function BeritaListPage({
  news = NEWS,
  agendas = AGENDAS,
  agendaPeriodLabel = "Desember 2026 – Februari 2027",
}: BeritaListPageProps = {}) {
  const [query, setQuery] = React.useState("")

  const normalizedQuery = query.trim().toLowerCase()

  const filteredNews = React.useMemo(() => {
    return news.filter((item) => {
      if (!normalizedQuery) return true
      const haystack =
        `${item.title} ${item.excerpt} ${item.category} ${item.author} ${item.location} ${item.body.join(" ")}`.toLowerCase()
      return haystack.includes(normalizedQuery)
    })
  }, [news, normalizedQuery])

  const showFeatured = !normalizedQuery && filteredNews.length > 0
  const featured = showFeatured ? filteredNews[0] : null
  const gridItems = showFeatured ? filteredNews.slice(1) : filteredNews

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteNavbar />

      <main className="pt-32 md:pt-36">
        <section className="mx-auto flex max-w-[1140px] flex-col gap-12 px-5 md:px-7">
          <h1 className="font-serif text-[clamp(38px,4.8vw,56px)] leading-[1.06] font-normal tracking-[-0.025em]">
            Berita &amp; <em className="text-primary italic">Agenda</em>
          </h1>

          {agendas.length > 0 && (
          <div
            aria-label="Agenda mendatang"
            className="rounded-[24px] border border-border bg-secondary/65 p-5 md:p-7"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2">
                <Calendar
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary"
                />
                <h2 className="font-serif text-[26px] leading-none font-medium text-foreground">
                  Agenda Mendatang
                </h2>
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                {agendaPeriodLabel}
              </span>
            </div>

            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[21px] right-8 left-8 hidden h-[2px] bg-gradient-to-r from-primary/25 via-primary/65 to-primary/25 lg:block"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-5 bottom-5 left-[21px] w-[2px] bg-gradient-to-b from-primary/65 via-primary/35 to-primary/15 lg:hidden"
              />

              <ol className="relative grid grid-cols-1 gap-4 lg:grid-cols-4 lg:gap-4">
                {agendas.map((agenda) => (
                  <li
                    key={agenda.id}
                    className="relative flex min-w-0 flex-row items-start gap-4 lg:flex-col lg:gap-3.5"
                  >
                    <div className="relative z-10 flex shrink-0 items-center gap-2.5 lg:w-full">
                      <div className="flex h-11 min-w-[44px] shrink-0 flex-col items-center justify-center rounded-xl border border-[#e7c7ca] bg-background px-2 text-center shadow-[0_4px_12px_-6px_rgba(172,25,30,0.22)] tabular-nums">
                        <span className="text-[15px] leading-none font-bold text-foreground">
                          {agenda.day}
                        </span>
                        <span className="mt-0.5 text-[9.5px] leading-none font-semibold tracking-[0.08em] text-primary uppercase">
                          {agenda.month}
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className="hidden size-2.5 shrink-0 rounded-full border-2 border-background bg-primary shadow-xs lg:inline-block"
                      />
                      <span className="hidden shrink-0 whitespace-nowrap rounded-full bg-accent px-2.5 py-0.5 text-[10.5px] font-semibold text-accent-foreground lg:inline-flex">
                        {agenda.status}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 rounded-2xl border border-border bg-background p-4 transition-colors hover:border-primary/35 lg:w-full">
                      <div className="flex min-w-0 flex-col gap-1.5">
                        <span className="inline-flex w-fit shrink-0 whitespace-nowrap rounded-full bg-accent px-2.5 py-0.5 text-[10.5px] font-semibold text-accent-foreground lg:hidden">
                          {agenda.status}
                        </span>
                        <h3 className="text-[14.5px] leading-snug font-semibold text-foreground [overflow-wrap:anywhere]">
                          {agenda.title}
                        </h3>
                        <p className="inline-flex min-w-0 items-start gap-1.5 text-xs leading-[18px] text-muted-foreground">
                          <MapPin
                            aria-hidden="true"
                            className="mt-0.5 size-3 shrink-0 text-primary"
                          />
                          <span className="min-w-0 [overflow-wrap:anywhere]">{agenda.location}</span>
                        </p>
                      </div>

                      <Link
                        href="/#kontak"
                        className="inline-flex w-fit items-center gap-1 pt-1 text-xs font-semibold text-foreground transition-colors hover:text-primary"
                      >
                        Daftar
                        <ArrowRight aria-hidden="true" className="size-3" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          )}

          <Field className="flex items-center">
            <FieldLabel className="sr-only">Cari berita</FieldLabel>
            <InputGroup className="flex h-11 w-full max-w-[460px] items-center gap-2.5 rounded-xl border border-border bg-secondary/50 px-3.5 focus-within:border-primary focus-within:bg-background focus-within:ring-2 focus-within:ring-primary/15">
              <Search
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
              <Input
                type="search"
                enterKeyHint="search"
                value={query}
                onValueChange={setQuery}
                placeholder="Cari judul, topik, atau lokasi berita..."
                className="w-full bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none md:text-[14px]"
              />
              <InputClear
                aria-label="Hapus pencarian berita"
                className="grid size-6 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X aria-hidden="true" className="size-3.5" />
              </InputClear>
            </InputGroup>
          </Field>

          {filteredNews.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-secondary/40 px-6 py-14 text-center">
              <p className="text-sm font-medium text-foreground">
                Tidak ada berita yang cocok dengan &ldquo;{query.trim()}&rdquo;.
              </p>
              <Button
                onClick={() => setQuery("")}
                className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-border bg-background px-4 text-xs font-semibold text-foreground transition-[background-color,border-color,transform] duration-150 ease-(--ease-out) hover:border-primary/40 hover:bg-secondary active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                Tampilkan Semua Berita
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              {featured && (
                <Link
                  href={`/berita/${featured.slug}`}
                  className="group grid grid-cols-1 overflow-hidden rounded-[24px] border border-border bg-background transition-colors hover:border-foreground/25 lg:grid-cols-[1.18fr_0.82fr]"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-secondary lg:aspect-auto lg:h-full">
                    <img
                      src={featured.image}
                      alt={featured.title}
                      className="size-full object-cover transition-transform duration-250 ease-(--ease-out) group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </div>
                  <div className="flex min-w-0 flex-col justify-between gap-6 p-6 md:p-8">
                    <div className="flex min-w-0 flex-col gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-semibold text-primary">
                          {featured.category}
                        </span>
                        <span>·</span>
                        <span>{featured.date}</span>
                        <span>·</span>
                        <span>{featured.readTime}</span>
                      </div>
                      <h2 className="font-serif text-[clamp(26px,3vw,36px)] leading-[1.14] font-medium tracking-[-0.02em] text-foreground transition-colors [overflow-wrap:anywhere] group-hover:text-primary">
                        {featured.title}
                      </h2>
                      <p className="line-clamp-3 text-[14.5px] leading-6 text-muted-foreground [overflow-wrap:anywhere]">
                        {featured.excerpt}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground transition-colors group-hover:text-primary">
                        Baca artikel
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                      <NewsCardStats
                        likesCount={featured.likesCount}
                        commentsCount={featured.commentsCount}
                      />
                    </div>
                  </div>
                </Link>
              )}

              {gridItems.length > 0 && (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {gridItems.map((item) => (
                    <Link
                      key={item.id}
                      href={`/berita/${item.slug}`}
                      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-background transition-colors hover:border-foreground/25"
                    >
                      <div>
                        <div className="aspect-[16/10] overflow-hidden bg-secondary">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="size-full object-cover transition-transform duration-250 ease-(--ease-out) group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                          />
                        </div>
                        <div className="flex min-w-0 flex-col gap-2 p-5 pb-3">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-semibold text-primary">
                              {item.category}
                            </span>
                            <span>·</span>
                            <span>{item.date}</span>
                          </div>
                          <h3 className="line-clamp-2 text-[17px] leading-6 font-semibold tracking-tight text-foreground transition-colors [overflow-wrap:anywhere] group-hover:text-primary">
                            {item.title}
                          </h3>
                          <p className="line-clamp-2 text-[13.5px] leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                            {item.excerpt}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 px-5 pt-2 pb-5 text-xs font-semibold text-foreground transition-colors group-hover:text-primary">
                        <div className="flex items-center gap-3">
                          <span>{item.readTime}</span>
                          <NewsCardStats
                            likesCount={item.likesCount}
                            commentsCount={item.commentsCount}
                          />
                        </div>
                        <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
