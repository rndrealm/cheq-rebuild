"use client";

import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";

export type StickerSpot = {
  name: string;
  width: number;
  height: number;
  className: string;
};

// How the layers answer the pointer. Every value is per unit of pointer
// travel, the pointer running from -1 to 1 across the block on each axis.
const STICKER_SHIFT = 16; // px, for the nearest sticker; they move against the pointer
const STICKER_TURN = 10; // deg, for the nearest sticker
const MODEL_SHIFT = 10; // px; the model moves with the pointer, as if in front
const MODEL_TILT = 16; // deg
const BG_HUE = 24; // deg the green's hue turns across the block
const SPRING = { stiffness: 140, damping: 18, mass: 0.6 };

// Each sticker's depth, 0 far to 1 near, mixed so neighbours differ
const DEPTHS = [0.9, 0.35, 0.6, 1, 0.45, 0.75, 0.3, 0.85, 0.55, 0.7, 0.4];

function ParallaxSticker({
  sticker,
  set,
  depth,
  px,
  py,
}: {
  sticker: StickerSpot;
  set?: string;
  depth: number;
  px: MotionValue<number>;
  py: MotionValue<number>;
}) {
  const x = useTransform(px, (v) => -v * STICKER_SHIFT * depth);
  const y = useTransform(py, (v) => -v * STICKER_SHIFT * depth);
  const rotate = useTransform(px, (v) => v * STICKER_TURN * depth);
  return (
    // className places, sizes and tilts it (the tilt is the CSS rotate
    // property, which adds to the transform motion sets)
    <motion.div
      className={cn(
        "absolute pointer-events-none select-none",
        sticker.className,
      )}
      style={{ x, y, rotate }}
    >
      <Image
        src={`/media/stickers/${set ? `${set}/` : ""}${sticker.name}.webp`}
        alt=""
        width={sticker.width}
        height={sticker.height}
        unoptimized
        className="block h-auto w-full"
      />
    </motion.div>
  );
}

/**
 * A model block whose layers follow the pointer at different depths: the
 * stickers drift against it (the nearer, the further), the model drifts with
 * it and tilts towards it, and the background's hue turns while a glow
 * follows the pointer. Everything springs back when the pointer leaves.
 */
export function ParallaxBlock({
  stickers,
  set,
  color,
  glow: glowStrength = 0.45,
  className,
  children,
}: {
  stickers: StickerSpot[];
  set?: string;
  color: string;
  /** How strong the white glow under the pointer is (0 to 1); lower it on
      dark backgrounds */
  glow?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  // The pointer, -1 to 1 across the block; the springs smooth it
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, SPRING);
  const py = useSpring(rawY, SPRING);
  // Where the glow sits, in % of the block
  const glowX = useTransform(px, (v) => `${50 + v * 50}%`);
  const glowY = useTransform(py, (v) => `${50 + v * 50}%`);
  const glow = useMotionTemplate`radial-gradient(circle at ${glowX} ${glowY}, rgb(255 255 255 / ${glowStrength}), transparent 55%)`;
  const hue = useTransform(px, (v) => `hue-rotate(${v * BG_HUE}deg)`);
  const modelX = useTransform(px, (v) => v * MODEL_SHIFT);
  const modelY = useTransform(py, (v) => v * MODEL_SHIFT);
  const rotateY = useTransform(px, (v) => v * MODEL_TILT);
  const rotateX = useTransform(py, (v) => -v * MODEL_TILT);

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduceMotion) return;
    const r = e.currentTarget.getBoundingClientRect();
    rawX.set(((e.clientX - r.left) / r.width) * 2 - 1);
    rawY.set(((e.clientY - r.top) / r.height) * 2 - 1);
  }
  function onPointerLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {/* The colour fades when it changes (the versus blocks' follows the
          rival on show) */}
      <motion.div
        className="absolute inset-0 transition-colors duration-500"
        style={{ backgroundColor: color, filter: hue }}
      />
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: glow }}
      />
      {stickers.map((s, i) => (
        <ParallaxSticker
          key={s.name}
          sticker={s}
          set={set}
          depth={DEPTHS[i % DEPTHS.length]}
          px={px}
          py={py}
        />
      ))}
      <div className="absolute inset-0 perspective-[600px]">
        <motion.div
          className="absolute inset-0"
          style={{ x: modelX, y: modelY, rotateX, rotateY }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
