"use client";
import { useRef } from "react";
import dynamic from "next/dynamic";
import { useInView, useReducedMotion } from "motion/react";

// three.js and the models load only as the footer nears the screen.
const FooterModelsScene = dynamic(() => import("./footer-models-scene"), {
  ssr: false,
});

// Matches the scene's MODELS, SLOT and GAP (not imported, so three.js stays
// out of this file's bundle): four 48px slots, 8px apart.
const WIDTH = 4 * 48 + 3 * 8;
const HEIGHT = 48;

/** The footer's row of Cheq objects. Each sways, and spins when hovered. */
export function FooterModels() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "300px 0px" });
  const visible = useInView(ref);
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <div
      ref={ref}
      aria-hidden
      className="relative shrink-0"
      style={{ width: WIDTH, height: HEIGHT }}
    >
      {near && (
        <FooterModelsScene active={visible} reducedMotion={reducedMotion} />
      )}
    </div>
  );
}
