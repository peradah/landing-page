import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { AksaraHeading } from "@/components/peradah/aksara-heading"
import { SiteFooter } from "@/components/peradah/site-footer"
import { SiteNavbar } from "@/components/peradah/site-navbar"
import {
  DEFAULT_SITE_SETTINGS,
  type SiteContentSettings,
} from "@/lib/cms/types"
import { DISTRICTS, PHILOSOPHY } from "@/lib/peradah-data"

interface ProfilPageProps {
  settings?: SiteContentSettings
}

const MISSIONS = [
  "Menguatkan kaderisasi berjenjang berbasis Panca Nayakarana di 11 kecamatan Kabupaten Mamuju.",
  "Menghidupkan literasi spiritual, seni budaya Hindu, dan kepedulian lingkungan berbasis generasi muda.",
  "Merajut sinergi lintas iman, pemerintah daerah, serta inovasi kewirausahaan muda Sulawesi Barat.",
] as const

const PHILOSOPHY_CHAPTERS = [
  {
    key: "nayakarana" as const,
    aksara: "ᬧᬜ᭄ᬘ ᬦᬬᬓᬭᬡ",
    aksaraTitle: "Panca Nayakarana",
    title: "Panca Nayakarana",
    subtitle: "Jiwa Pergerakan",
    lead: "Lima prinsip keteladanan batin yang menuntun sikap, etika, dan pengabdian setiap kader Peradah Mamuju.",
  },
  {
    key: "pancabina" as const,
    aksara: "ᬧᬜ᭄ᬘ ᬪᬶᬦ",
    aksaraTitle: "Panca Bina",
    title: "Panca Bina",
    subtitle: "Arah Perjuangan",
    lead: "Lima pilar pembinaan yang menjadi kompas kerja organisasi dari ranah spiritual hingga kemandirian ekonomi.",
  },
] as const

const BERAKSI_AKSARA: Record<string, string> = {
  berkarakter: "ᬩᭂᬃ",
  aktif: "ᬅ",
  kolaboratif: "ᬓ",
  solutif: "ᬲ",
  inspiratif: "ᬇ",
}

