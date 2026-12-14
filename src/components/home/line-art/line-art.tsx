"use client";
import { useRef } from "react";
import dynamic from "next/dynamic";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import type { LineArtName } from "./line-art-scene";

// three.js and the models stay out of the first load: the scene's code is
// only fetched once a block nears the screen
const LineArtScene = dynamic(() => import("./line-art-scene"), {
  ssr: false,
});

// One of the animated line-art objects, filling its parent. The intro plays
// the first time the block scrolls into view; off-screen, rendering pauses.
export default function LineArt({
  name,
  className,
}: {
  name: LineArtName;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Start loading a little before it's on screen, so the intro isn't missed
  const near = useInView(ref, { once: true, margin: "200px 0px" });
  const visible = useInView(ref);
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <div ref={ref} className={cn("relative size-full", className)}>
      {near && (
        <LineArtScene
          name={name}
          active={visible}
          reducedMotion={reducedMotion}
        />
      )}
    </div>
  );
}
