"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

interface AksaraHeadingProps {
  /** Authentic Aksara Bali script floating above the Indonesian heading */
  aksara: string
  /** Optional subtle Latin reading title/tooltip */
  aksaraTitle?: string
  children: React.ReactNode
  className?: string
  headingClassName?: string
  align?: "left" | "center"
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1]

export function AksaraHeading({
  aksara,
  aksaraTitle,
  children,
  className,
  headingClassName,
  align = "left",
}: AksaraHeadingProps) {
  const reduced = Boolean(useReducedMotion())

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.45 }}
      transition={{ duration: reduced ? 0.1 : 0.4, ease: EASE_OUT }}
      className={cn(
        "flex flex-col gap-1.5",
        align === "center" && "items-center text-center",
        className
      )}
    >
      <span
        aria-hidden="true"
        title={aksaraTitle}
        className="font-balinese text-[17px] leading-none text-[#8d704a]/80 select-none sm:text-[19px]"
      >
        {aksara}
      </span>
      <h2
        className={cn(
          "font-serif text-[clamp(34px,4.2vw,50px)] leading-[1.08] font-normal tracking-[-0.025em] text-foreground",
          headingClassName
        )}
      >
        {children}
      </h2>
    </motion.div>
  )
}
