import Link from "next/link"

import { Separator } from "@/components/ui/separator"

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary py-14">
      <div className="mx-auto flex max-w-[1140px] flex-col gap-8 px-5 md:px-7">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="flex flex-col gap-3">
            <Link href="/" className="inline-flex items-center gap-3">
              <img
                src="/assets/logo-peradah.png"
                alt="Logo Peradah Indonesia"
                className="size-11 rounded-full object-contain"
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
            <ul className="flex flex-col gap-2 text-[13.5px] text-muted-foreground">
              <li>
                <Link href="/profil" className="hover:text-foreground">
                  Profil Organisasi
                </Link>
              </li>
              <li>
                <Link href="/pengurus" className="hover:text-foreground">
                  Struktur Kepengurusan
                </Link>
              </li>
              <li>
                <Link href="/#program" className="hover:text-foreground">
                  Program Kerja
                </Link>
              </li>
              <li>
                <Link href="/#berita" className="hover:text-foreground">
                  Berita &amp; Agenda
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-semibold tracking-[0.08em] text-foreground uppercase">
              Terhubung
            </h4>
            <ul className="flex flex-col gap-2 text-[13.5px] text-muted-foreground">
              <li>
                <Link href="/#dokumentasi" className="hover:text-foreground">
                  Dokumentasi Kegiatan
                </Link>
              </li>
              <li>
                <Link href="/#kontak" className="hover:text-foreground">
                  Informasi Kontak
                </Link>
              </li>
              <li>
                <Link href="/#sosial" className="hover:text-foreground">
                  Media Sosial Resmi
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <Separator />

        <div className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} DPK Peradah Indonesia Kabupaten Mamuju.
        </div>
      </div>
    </footer>
  )
}
