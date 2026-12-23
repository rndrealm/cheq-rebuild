"use client";
import { useEffect, useRef } from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/utils";

// The delivered model with its sticker textures shrunk to 256px at most
// (about 6 MB of GPU memory instead of 35, no visible difference at this size):
//   gltf-transform resize trophy.glb out.glb --width 256 --height 256
//   gltf-transform meshopt out.glb trophy.glb   (resize drops the compression)
const SRC = "/models/trophy/trophy.glb";

/**
 * The 3D trophy, filling its parent. trophy-embed.js, sheen.js and
 * interact.js are the designer's files, kept as delivered so they can be
 * swapped for new versions: the embed plays the intro once the element is on
 * screen, pauses off screen, handles hover/drag/click and reduced motion, and
 * labels its canvas for screen readers. three.js and the model only load as
 * the element nears the screen.
 */
export function Trophy({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "200px 0px" });

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    let trophy: { destroy: () => void; ready: Promise<void> } | undefined;
    void import("./trophy-embed").then(({ mountTrophy }) => {
      if (cancelled || !ref.current) return;
      try {
        trophy = mountTrophy(ref.current, { src: SRC });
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
  }, [near]);

  return <div ref={ref} className={cn("relative size-full", className)} />;
}
