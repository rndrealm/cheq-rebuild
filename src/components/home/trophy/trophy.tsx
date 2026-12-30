"use client";
import { useEffect, useRef } from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/utils";

// The delivered model with its sticker textures shrunk to 256px at most
// (about 6 MB of GPU memory instead of 35, no visible difference at this size):
//   gltf-transform resize trophy.glb out.glb --width 256 --height 256
//   gltf-transform meshopt out.glb trophy.glb   (resize drops the compression)
const SRC = "/models/trophy/trophy.glb";
// The wreath, with its textures shrunk the same way to 512px at most (about
// 9 MB of GPU memory instead of 17). It has no intro clip, so it starts on its
// idle loop.
export const WREATH_SRC = "/models/wreath/wreath.glb";
// The token, shrunk to 256px like the trophy (about 3.5 MB instead of 20):
// its card is only 136px tall.
export const TOKEN_SRC = "/models/token/token.glb";
// The @, which has no textures. As delivered it had 205k vertices (9.3 MB);
// simplified to 58k, with no visible difference at its 215px card, and
// compressed (661 KB):
//   gltf-transform weld at.glb welded.glb
//   gltf-transform simplify welded.glb simple.glb --ratio 0.25 --error 0.005
//   gltf-transform meshopt simple.glb at.glb
export const AT_SRC = "/models/at/at.glb";
// The privacy shield, as delivered: it has no textures to shrink.
export const SHIELD_SRC = "/models/shield/shield.glb";
// The cash pile, as delivered: no textures. Idle loop only, like the wreath.
export const MONEY_SRC = "/models/money/money.glb";
// The USDC stack: the designer's compressed usdc-web.glb, no textures, idle
// loop only.
export const USDC_SRC = "/models/usdc/usdc.glb";
// The rivals Section2's versus blocks cycle through. Football and racing have
// their textures shrunk to 256px like the token (about 4.5 MB of GPU memory
// instead of 30, and 2.7 instead of 20); the others have no textures.
export const RIVAL_SRCS = [
  "/models/football/football.glb",
  "/models/racing/racing.glb",
  "/models/sword/sword.glb",
  "/models/cheqhead/cheqhead.glb",
  "/models/ledger/ledger.glb",
] as const;
// Their backgrounds, in the same order: a light shade of each model's core
// colour, 18% of it on white (from the GLBs: football and ledger green
// #5F8F5C, racing, sword and Cheq head purple #6C66CF)
export const RIVAL_COLORS = [
  "#E2EBE2",
  "#E4E3F6",
  "#E4E3F6",
  "#E4E3F6",
  "#E2EBE2",
] as const;

/**
 * The 3D trophy (or another model from the same pipeline, via `src`), filling
 * its parent. trophy-embed.js, sheen.js and
 * interact.js are the designer's files, kept as delivered so they can be
 * swapped for new versions: the embed plays the intro once the element is on
 * screen, pauses off screen, handles hover/drag/click and reduced motion, and
 * labels its canvas for screen readers. three.js and the model only load as
 * the element nears the screen.
 */
export function Trophy({
  className,
  src = SRC,
  speed,
  sequence,
  stillAt,
  padding,
}: {
  className?: string;
  src?: string;
  /** Pace of the idle loop (1 = as designed), to tell similar models apart */
  speed?: number;
  /** Take turns with other models in the same group; see trophy-embed.js */
  sequence?: { group: string; offset: number; cycle: number };
  /** Clip time to show with reduced motion, when the first frame is empty */
  stillAt?: number;
  /** Space around the model (1 = as designed); lower draws it bigger */
  padding?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "200px 0px" });

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    let trophy: { destroy: () => void; ready: Promise<void> } | undefined;
    void import("./trophy-embed").then(({ mountTrophy }) => {
      if (cancelled || !ref.current) return;
      try {
        trophy = mountTrophy(ref.current, {
          src,
          speed,
          sequence,
          stillAt,
          padding,
        });
        // A model that fails to load leaves the card empty, as below
        trophy.ready.catch(() => {});
      } catch {
        // No WebGL (switched off, or the browser is out of contexts): the
        // card shows without the trophy. Remove the canvas the embed added.
        ref.current?.replaceChildren();
      }
    });
    return () => {
      cancelled = true;
      trophy?.destroy();
    };
  }, [near, src, speed, sequence, stillAt, padding]);

  return <div ref={ref} className={cn("relative size-full", className)} />;
}
