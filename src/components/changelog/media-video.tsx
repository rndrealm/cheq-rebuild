"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/**
 * A release's clip in its media card: silent and looping, playing only
 * while it's on screen. Under reduced motion it stays on its poster.
 */
export function MediaVideo({
  src,
  poster,
  label,
}: {
  src: string;
  poster: string;
  label: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref, { margin: "200px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (inView && !reduce) video.play().catch(() => {});
    else video.pause();
  }, [inView, reduce]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      aria-label={label}
      muted
      loop
      playsInline
      // Only the first frames until it's near the screen
      preload="metadata"
      className="absolute inset-0 size-full object-cover"
    />
  );
}
