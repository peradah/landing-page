"use client"

import * as React from "react"

import { type BeraksiItem } from "@/lib/peradah-data"
import { cn } from "@/lib/utils"

interface BeraksiRopeProps {
  items: BeraksiItem[]
}

/**
 * Vertical knot offsets (in px) along the downward-sweeping arch
 * `M 0,36 Q 550,140 1100,36` across 5 equal columns (viewBox height 120px).
 * Each knot is 11px tall, so `mt = round(curveY(u) - 5.5)` pins the knot
 * center directly onto the braided rope.
 */
const HANGER_OFFSET = [
  "lg:mt-[48px]",
  "lg:mt-[74px]",
  "lg:mt-[83px]",
  "lg:mt-[74px]",
  "lg:mt-[48px]",
] as const

/**
 * Slightly varied periods and negative phase delays create an organic
 * left-to-right wind ripple that is already in motion on initial paint.
 */
const SWAY_TIMING = [
  { duration: "5.8s", delay: "-2.2s" },
  { duration: "6.2s", delay: "-1.82s" },
  { duration: "5.95s", delay: "-1.42s" },
  { duration: "6.35s", delay: "-1.04s" },
  { duration: "6.1s", delay: "-0.62s" },
] as const

export function BeraksiRope({ items }: BeraksiRopeProps) {
  const gradId = React.useId()
  const leftFadeId = React.useId()
  const rightFadeId = React.useId()

  return (
    <section
      aria-label="Nilai Tagline BERAKSI"
      className="relative z-20 -mt-12 overflow-x-clip pb-8 md:-mt-16 md:pb-10"
    >
      <div className="mx-auto max-w-[1140px] px-5 md:px-7">
        <div className="relative">
          {/* Desktop: Smooth C1-continuous left lead-in to the arch (1:1 CSS px) */}
          <svg
            viewBox="0 0 800 120"
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-full z-10 hidden h-[120px] w-[800px] overflow-visible lg:block"
          >
            <defs>
              <linearGradient id={leftFadeId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#c81920" stopOpacity="0.25" />
                <stop offset="65%" stopColor="#c81920" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#c81920" stopOpacity="1" />
              </linearGradient>
            </defs>
            <path
              d="M 0,12 L 560,12 C 660,12 730,23 800,36"
              fill="none"
              stroke="rgba(48, 12, 14, 0.09)"
              strokeWidth="6"
              strokeLinecap="round"
              transform="translate(0, 4)"
            />
            <path
              d="M 0,12 L 560,12 C 660,12 730,23 800,36"
              fill="none"
              stroke="#1a0708"
              strokeWidth="4"
            />
            <path
              d="M 0,12 L 560,12 C 660,12 730,23 800,36"
              fill="none"
              stroke={`url(#${leftFadeId})`}
              strokeWidth="3.6"
              strokeDasharray="10 6"
              strokeLinecap="round"
            />
            <path
              d="M 0,12 L 560,12 C 660,12 730,23 800,36"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeDasharray="5 11"
              strokeDashoffset="7"
              strokeLinecap="round"
            />
          </svg>

          {/* Desktop: Central downward-arched Benang Tridatu across the 5 cards */}
          <svg
            viewBox="0 0 1100 120"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-[120px] w-full overflow-visible lg:block"
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#c81920" />
                <stop offset="50%" stopColor="#ac191e" />
                <stop offset="100%" stopColor="#c81920" />
              </linearGradient>
            </defs>
            {/* Soft cast shadow */}
            <path
              d="M 0,36 Q 550,140 1100,36"
              fill="none"
              stroke="rgba(48, 12, 14, 0.10)"
              strokeWidth="6"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              transform="translate(0, 4)"
            />
            {/* Obsidian base strand (Hitam) */}
            <path
              d="M 0,36 Q 550,140 1100,36"
              fill="none"
              stroke="#1a0708"
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
            {/* Crimson twisted strand (Merah) */}
            <path
              d="M 0,36 Q 550,140 1100,36"
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth="3.6"
              strokeDasharray="10 6"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            {/* Sacred white strand (Putih) */}
            <path
              d="M 0,36 Q 550,140 1100,36"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeDasharray="5 11"
              strokeDashoffset="7"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Desktop: Smooth C1-continuous right lead-out from the arch (1:1 CSS px) */}
          <svg
            viewBox="0 0 800 120"
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-full z-10 hidden h-[120px] w-[800px] overflow-visible lg:block"
          >
            <defs>
              <linearGradient id={rightFadeId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#c81920" stopOpacity="1" />
                <stop offset="35%" stopColor="#c81920" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#c81920" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <path
              d="M 0,36 C 70,23 140,12 240,12 L 800,12"
              fill="none"
              stroke="rgba(48, 12, 14, 0.09)"
              strokeWidth="6"
              strokeLinecap="round"
              transform="translate(0, 4)"
            />
            <path
              d="M 0,36 C 70,23 140,12 240,12 L 800,12"
              fill="none"
              stroke="#1a0708"
              strokeWidth="4"
            />
            <path
              d="M 0,36 C 70,23 140,12 240,12 L 800,12"
              fill="none"
              stroke={`url(#${rightFadeId})`}
              strokeWidth="3.6"
              strokeDasharray="10 6"
              strokeLinecap="round"
            />
            <path
              d="M 0,36 C 70,23 140,12 240,12 L 800,12"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeDasharray="5 11"
              strokeDashoffset="7"
              strokeLinecap="round"
            />
          </svg>

          {/* Mobile & Tablet: Vertical Benang Tridatu running down the left */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-4 bottom-4 left-0 z-10 h-[calc(100%-2rem)] w-[11px] lg:hidden"
          >
            <line
              x1="7"
              y1="0"
              x2="7"
              y2="100%"
              stroke="rgba(48, 12, 14, 0.09)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="5.5"
              y1="0"
              x2="5.5"
              y2="100%"
              stroke="#1a0708"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line
              x1="5.5"
              y1="0"
              x2="5.5"
              y2="100%"
              stroke="#c81920"
              strokeWidth="3.6"
              strokeDasharray="10 6"
              strokeLinecap="round"
            />
            <line
              x1="5.5"
              y1="0"
              x2="5.5"
              y2="100%"
              stroke="#ffffff"
              strokeWidth="2"
              strokeDasharray="5 11"
              strokeDashoffset="7"
              strokeLinecap="round"
            />
          </svg>

          {/* Five BERAKSI hanging cards */}
          <ol className="relative z-20 grid grid-cols-1 gap-4 lg:grid-cols-5 lg:items-start lg:gap-4">
            {items.map((item, index) => {
              const timing = SWAY_TIMING[index % SWAY_TIMING.length]

              return (
                <li
                  key={item.id}
                  className={cn(
                    "tridatu-hanger relative flex flex-row items-center lg:flex-col",
                    HANGER_OFFSET[index]
                  )}
                >
                  {/* Knot pinned solidly onto the Benang Tridatu */}
                  <span
                    aria-hidden="true"
                    className="relative z-30 size-[11px] shrink-0 rounded-full border-2 border-background shadow-[0_1px_3px_rgba(18,5,5,0.28)]"
                    style={{
                      background:
                        "radial-gradient(circle at 35% 35%, #ea1d25, #8e1318)",
                    }}
                  />

                  {/* Pendulum: fine thread + eyelet + parchment bookmark tag */}
                  <div
                    className="tridatu-pendulum flex flex-1 flex-row items-center lg:w-full lg:flex-col"
                    style={{
                      animationDuration: timing.duration,
                      animationDelay: timing.delay,
                    }}
                  >
                    {/* Fine hanging thread between knot and tag eyelet */}
                    <span
                      aria-hidden="true"
                      className="-ml-0.5 h-px w-4 shrink-0 bg-gradient-to-r from-[#8e1318]/80 to-[#c81920]/35 lg:mt-[-2px] lg:ml-0 lg:h-5 lg:w-px lg:bg-gradient-to-b"
                    />

                    {/* Editorial hanging paper tag matching the watercolor palette */}
                    <div className="tridatu-card relative flex flex-1 flex-col gap-2 rounded-lg border border-border/80 bg-background/92 px-4 pt-4 pb-5 shadow-[0_14px_30px_-18px_rgba(48,12,14,0.18)] backdrop-blur-[3px] lg:w-full lg:items-center lg:px-4 lg:pt-6 lg:pb-5 lg:text-center dark:border-border">
                      {/* Punched eyelet ring where the thread passes through */}
                      <span
                        aria-hidden="true"
                        className="absolute top-1/2 -left-[5px] size-2.5 -translate-y-1/2 rounded-full border border-primary/45 bg-background ring-2 ring-background/90 lg:top-2.5 lg:left-1/2 lg:-translate-x-1/2 lg:translate-y-0"
                      />

                      <span className="font-serif text-[32px] leading-none font-normal text-primary italic">
                        {item.key}
                      </span>

                      <span
                        aria-hidden="true"
                        className="h-px w-7 bg-primary/25"
                      />

                      <div className="text-[13.5px] font-semibold tracking-tight text-foreground">
                        <strong className="font-semibold text-primary">
                          {item.prefix}
                        </strong>
                        {item.rest}
                      </div>

                      <p className="text-[12.5px] leading-[19px] text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
