"use client";
import { useState } from "react";
import { motion } from "motion/react";
import TrendArrow, { type ArrowColours } from "./trend-arrow";
import type { Tone } from "./timeframe-row";

export type Trend = "up" | "flat" | "down";

// Rotations are degrees clockwise from pointing left. In this order every
// step is a clockwise turn: up, a quarter to flat, a quarter to down, a half
// back to up. Up and down read on both cards; flat needs its own grey on each.
const TRENDS: {
  label: Trend;
  rotate: number;
  colours: Record<Tone, ArrowColours>;
}[] = [
  {
    label: "up",
    rotate: 90,
    colours: {
      light: { ring: "#7EEB84", disc: "#CDFCCF" },
      dark: { ring: "#7EEB84", disc: "#CDFCCF" },
    },
  },
  {
    label: "flat",
    rotate: 180,
    colours: {
      light: { ring: "#E5E5E5", disc: "#A3A3A3" },
      dark: { ring: "#262626", disc: "#737373" },
    },
  },
  {
    label: "down",
    rotate: 270,
    colours: {
      light: { ring: "#570020", disc: "#DB0052" },
      dark: { ring: "#570020", disc: "#DB0052" },
    },
  },
];

const mod = (n: number, m: number) => ((n % m) + m) % m;

// A timeframe card's trend arrow: each click turns it to the next trend.
export default function TrendToggle({
  initial = "up",
  tone = "light",
}: {
  initial?: Trend;
  tone?: Tone;
}) {
  const [index, setIndex] = useState(() =>
    TRENDS.findIndex((t) => t.label === initial),
  );
  // Total rotation so far, so the arrow keeps turning clockwise instead of
  // spinning back when it wraps from down to up
  const [rotate, setRotate] = useState(TRENDS[index].rotate);
  const trend = TRENDS[index];
  const next = TRENDS[(index + 1) % TRENDS.length];

  return (
    <motion.button
      type="button"
      onClick={() => {
        setRotate((r) => r + (mod(next.rotate - r, 360) || 360));
        setIndex((i) => (i + 1) % TRENDS.length);
      }}
      aria-label={`Trend: ${trend.label}. Change to ${next.label}`}
      whileTap={{ scale: 0.88 }}
      // 44px touch area around the 24px icon
      className="relative flex cursor-pointer rounded-full after:absolute after:-inset-2.5 after:content-['']"
    >
      <TrendArrow size={24} rotate={rotate} colours={trend.colours[tone]} />
    </motion.button>
  );
}
