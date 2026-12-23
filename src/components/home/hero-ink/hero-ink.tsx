"use client";
import { useRef } from "react";
import dynamic from "next/dynamic";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import type { HeroDirection, HeroPoint } from "./hero-ink-scene";

// three.js stays out of the first load: the scene's code is fetched once the
// hero is near the screen (straight away, as it's at the top)
const HeroInkScene = dynamic(() => import("./hero-ink-scene"), {
  ssr: false,
});

/**
 * The hero's WebGL background, filling its parent. Hidden until `shown`, so
 * the SVG arrows can play the page's intro first; `onReady` says when the
 * first frame is drawn and it's safe to swap.
 */
export function HeroInk({
  direction,
  origin,
  shown,
  onReady,
  className,
}: {
  direction: HeroDirection;
  // Where the last press landed, 0..1 across the hero with y up
  origin: React.RefObject<HeroPoint>;
  shown: boolean;
  onReady: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "200px 0px" });
  const visible = useInView(ref);
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "absolute inset-0 pointer-events-none",
        !shown && "opacity-0",
        className,
      )}
    >
      {near && (
        <HeroInkScene
          direction={direction}
          origin={origin}
          active={visible}
          reducedMotion={reducedMotion}
          onReady={onReady}
        />
      )}
    </div>
  );
}
