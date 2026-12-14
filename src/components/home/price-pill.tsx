"use client";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import type { Tone } from "./timeframe-row";

// Two decimals under $1,000, none above; tiny prices keep 4 significant digits
function formatPrice(price: number) {
  if (price >= 1000) return `$${Math.round(price).toLocaleString("en-US")}`;
  if (price >= 1) return `$${price.toFixed(2)}`;
  return `$${price.toPrecision(4)}`;
}

const glide = { type: "spring" as const, duration: 0.45, bounce: 0 };

// Border and fill on each card, from the designs
const TONES: Record<Tone, string> = {
  light: "border-[#D3DEF8] bg-[#2563EB]",
  dark: "border-[#1C48B0] bg-[#0E3A9A]",
};

// A timeframe card's price pill. A new price rolls in from below while the
// old one rolls out the top, and the pill eases to the new width.
export default function PricePill({
  price,
  tone = "light",
}: {
  price: number;
  tone?: Tone;
}) {
  const text = formatPrice(price);
  return (
    <motion.span
      layout
      transition={glide}
      // Rounded via style so the radius doesn't distort while the width animates
      style={{ borderRadius: 999 }}
      className={cn(
        "relative flex h-8 items-center overflow-hidden border-2 px-2.5 font-allo text-[15px] font-bold leading-none text-white",
        TONES[tone],
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          layout="position"
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -18, opacity: 0 }}
          transition={glide}
          className="whitespace-nowrap tabular-nums"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}
