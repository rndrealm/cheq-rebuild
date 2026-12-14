"use client";
import { motion } from "motion/react";

// The landing page's arrow-in-a-circle icon (the direction wheel, the
// timeframe cards). Every variant in the designs is this one drawing in other
// colours and directions: a filled circle, and a smaller disc over it with the
// arrow cut out, so the circle's colour shows through as the arrow. The circle
// looks the same at any angle, so turning the whole icon turns just the arrow.

export type ArrowColours = {
  // The outer circle, which is also the arrow's colour
  ring: string;
  disc: string;
};

const CIRCLE =
  "M19 0C29.4933 0 38 8.50658 38 19C38 29.4933 29.4933 38 19 38C8.50658 38 0 29.4933 0 19C0 8.50659 8.50659 0 19 0Z";
// The disc with the arrow cut out, pointing left at 0deg
const DISC =
  "M19 3.16667C10.2555 3.16667 3.16667 10.2555 3.16667 19C3.16667 27.7444 10.2555 34.8333 19 34.8333C27.7444 34.8333 34.8333 27.7444 34.8333 19C34.8333 10.2555 27.7444 3.16667 19 3.16667ZM16.2971 24.8696C16.9154 25.4879 17.918 25.4879 18.5362 24.8696C19.1545 24.2513 19.1545 23.2487 18.5362 22.6304L16.4892 20.5833H25.3333C26.2078 20.5833 26.9167 19.8745 26.9167 19C26.9167 18.1255 26.2078 17.4167 25.3333 17.4167H16.4892L18.5362 15.3696C19.1545 14.7513 19.1545 13.7487 18.5362 13.1304C17.918 12.5121 16.9154 12.5121 16.2971 13.1304L11.5471 17.8804C10.9288 18.4987 10.9288 19.5013 11.5471 20.1196L16.2971 24.8696Z";

export default function TrendArrow({
  rotate,
  colours,
  size = 38,
  x = 0,
  delay = 0,
}: {
  // Degrees clockwise from pointing left. Animated, so the arrow turns the
  // way the numbers go (e.g. 180 -> 360 is a clockwise half turn).
  rotate: number;
  colours: ArrowColours;
  // In px; the drawing scales to fit
  size?: number;
  // A sideways offset in px, or keyframes for a nudge
  x?: number | number[];
  // Seconds before a change starts animating
  delay?: number;
}) {
  // The turn overshoots a little and settles, like a compass needle; the
  // colours just fade
  const move = {
    rotate: { type: "spring" as const, duration: 0.7, bounce: 0.4, delay },
    x: { duration: 0.6, ease: "easeOut" as const, delay },
  };
  const fade = { duration: 0.35, ease: "easeOut" as const, delay };

  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      fill="none"
      viewBox="0 0 38 38"
      initial={false}
      animate={{ rotate, x }}
      transition={move}
    >
      <motion.path
        d={CIRCLE}
        initial={false}
        animate={{ fill: colours.ring }}
        transition={fade}
      />
      <motion.path
        d={DISC}
        fillRule="evenodd"
        clipRule="evenodd"
        initial={false}
        animate={{ fill: colours.disc }}
        transition={fade}
      />
    </motion.svg>
  );
}
