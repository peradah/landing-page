"use client"

import * as React from "react"

import { type BeraksiItem } from "@/lib/peradah-data"

interface BeraksiPenjorProps {
  items: BeraksiItem[]
}

/**
 * Delicate 8-petal Balinese Padma (lotus) ornament rendered in fine
 * antique-gold hairline stroke, echoing traditional Galungan motifs.
 */
function PadmaOrnament() {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="size-7 shrink-0 text-[#c49a52]/85 transition-transform duration-300 ease-(--ease-out) group-hover:scale-105"
    >
      {/* Outer 8-point lotus petals */}
      <g stroke="currentColor" strokeWidth="1" strokeLinejoin="round">
        <path d="M18 3.5 C19.8 7.2 20.4 10.6 18 13.5 C15.6 10.6 16.2 7.2 18 3.5 Z" />
        <path d="M18 32.5 C19.8 28.8 20.4 25.4 18 22.5 C15.6 25.4 16.2 28.8 18 32.5 Z" />
        <path d="M3.5 18 C7.2 16.2 10.6 15.6 13.5 18 C10.6 20.4 7.2 19.8 3.5 18 Z" />
        <path d="M32.5 18 C28.8 16.2 25.4 15.6 22.5 18 C25.4 20.4 28.8 19.8 32.5 18 Z" />
        <path
          d="M7.8 7.8 C11.5 9.2 13.8 11.1 14.8 14.8 C11.1 13.8 9.2 11.5 7.8 7.8 Z"
          opacity="0.72"
        />
        <path
          d="M28.2 7.8 C26.8 11.5 24.9 13.8 21.2 14.8 C22.2 11.1 24.5 9.2 28.2 7.8 Z"
          opacity="0.72"
        />
        <path
          d="M7.8 28.2 C9.2 24.5 11.1 22.2 14.8 21.2 C13.8 24.9 11.5 26.8 7.8 28.2 Z"
          opacity="0.72"
        />
        <path
          d="M28.2 28.2 C24.5 26.8 22.2 24.9 21.2 21.2 C24.9 22.2 26.8 24.5 28.2 28.2 Z"
          opacity="0.72"
        />
      </g>
      {/* Concentric lotus core */}
      <circle cx="18" cy="18" r="4.2" stroke="currentColor" strokeWidth="1" />
      <circle cx="18" cy="18" r="1.7" fill="currentColor" opacity="0.65" />
    </svg>
  )
}

export function BeraksiPenjor({ items }: BeraksiPenjorProps) {
  return (
    <section
      aria-label="Nilai Tagline BERAKSI"
      className="relative z-20 -mt-10 overflow-x-clip pb-8 md:-mt-16 lg:-mt-32 lg:pb-12 xl:-mt-36 2xl:-mt-40"
    >
      <div className="relative mx-auto max-w-[1400px] px-5 md:px-7">
        {/* Desktop: Twin hand-painted Balinese Penjor arching gracefully around BERAKSI */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 -left-10 z-10 hidden select-none lg:block lg:w-[270px] xl:-left-4 xl:w-[330px] 2xl:left-0 2xl:w-[350px]"
        >
          <img
            src="/assets/penjor-galungan.png"
            width={718}
            height={1146}
            alt=""
            className="penjor-sway-left h-auto w-full object-contain"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 -right-10 z-10 hidden -scale-x-100 select-none lg:block lg:w-[270px] xl:-right-4 xl:w-[330px] 2xl:right-0 2xl:w-[350px]"
        >
          <img
            src="/assets/penjor-galungan.png"
            width={718}
            height={1146}
            alt=""
            className="penjor-sway-right h-auto w-full object-contain"
          />
        </div>

        {/* Mobile & Tablet: Compact symmetrical Penjor canopy header */}
        <div
          aria-hidden="true"
          className="relative mx-auto mb-3 flex max-w-[540px] items-end justify-between px-1 pt-2 lg:hidden"
        >
          <img
            src="/assets/penjor-galungan.png"
            width={718}
            height={1146}
            alt=""
            className="penjor-sway-left pointer-events-none h-auto w-[96px] shrink-0 select-none sm:w-[122px]"
          />
          <div className="flex flex-col items-center gap-1.5 pb-4 text-center">
            <PadmaOrnament />
            <span className="font-serif text-[18px] leading-tight text-foreground italic sm:text-[21px]">
              Lima Nilai <span className="text-primary">BERAKSI</span>
            </span>
          </div>
          <div className="pointer-events-none w-[96px] shrink-0 -scale-x-100 select-none sm:w-[122px]">
            <img
              src="/assets/penjor-galungan.png"
              width={718}
              height={1146}
              alt=""
              className="penjor-sway-right h-auto w-full"
            />
          </div>
        </div>

        {/* Five clean editorial BERAKSI pillars framed beneath the Penjor arch */}
        <ol className="relative z-20 mx-auto grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:max-w-[790px] lg:grid-cols-5 lg:gap-3.5 lg:pt-[248px] xl:max-w-[940px] xl:gap-4 xl:pt-[302px] 2xl:max-w-[1000px] 2xl:pt-[320px]">
          {items.map((item) => (
            <li
              key={item.id}
              className="group relative flex flex-col items-center rounded-[14px] border border-[#eadcdd] bg-linear-to-b from-[#fffdfc] to-[#fdf7f6] px-5 py-6 text-center transition-[border-color,transform,box-shadow] duration-200 ease-(--ease-out) hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-[0_12px_28px_-14px_rgba(172,25,30,0.16)] lg:px-4 lg:py-6 xl:px-5 xl:py-7"
            >
              <PadmaOrnament />

              <span className="mt-3.5 font-serif text-[42px] leading-none font-normal tracking-[-0.02em] text-primary italic xl:text-[46px]">
                {item.key}
              </span>

              <h3 className="mt-3.5 text-[14.5px] leading-snug font-semibold tracking-tight text-foreground">
                <strong className="font-bold">{item.prefix}</strong>
                {item.rest}
              </h3>

              <p className="mt-2 text-[12.5px] leading-[19.5px] text-muted-foreground">
                {item.desc}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
