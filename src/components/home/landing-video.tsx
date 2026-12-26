"use client";
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { WheelPauseIcon, WheelPlayIcon } from "@/lib/svgs/landing";
import { cn } from "@/lib/utils";

// A decorative looping clip that fills its parent. It only plays while on
// screen, and nothing downloads until it first nears the screen. The corner
// button pauses it, like the direction wheel's.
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
  // With reduced motion it starts paused on its poster; the button can still
  // play it. Until the button is pressed, that's the only thing deciding.
  const reducedMotion = useReducedMotion();
  const [choice, setChoice] = useState<"paused" | "playing" | null>(null);
  const paused = choice ? choice === "paused" : !!reducedMotion;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (visible && !paused) {
      // Browsers can refuse autoplay (e.g. power saving); the poster stays
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [visible, paused]);

  return (
    <div className="relative size-full">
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
      <button
        type="button"
        onClick={() => setChoice(paused ? "playing" : "paused")}
        aria-label={paused ? "Play video" : "Pause video"}
        aria-pressed={paused}
        // 44px touch area. Paused, it turns white, as the wheel's does.
        className={cn(
          "absolute right-5 bottom-5 flex items-center justify-center size-7 rounded-[40px] bg-white/15 text-white backdrop-blur-sm cursor-pointer transition-colors duration-200 after:absolute after:-inset-2 after:content-['']",
          paused && "bg-white text-black",
        )}
      >
        {paused ? <WheelPlayIcon /> : <WheelPauseIcon />}
      </button>
    </div>
  );
}
