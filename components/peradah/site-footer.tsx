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
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="flex flex-col gap-3">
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

          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-semibold tracking-[0.08em] text-foreground uppercase">
              Navigasi
            </h4>
            <ul className="flex flex-col gap-2 text-[13.5px] text-foreground/75">
              <li>
                <Link href="/profil" className="transition-colors hover:text-primary">
                  Profil Organisasi
                </Link>
              </li>
              <li>
                <Link href="/pengurus" className="transition-colors hover:text-primary">
                  Struktur Kepengurusan
                </Link>
              </li>
              <li>
                <Link href="/program" className="transition-colors hover:text-primary">
                  Program Kerja
                </Link>
              </li>
              <li>
                <Link href="/berita" className="transition-colors hover:text-primary">
                  Berita &amp; Agenda
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-semibold tracking-[0.08em] text-foreground uppercase">
              Terhubung
            </h4>
            <ul className="flex flex-col gap-2 text-[13.5px] text-foreground/75">
              <li>
                <Link href="/dokumentasi" className="transition-colors hover:text-primary">
                  Dokumentasi Kegiatan
                </Link>
              </li>
              <li>
                <Link href="/#kontak" className="transition-colors hover:text-primary">
                  Informasi Kontak
                </Link>
              </li>
              <li>
                <Link href="/#sosial" className="transition-colors hover:text-primary">
                  Media Sosial Resmi
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="bg-border/75" />

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-foreground/75">
          <span>
            &copy; {new Date().getFullYear()} DPK Peradah Indonesia Kabupaten Mamuju.
          </span>
          <Link
            href="/dashboard"
            className="text-foreground/65 transition-colors hover:text-primary"
          >
            Dashboard Admin
          </Link>
        </div>
      </div>
    </footer>
  )
}
