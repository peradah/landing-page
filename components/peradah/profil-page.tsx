import Link from "next/link"
import { ArrowRight, Compass, Layers, MapPin } from "lucide-react"

import { SiteFooter } from "@/components/peradah/site-footer"
import { SiteNavbar } from "@/components/peradah/site-navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  DEFAULT_SITE_SETTINGS,
  type SiteContentSettings,
} from "@/lib/cms/types"
import { DISTRICTS, PHILOSOPHY } from "@/lib/peradah-data"

interface ProfilPageProps {
  settings?: SiteContentSettings
}

export function ProfilPage({
  settings = DEFAULT_SITE_SETTINGS,
}: ProfilPageProps = {}) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteNavbar />

      <main className="pt-32 md:pt-36">
        <section className="mx-auto flex max-w-[1140px] flex-col gap-14 px-5 md:px-7">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="flex flex-col gap-4">
              <h1 className="font-serif text-[clamp(38px,4.8vw,58px)] leading-[1.06] font-normal tracking-[-0.025em] text-foreground">
                {settings.profilHeadlinePrefix}{" "}
                <em className="text-primary italic">
                  {settings.profilHeadlineHighlight}
                </em>{" "}
                {settings.profilHeadlineSuffix}
              </h1>
              <p className="text-[15px] leading-6 text-muted-foreground">
                <strong className="font-semibold text-foreground">
                  Dewan Pimpinan Kabupaten (DPK) Peradah Indonesia Kabupaten Mamuju
                </strong>{" "}
                {settings.profilParagraph1}
              </p>
              <p className="text-[15px] leading-6 text-muted-foreground">
                Dengan mengusung semangat{" "}
                <strong className="font-semibold text-foreground">BERAKSI</strong>,{" "}
                {settings.profilParagraph2}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <Button
                  render={<Link href="/pengurus" />}
                  size="lg"
                  className="h-10 rounded-full px-5 text-[13px]"
                >
                  Lihat Struktur Pengurus
                  <ArrowRight className="size-3.5" />
                </Button>
                <Button
                  render={<Link href="/#kontak" />}
                  variant="outline"
                  size="lg"
                  className="h-10 rounded-full px-5 text-[13px]"
                >
                  Gabung Kader
                </Button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-border/70 pt-5">
                <img
                  src="/assets/logo-peradah-42.png"
                  alt="42 Tahun Peradah Indonesia — Digdaya Peradah Merawat Indonesia"
                  width={728}
                  height={919}
                  loading="lazy"
                  decoding="async"
                  className="h-12 w-auto object-contain select-none sm:h-14"
                />
                <span
                  aria-hidden="true"
                  className="h-8 w-px shrink-0 bg-border/80"
                />
                <img
                  src="/assets/logo-spirit-of-hindu.png"
                  alt="Spirit of Hindu — Peradah Indonesia"
                  width={605}
                  height={374}
                  loading="lazy"
                  decoding="async"
                  className="h-9 w-auto object-contain select-none sm:h-10"
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-[20px] border border-border bg-secondary">
              <img
                src={settings.profilImage}
                alt="Ilustrasi Pura di perbukitan Mamuju menghadap fajar pesisir Sulawesi Barat"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col gap-9">
            <Separator />
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {settings.metrics.map((m) => (
                <div key={m.id} className="flex flex-col gap-2">
                  <span className="text-[clamp(32px,3.6vw,42px)] leading-none font-medium tracking-[-0.03em] tabular-nums text-foreground">
                    {m.num}
                  </span>
                  <span className="text-[13px] leading-[19px] text-muted-foreground">
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
            <Separator />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card className="rounded-[20px] border border-border bg-secondary p-6 shadow-none ring-0">
              <CardContent className="flex flex-col gap-3 p-0">
                <span className="grid size-10 place-items-center rounded-xl border border-border bg-background text-primary">
                  <Compass className="size-4" />
                </span>
                <h2 className="font-serif text-[26px] leading-tight font-medium text-foreground">
                  Visi Pergerakan
                </h2>
                <p className="text-[14.5px] leading-6 text-muted-foreground">
                  Mewujudkan pemuda Hindu Kabupaten Mamuju yang berkarakter dharma, cakap memimpin, berdaya saing, serta berperan aktif merawat keharmonisan sosial dan kemajuan Sulawesi Barat.
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-[20px] border border-border bg-secondary p-6 shadow-none ring-0">
              <CardContent className="flex flex-col gap-3 p-0">
                <span className="grid size-10 place-items-center rounded-xl border border-border bg-background text-primary">
                  <Layers className="size-4" />
                </span>
                <h2 className="font-serif text-[26px] leading-tight font-medium text-foreground">
                  Misi Utama
                </h2>
                <ul className="flex flex-col gap-2 text-[14px] leading-6 text-muted-foreground">
                  <li>1. Menguatkan kaderisasi berjenjang berbasis Panca Nayakarana di 11 kecamatan.</li>
                  <li>2. Menghidupkan literasi spiritual, seni budaya Hindu, dan kepedulian lingkungan.</li>
                  <li>3. Merajut sinergi lintas iman, pemerintah daerah, serta inovasi kewirausahaan muda.</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {(["nayakarana", "pancabina"] as const).map((key) => (
            <div
              key={key}
              className="flex flex-col gap-5 rounded-[20px] border border-border bg-secondary/70 p-6 md:p-7"
            >
              <h2 className="font-serif text-[30px] leading-tight font-medium text-foreground">
                {PHILOSOPHY[key].heading}
              </h2>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
                {PHILOSOPHY[key].items.map((item) => (
                  <div
                    key={item.num}
                    className="flex flex-col gap-2 rounded-2xl border border-border bg-background p-4"
                  >
                    <span className="text-[11px] font-semibold tracking-[0.06em] text-primary tabular-nums">
                      {item.num}
                    </span>
                    <div className="text-[15px] font-semibold tracking-tight text-foreground">
                      {item.name}
                    </div>
                    <p className="text-[13px] leading-5 text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="flex flex-col gap-5">
            <h2 className="font-serif text-[32px] leading-tight font-medium text-foreground">
              Lima Nilai <em className="text-primary italic">BERAKSI</em>
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {settings.beraksi.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-1.5 rounded-2xl border border-border bg-background p-4"
                >
                  <span className="font-serif text-[28px] leading-none font-semibold text-primary">
                    {item.key}
                  </span>
                  <div className="text-sm font-semibold tracking-tight text-foreground">
                    <strong className="font-bold text-primary">
                      {item.prefix}
                    </strong>
                    {item.rest}
                  </div>
                  <p className="text-[12.5px] leading-[19px] text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-5 rounded-[20px] border border-border bg-secondary/70 p-6 md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-serif text-[30px] leading-tight font-medium text-foreground">
                11 Kecamatan Kabupaten Mamuju
              </h2>
              <Button
                render={<Link href="/pengurus" />}
                variant="outline"
                className="h-9 rounded-full px-4 text-xs"
              >
                Lihat Bagan Pengurus
                <ArrowRight className="size-3.5" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
              {DISTRICTS.map((district) => (
                <div
                  key={district}
                  className="flex items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5 text-[13px] font-medium text-foreground"
                >
                  <MapPin
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-primary"
                  />
                  <span>{district}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
