"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { WheelPauseIcon, WheelPlayIcon } from "@/lib/svgs/landing";
import { cn } from "@/lib/utils";
import TrendArrow, { type ArrowColours } from "./trend-arrow";

// Inactive arrows point right in lavender; the focused one turns and takes its
// colour. Rotations are degrees clockwise from pointing left.
const NEUTRAL = { rotate: 180, colours: { ring: "#A2A0F8", disc: "#7875F5" } };

// The app's bet types: Up/Down, Token vs Token, Over/Under. Labels max out
// the card at 48px ("Beat BTC" just fits at 1024px).
const GREEN = { ring: "#7EEB84", disc: "#CDFCCF" };
const RED = { ring: "#570020", disc: "#DB0052" };
const BLUE = { ring: "#B0C6F8", disc: "#2563EB" };
const OPTIONS: {
  label: string;
  rotate: number;
  colours: ArrowColours;
  nudge?: boolean;
}[] = [
  { label: "SOL up", rotate: 90, colours: GREEN },
  { label: "ETH dips", rotate: 270, colours: RED },
  // Already points right, so it lunges instead of turning
  { label: "Beat BTC", rotate: 180, colours: BLUE, nudge: true },
  { label: "Over $5k", rotate: 135, colours: GREEN },
  { label: "Under $1", rotate: 225, colours: RED },
];
const NUDGE = [0, 5, -1, 0];
// Lets the row reach the middle before the arrow turns
const SETTLE_DELAY = 0.25;

// Row height + gap
const STEP = 60;
const VISIBLE = 5;
const CENTRE = 2;
// By distance from the focused row
const OPACITY = [1, 0.7, 0.45];
const INTERVAL = 1800;

// The rows sit on a cylinder this big, so the curve stays subtle. Lower it,
// or the perspective, for a stronger curve.
const RADIUS = 300;
const PERSPECTIVE = 800;
// Degrees between rows, chosen so neighbours stay STEP apart on screen
const ANGLE = (Math.asin(STEP / RADIUS) * 180) / Math.PI;
// Positive tilts a row up and away
const tilt = (slot: number) => (CENTRE - slot) * ANGLE;

const mod = (n: number, m: number) => ((n % m) + m) % m;

// Section2's third card: bet options cycling through focus. Turns only while
// on screen; the corner button pauses it.
export default function DirectionWheel() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const [paused, setPaused] = useState(false);
  // Slot s shows option turn + s, so rows keep their keys as they move
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    if (!visible || paused) return;
    const id = setInterval(() => setTurn((t) => t + 1), INTERVAL);
    return () => clearInterval(id);
  }, [visible, paused]);

  // One extra row below to slide in
  const rows = Array.from({ length: VISIBLE + 1 }, (_, slot) => turn + slot);

  return (
    <div
      ref={ref}
      className="relative bg-[#9391F7] rounded-[30px] w-full h-81 overflow-hidden"
    >
      {/* Cards are narrower than the list just above lg */}
      <div
        aria-hidden
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-62.25 h-74 lg:max-[1120px]:scale-90"
        style={{ perspective: PERSPECTIVE }}
      >
        <AnimatePresence initial={false}>
          {rows.map((n) => {
            const slot = n - turn;
            const distance = Math.abs(slot - CENTRE);
            const option = OPTIONS[mod(n, OPTIONS.length)];
            const active = slot === CENTRE;
            return (
              <motion.div
                key={n}
                // Every row starts in the middle and is swung into place
                // around the cylinder's axis, RADIUS behind the card
                className="absolute inset-x-0 top-30 flex items-center gap-1.5 h-14"
                style={{ transformOrigin: `50% 50% -${RADIUS}px` }}
                initial={{ rotateX: tilt(VISIBLE), opacity: 0 }}
                animate={{
                  rotateX: tilt(slot),
                  opacity: slot < VISIBLE ? (OPACITY[distance] ?? 0) : 0,
                }}
                exit={{ rotateX: tilt(-1), opacity: 0 }}
                transition={{ type: "spring", duration: 0.6, bounce: 0.2 }}
              >
                <span className="shrink-0 flex">
                  <TrendArrow
                    rotate={active ? option.rotate : NEUTRAL.rotate}
                    colours={active ? option.colours : NEUTRAL.colours}
                    x={active && option.nudge ? NUDGE : 0}
                    delay={active ? SETTLE_DELAY : 0}
                  />
                </span>
                <span className="font-allo font-extrabold text-[48px] leading-14 tracking-[-0.2208px] text-[#FAFAFF] whitespace-nowrap">
                  {option.label}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <p className="sr-only">
        Bet on a price going up or down, going over or under a target, or one
        token beating another.
      </p>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play" : "Pause"}
        aria-pressed={paused}
        // 44px touch area. Paused, it turns white so the stopped state
        // stands out from the lavender card.
        className={cn(
          "absolute right-5 bottom-5 flex items-center justify-center size-7 rounded-[40px] bg-[#A2A0F8] text-[#7875F5] cursor-pointer transition-colors duration-200 after:absolute after:-inset-2 after:content-['']",
          paused && "bg-white",
        )}
      >
        {paused ? <WheelPlayIcon /> : <WheelPauseIcon />}
      </button>
    </div>
  );
}
