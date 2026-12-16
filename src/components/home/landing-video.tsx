"use client";
import { useEffect, useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

// A decorative looping clip that fills its parent. It only plays while on
// screen, and nothing downloads until it first nears the screen.
export default function LandingVideo({
  src,
  poster,
  className,
}: {
  src: string;
  poster: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const visible = useInView(ref, { margin: "200px 0px" });
  // With reduced motion it stays on its poster.
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (visible && !reducedMotion) {
      // Browsers can refuse autoplay (e.g. power saving); the poster stays
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [visible, reducedMotion]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      tabIndex={-1}
      className={cn("size-full object-cover", className)}
    />
  );
}
