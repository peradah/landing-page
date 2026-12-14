"use client"

import * as React from "react"
import Link from "next/link"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control"
import { ArrowRight } from "lucide-react"

import { SiteFooter } from "@/components/peradah/site-footer"
import { SiteNavbar } from "@/components/peradah/site-navbar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AGENDAS, NEWS } from "@/lib/peradah-data"

const CATEGORIES = ["Semua", "Kaderisasi", "Sosial & Alam", "Dharma & Budaya"] as const
type NewsCategory = (typeof CATEGORIES)[number]

export function BeritaListPage() {
  const [category, setCategory] = React.useState<NewsCategory>("Semua")

  const filteredNews = React.useMemo(
    () =>
      category === "Semua"
        ? NEWS
        : NEWS.filter((item) => item.category === category),
    [category]
  )

  const featured = filteredNews[0]
  const rest = filteredNews.slice(1)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNavbar />

      <main className="pt-32 md:pt-36">
        <section className="mx-auto flex max-w-[1140px] flex-col gap-10 px-5 md:px-7">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h1 className="font-serif text-[clamp(38px,4.8vw,56px)] leading-[1.06] font-normal tracking-[-0.025em]">
              Berita &amp; <em className="text-primary italic">Agenda</em>
            </h1>

            <SegmentedControl
              aria-label="Filter kategori berita"
              value={category}
              onValueChange={(next) => {
                if (
                  next === "Semua" ||
                  next === "Kaderisasi" ||
                  next === "Sosial & Alam" ||
                  next === "Dharma & Budaya"
                ) {
                  setCategory(next)
                }
              }}
              className="org-segmented flex flex-wrap rounded-full border border-border bg-secondary p-1"
            >
              <SegmentedControlIndicator />
              {CATEGORIES.map((item) => (
                <SegmentedControlItem
                  key={item}
                  value={item}
                  className="inline-flex h-8 cursor-pointer items-center rounded-full px-3.5 text-xs font-semibold text-muted-foreground transition-colors data-checked:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {item}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </div>

          {featured && (
            <Link
              href={`/berita/${featured.slug}`}
              className="group grid grid-cols-1 overflow-hidden rounded-[24px] border border-border bg-background transition-colors hover:border-foreground/25 lg:grid-cols-[1.15fr_0.85fr]"
            >
              <div className="aspect-[16/10] overflow-hidden bg-secondary lg:aspect-auto lg:h-full">
                <img
                  src={featured.image}
                  alt={featured.title}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-col justify-between gap-6 p-6 md:p-8">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-semibold text-primary">
                      {featured.category}
                    </span>
                    <span>·</span>
                    <span>{featured.date}</span>
                    <span>·</span>
                    <span>{featured.readTime}</span>
                  </div>
                  <h2 className="font-serif text-[clamp(26px,3vw,36px)] leading-[1.14] font-medium tracking-[-0.02em] text-foreground transition-colors group-hover:text-primary">
                    {featured.title}
                  </h2>
                  <p className="text-[14.5px] leading-6 text-muted-foreground">
                    {featured.excerpt}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground transition-colors group-hover:text-primary">
                  Baca artikel
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </Link>
          )}

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {rest.map((item) => (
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
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="flex flex-col gap-2 p-5 pb-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-semibold text-primary">
                          {item.category}
                        </span>
                        <span>·</span>
                        <span>{item.date}</span>
                      </div>
                      <h3 className="text-[17px] leading-6 font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
                        {item.title}
                      </h3>
                      <p className="text-[13.5px] leading-5 text-muted-foreground">
                        {item.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-5 pt-2 pb-5 text-xs font-semibold text-foreground transition-colors group-hover:text-primary">
                    <span>{item.readTime}</span>
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
            </div>

            <Card className="rounded-[20px] border border-border bg-secondary py-6 shadow-none ring-0">
              <CardHeader className="pb-2">
                <CardTitle className="font-serif text-[28px] font-medium">
                  Agenda Mendatang
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {AGENDAS.map((agenda) => (
                  <div
                    key={agenda.id}
                    className="grid grid-cols-[56px_1fr] items-start gap-3.5 rounded-2xl border border-border bg-background p-3.5"
                  >
                    <div className="rounded-xl border border-[#ecd1d3] bg-gradient-to-br from-[#fdf2f2] to-[#f5d8da] px-1 py-2 text-center tabular-nums">
                      <span className="block text-[19px] leading-tight font-semibold text-foreground">
                        {agenda.day}
                      </span>
                      <span className="mt-0.5 block text-[10px] font-semibold tracking-[0.06em] text-primary uppercase">
                        {agenda.month}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <h3 className="text-[14.5px] leading-5 font-semibold text-foreground">
                        {agenda.title}
                      </h3>
                      <p className="text-[12.5px] text-muted-foreground">
                        {agenda.location}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <Badge
                          variant="secondary"
                          className="h-auto rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground"
                        >
                          {agenda.status}
                        </Badge>
                        <Button
                          render={<Link href="/#kontak" />}
                          variant="ghost"
                          size="xs"
                          className="h-auto px-0 text-xs font-semibold text-foreground hover:bg-transparent hover:text-primary"
                        >
                          Daftar
                          <ArrowRight data-icon="inline-end" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
