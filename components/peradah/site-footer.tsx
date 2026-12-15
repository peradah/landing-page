import Link from "next/link"

import { Separator } from "@/components/ui/separator"

export function SiteFooter() {
  return (
    <footer className="relative mt-20 overflow-hidden bg-background pt-20 pb-[calc(clamp(108px,13vw,160px)+env(safe-area-inset-bottom,0px))] md:mt-24 md:pt-28">
      <div
        aria-hidden="true"
        className="footer-horizon-mask pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      >
        <img
          src="/assets/footer-horizon.jpg"
          alt=""
          width={1344}
          height={756}
          loading="lazy"
          decoding="async"
          className="relative z-0 size-full object-cover object-bottom dark:opacity-25"
        />
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1140px] flex-col gap-8 px-5 md:px-7">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="flex max-w-[520px] flex-col gap-3">
            <Link href="/" className="inline-flex items-center gap-3">
              <img
                src="/assets/logo-peradah.png"
                alt="Logo Peradah Indonesia"
                width={44}
                height={44}
                className="size-11 shrink-0 rounded-full object-contain"
              />
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-semibold text-foreground">
                  DPK Peradah Indonesia Kabupaten Mamuju
                </span>
                <span className="text-[10px] font-semibold tracking-[0.08em] text-primary uppercase">
                  BERAKSI · Sulawesi Barat
                </span>
              </span>
            </Link>
            <p className="font-serif text-lg text-primary italic">
              &ldquo;Panca Nayakarana sebagai Jiwa Pergerakan, Panca Bina sebagai Arah Perjuangan&rdquo;
            </p>
          </div>

          <div
            aria-label="Identitas 42 Tahun Peradah Indonesia dan Spirit of Hindu"
            className="flex shrink-0 flex-wrap items-center gap-5 sm:gap-7 md:justify-end"
          >
            <img
              src="/assets/logo-peradah-42.png"
              alt="42 Tahun Peradah Indonesia — Digdaya Peradah Merawat Indonesia"
              width={728}
              height={919}
              loading="lazy"
              decoding="async"
              className="h-16 w-auto object-contain select-none sm:h-20"
            />
            <span
              aria-hidden="true"
              className="h-11 w-px shrink-0 bg-border/85"
            />
            <img
              src="/assets/logo-spirit-of-hindu.png"
              alt="Spirit of Hindu — Peradah Indonesia"
              width={605}
              height={374}
              loading="lazy"
              decoding="async"
              className="h-11 w-auto object-contain select-none sm:h-14"
            />
          </div>
        </div>

        <Separator className="bg-border/75" />

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-foreground/75">
          <span>
            &copy; {new Date().getFullYear()} DPK Peradah Indonesia Kabupaten Mamuju.
          </span>
        </div>
      </div>
    </footer>
  )
}