export function ProfilPage({
  settings = DEFAULT_SITE_SETTINGS,
}: ProfilPageProps = {}) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteNavbar />

      <main className="pt-32 md:pt-36">
        <section className="mx-auto flex max-w-[1140px] flex-col gap-20 px-5 md:gap-24 md:px-7">
          {/* Opening Editorial Hero */}
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <span
                  aria-hidden="true"
                  title="Dharma lan Bhakti"
                  className="font-balinese text-[17px] leading-none text-[#8d704a]/80 select-none sm:text-[19px]"
                >
                  ᬥᬃᬫ ᬮᬦ᭄ ᬪᬓ᭄ᬢᬶ
                </span>
                <h1 className="font-serif text-[clamp(38px,4.8vw,58px)] leading-[1.06] font-normal tracking-[-0.025em] text-foreground">
                  {settings.profilHeadlinePrefix}{" "}
                  <em className="text-primary italic">
                    {settings.profilHeadlineHighlight}
                  </em>{" "}
                  {settings.profilHeadlineSuffix}
                </h1>
              </div>

              <p className="text-[15.5px] leading-[1.7] text-muted-foreground">
                <strong className="font-semibold text-foreground">
                  Dewan Pimpinan Kabupaten (DPK) Peradah Indonesia Kabupaten Mamuju
                </strong>{" "}
                {settings.profilParagraph1}
              </p>
              <p className="text-[15.5px] leading-[1.7] text-muted-foreground">
                Dengan mengusung semangat{" "}
                <strong className="font-semibold text-foreground">BERAKSI</strong>,{" "}
                {settings.profilParagraph2}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-5 border-t border-border/75 pt-6">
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

            <div className="overflow-hidden rounded-[24px] bg-secondary/40">
              <img
                src={settings.profilImage}
                alt="Ilustrasi Pura di perbukitan Mamuju menghadap fajar pesisir Sulawesi Barat"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          {/* Typographic Metrics Ledger */}
          <div className="grid grid-cols-2 gap-y-8 border-y border-border/80 py-9 lg:grid-cols-4 lg:divide-x lg:divide-border/75">
            {settings.metrics.map((m, idx) => (
              <div
                key={m.id}
                className={
                  idx === 0
                    ? "flex flex-col gap-2 pr-4 lg:pr-7"
                    : "flex flex-col gap-2 pr-4 lg:px-7"
                }
              >
                <span className="font-serif text-[clamp(38px,4.4vw,54px)] leading-none font-normal tracking-[-0.03em] tabular-nums text-foreground">
                  {m.num}
                </span>
                <span className="text-[13.5px] leading-[1.55] text-muted-foreground">
                  {m.label}
                </span>
              </div>
            ))}
          </div>

          {/* Visi & Misi — De-boxed Editorial Spread */}
          <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
            <div className="flex flex-col gap-6">
              <AksaraHeading
                aksara="ᬯᬶᬲᬶ ᬧᭂᬃᬕᭂᬭᬓᬦ᭄"
                aksaraTitle="Visi Pergerakan"
                headingClassName="text-[clamp(32px,3.6vw,44px)]"
              >
                Visi <em className="text-primary italic">Pergerakan</em>
              </AksaraHeading>

              <blockquote className="border-l-2 border-primary/55 pl-6 font-serif text-[clamp(22px,2.4vw,29px)] leading-[1.38] font-normal tracking-[-0.015em] text-foreground">
                Mewujudkan pemuda Hindu Kabupaten Mamuju yang berkarakter dharma,
                cakap memimpin, berdaya saing, serta berperan aktif merawat
                keharmonisan sosial dan kemajuan Sulawesi Barat.
              </blockquote>
            </div>

            <div className="flex flex-col gap-6">
              <AksaraHeading
                aksara="ᬫᬶᬲᬶ ᬳᬸᬢᬫ"
                aksaraTitle="Misi Utama"
                headingClassName="text-[clamp(32px,3.6vw,44px)]"
              >
                Misi <em className="text-primary italic">Utama</em>
              </AksaraHeading>

              <ol className="divide-y divide-border/75 border-y border-border/80">
                {MISSIONS.map((mission, index) => (
                  <li
                    key={mission}
                    className="grid grid-cols-[36px_1fr] items-baseline gap-4 py-5"
                  >
                    <span className="font-serif text-xl font-medium text-primary italic tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="text-[15px] leading-[1.68] text-foreground/85">
                      {mission}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Panca Nayakarana & Panca Bina — Editorial Hairline Chapters */}
          {PHILOSOPHY_CHAPTERS.map((chapter) => (
            <div
              key={chapter.key}
              className="grid grid-cols-1 items-start gap-8 border-t border-border/80 pt-14 lg:grid-cols-[0.74fr_1.26fr] lg:gap-16"
            >
              <div className="flex flex-col gap-3 lg:sticky lg:top-28">
                <AksaraHeading
                  aksara={chapter.aksara}
                  aksaraTitle={chapter.aksaraTitle}
                  headingClassName="text-[clamp(32px,3.6vw,44px)]"
                >
                  {chapter.title}
                  <br />
                  <em className="text-primary italic">{chapter.subtitle}</em>
                </AksaraHeading>
                <p className="max-w-[36ch] text-[14.5px] leading-[1.65] text-muted-foreground">
                  {chapter.lead}
                </p>
              </div>

              <div className="divide-y divide-border/75 border-y border-border/80">
                {PHILOSOPHY[chapter.key].items.map((item) => (
                  <div
                    key={item.num}
                    className="group grid grid-cols-[32px_1fr] items-baseline gap-x-4 gap-y-1.5 py-5 transition-colors sm:grid-cols-[40px_172px_1fr]"
                  >
                    <span className="font-mono text-xs font-medium tracking-[0.06em] text-primary tabular-nums">
                      {item.num}
                    </span>
                    <h3 className="font-serif text-[22px] leading-snug font-medium text-foreground transition-colors group-hover:text-primary">
                      {item.name}
                    </h3>
                    <p className="col-start-2 text-[14px] leading-[1.65] text-muted-foreground sm:col-start-3">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Lima Nilai BERAKSI — Open 5-Column Typographic Ribbon */}
          {settings.beraksi.length > 0 && (
            <div className="flex flex-col gap-8 border-t border-border/80 pt-14">
              <AksaraHeading
                aksara="ᬩᭂᬭᬓ᭄ᬲᬶ"
                aksaraTitle="BERAKSI"
                headingClassName="text-[clamp(32px,3.8vw,46px)]"
              >
                Lima Nilai <em className="text-primary italic">BERAKSI</em>
              </AksaraHeading>

              <div className="grid grid-cols-1 divide-y divide-border/75 border-y border-border/80 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
                {settings.beraksi.map((item, idx) => (
                  <div
                    key={item.id}
                    className={
                      idx === 0
                        ? "flex flex-col gap-2.5 py-6 sm:pr-5 lg:py-7 lg:pr-5"
                        : "flex flex-col gap-2.5 py-6 sm:pr-5 lg:px-5 lg:py-7"
                    }
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        style={{ fontVariationSettings: '"wght" 820' }}
                        className="font-sans text-[clamp(34px,3.2vw,44px)] leading-none font-extrabold tracking-[-0.04em] text-primary"
                      >
                        {item.key}
                      </span>
                      {BERAKSI_AKSARA[item.id] && (
                        <span
                          aria-hidden="true"
                          className="font-balinese text-lg leading-none text-[#8d704a]/75 select-none"
                        >
                          {BERAKSI_AKSARA[item.id]}
                        </span>
                      )}
                    </div>
                    <div className="text-[15px] font-semibold tracking-tight text-foreground">
                      <strong className="font-bold text-primary">
                        {item.prefix}
                      </strong>
                      {item.rest}
                    </div>
                    <p className="text-[13px] leading-[1.6] text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 11 Kecamatan Kabupaten Mamuju — Clean Numbered Directory */}
          <div className="flex flex-col gap-8 border-t border-border/80 pt-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <AksaraHeading
                aksara="ᬯᬶᬮᬬᬄ ᬧᭂᬗᬩ᭄ᬤᬶᬬᬦ᭄"
                aksaraTitle="Wilayah Pengabdian"
                headingClassName="text-[clamp(32px,3.6vw,44px)]"
              >
                11 Kecamatan <em className="text-primary italic">Mamuju</em>
              </AksaraHeading>

              <Link
                href="/pengurus"
                className="group inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-primary transition-colors hover:text-primary/80"
              >
                Lihat Bagan Pengurus
                <ArrowUpRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-8 sm:grid-cols-3 md:grid-cols-4">
              {DISTRICTS.map((district, index) => (
                <div
                  key={district}
                  className="flex items-baseline gap-3 border-b border-border/75 py-3.5"
                >
                  <span className="font-mono text-[11px] font-medium text-primary/80 tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[14.5px] font-medium text-foreground">
                    {district}
                  </span>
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
