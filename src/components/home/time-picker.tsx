"use client";
import { useEffect, useRef, useState } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "motion/react";
import { TextMorph } from "torph/react";
import { ArcChevronIcon } from "@/lib/svgs/landing";
import { cn } from "@/lib/utils";
import type { Tone } from "./timeframe-row";

type Unit = "hours" | "minutes";
// Values are indices; minutes move in fives. page is Page Up/Down's jump.
const UNITS: Record<
  Unit,
  { count: number; step: number; page: number; label: string }
> = {
  hours: { count: 24, step: 1, page: 6, label: "Hours" },
  minutes: { count: 12, step: 5, page: 3, label: "Minutes" },
};

const rad = (deg: number) => (deg * Math.PI) / 180;
const mod = (n: number, m: number) => ((n % m) + m) % m;
// Signed distance round a loop of m, in [-m/2, m/2)
const wrap = (n: number, m: number) => mod(n + m / 2, m) - m / 2;

// Arc geometry in px and degrees: numbers sit STEP apart on a circle of
// RADIUS, the band (and its arrows) ends at ±END
const RADIUS = 160;
const STEP = 10;
const END = 42;
const BAND = 34;
// Drag distance per number
const SPACING = RADIUS * Math.sin(rad(STEP));
// The arc's box, with the top of the curve TOP px down
const TOP = BAND / 2 + 2;
const WIDTH = 2 * (RADIUS * Math.sin(rad(END)) + BAND / 2);
const HEIGHT = TOP + RADIUS * (1 - Math.cos(rad(END))) + BAND / 2 + 2;
// Numbers fade out by this distance from the top
const FADE = 3.6;
// ...and blur from BLUR_FROM numbers out, up to BLUR_MAX px at the fade
const BLUR_FROM = 1;
const BLUR_MAX = 1.6;
const point = (deg: number) => ({
  x: WIDTH / 2 + RADIUS * Math.sin(rad(deg)),
  y: TOP + RADIUS * (1 - Math.cos(rad(deg))),
});

const glide = { type: "spring" as const, duration: 0.45, bounce: 0 };

// Number colours are rgba so motion can blend them
const TONES: Record<
  Tone,
  {
    digits: string;
    band: string;
    shadow: string;
    number: string;
    current: string;
    arrow: string;
  }
> = {
  light: {
    digits: "text-[#0B0B0B99]",
    band: "#FFFFFF",
    shadow: "drop-shadow(0 12px 18px rgba(11,11,11,0.16))",
    number: "rgba(11,11,11,0.45)",
    current: "rgba(37,99,235,1)",
    arrow: "bg-[#F2F2F4] text-[#0B0B0B]",
  },
  dark: {
    digits: "text-[#E5E5E5]",
    band: "#1C1C1C",
    shadow: "drop-shadow(0 12px 18px rgba(0,0,0,0.6))",
    number: "rgba(229,229,229,0.45)",
    current: "rgba(255,255,255,1)",
    arrow: "bg-[#2A2A2A] text-[#E5E5E5]",
  },
};
type Colours = (typeof TONES)[Tone];

const label = (unit: Unit, value: number) =>
  String(value * UNITS[unit].step).padStart(2, "0");

// A timeframe card's 24h time. Tap the hours or minutes to open a looping
// arc of numbers above it; Up/Down on them steps without opening. Needs a
// positioned card.
export default function TimePicker({
  initial,
  tone = "light",
}: {
  // "HH:MM"
  initial: string;
  tone?: Tone;
}) {
  const colours = TONES[tone];
  const root = useRef<HTMLDivElement>(null);
  const buttons = useRef<Record<Unit, HTMLButtonElement | null>>({
    hours: null,
    minutes: null,
  });
  const [time, setTime] = useState(() => {
    const [h, m] = initial.split(":").map(Number);
    return { hours: h, minutes: Math.round(m / 5) % 12 };
  });
  const [open, setOpen] = useState<Unit | null>(null);

  // Outside clicks come from beyond React's tree
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(null);
    };
    addEventListener("pointerdown", onPointer);
    return () => removeEventListener("pointerdown", onPointer);
  }, [open]);

  const set = (unit: Unit, value: number) =>
    setTime((t) => ({ ...t, [unit]: mod(value, UNITS[unit].count) }));
  // refocus is off when Tab is already moving focus on
  const close = (refocus = true) => {
    if (open && refocus) buttons.current[open]?.focus();
    setOpen(null);
  };

  const digits = (unit: Unit) => {
    const text = label(unit, time[unit]);
    return (
      <motion.button
        ref={(el) => {
          buttons.current[unit] = el;
        }}
        type="button"
        onClick={() => setOpen((o) => (o === unit ? null : unit))}
        onKeyDown={(e) => {
          const by = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
          if (!by) return;
          e.preventDefault();
          set(unit, time[unit] + by);
        }}
        aria-label={`${UNITS[unit].label}: ${text}`}
        aria-expanded={open === unit}
        animate={{ opacity: open && open !== unit ? 0.35 : 1 }}
        className="relative flex h-14 cursor-pointer overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
      >
        {/* torph fades its digit slots top and bottom; a zero fade drops it */}
        <TextMorph className="tabular-nums [--torph-fade:0px]">
          {text}
        </TextMorph>
      </motion.button>
    );
  };

  return (
    <div ref={root}>
      <div
        className={cn(
          "flex items-center justify-center font-allo text-[4rem] font-extrabold leading-14 tracking-[-0.221px]",
          colours.digits,
        )}
      >
        {digits("hours")}
        <span aria-hidden>:</span>
        {digits("minutes")}
      </div>

      <AnimatePresence>
        {open && (
          <NumberArc
            key={open}
            unit={open}
            value={time[open]}
            colours={colours}
            onChange={(value) => set(open, value)}
            onPick={(value) => {
              set(open, value);
              close();
            }}
            onSwitch={setOpen}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const focusOnMount = (el: HTMLDivElement | null) =>
  el?.focus({ preventScroll: true });

function NumberArc({
  unit,
  value,
  colours,
  onChange,
  onPick,
  onSwitch,
  onClose,
}: {
  unit: Unit;
  value: number;
  colours: Colours;
  // While browsing (drag, arrows, keys)
  onChange: (value: number) => void;
  // A tapped number: select it and close
  onPick: (value: number) => void;
  onSwitch: (unit: Unit) => void;
  onClose: (refocus?: boolean) => void;
}) {
  const { count, step, page, label: name } = UNITS[unit];
  // Unbounded position along the loop; the value is it rounded, mod count
  const pos = useMotionValue(value);
  const last = useRef(value);
  // Where the running glide is headed, so quick arrow presses add up
  const target = useRef<number | null>(null);
  const controls = useRef<AnimationPlaybackControls | null>(null);
  const drag = useRef<{
    x: number;
    from: number;
    moved: boolean;
    tapped?: number;
  } | null>(null);

  useMotionValueEvent(pos, "change", (p) => {
    const v = mod(Math.round(p), count);
    if (v === last.current) return;
    last.current = v;
    onChange(v);
  });

  const glideTo = (to: number, velocity = 0) => {
    target.current = to;
    controls.current?.stop();
    controls.current = animate(pos, to, { ...glide, velocity });
  };
  const base = () => target.current ?? Math.round(pos.get());
  const stepBy = (by: number) => glideTo(base() + by);
  // The nearest way round to value
  const goTo = (value: number) =>
    glideTo(base() + Math.round(wrap(value - base(), count)));

  // Typed digits build a number for a second, so "2" then "1" is 21
  const typed = useRef({ text: "", at: 0 });
  const type = (digit: string) => {
    const now = performance.now();
    let text =
      now - typed.current.at < 1000 ? typed.current.text + digit : digit;
    if (Number(text) > (count - 1) * step) text = digit;
    typed.current = { text, at: now };
    goTo(Math.round(Number(text) / step) % count);
  };

  const release = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const p = pos.get();
    if (d.moved) {
      // Flicks carry on a few numbers
      const v = pos.getVelocity();
      glideTo(Math.round(p + Math.max(-4, Math.min(4, v * 0.1))), v);
    } else if (d.tapped !== undefined) {
      onPick(d.tapped);
    }
  };

  const a = point(-END);
  const b = point(END);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.92 }}
      transition={glide}
      className="absolute left-1/2 -top-7 z-30"
      style={{
        width: WIDTH,
        height: HEIGHT,
        marginLeft: -WIDTH / 2,
        transformOrigin: `${WIDTH / 2}px ${TOP}px`,
      }}
    >
      <svg
        width={WIDTH}
        height={HEIGHT}
        className="absolute inset-0 overflow-visible"
        style={{ filter: colours.shadow }}
        aria-hidden
      >
        <path
          d={`M ${a.x} ${a.y} A ${RADIUS} ${RADIUS} 0 0 1 ${b.x} ${b.y}`}
          fill="none"
          stroke={colours.band}
          strokeWidth={BAND}
          strokeLinecap="round"
        />
      </svg>

      <div
        ref={focusOnMount}
        role="spinbutton"
        tabIndex={0}
        aria-label={name}
        aria-valuemin={0}
        aria-valuemax={(count - 1) * step}
        aria-valuenow={value * step}
        aria-valuetext={label(unit, value)}
        onKeyDown={(e) => {
          const { key, shiftKey } = e;
          if (key === "Tab") {
            // Hours and minutes Tab between each other; Tab past the
            // minutes carries on out, Shift+Tab before the hours goes back
            // to the digits
            if (unit === "hours" && !shiftKey) onSwitch("minutes");
            else if (unit === "minutes" && shiftKey) onSwitch("hours");
            else if (shiftKey) onClose();
            else return onClose(false);
            return e.preventDefault();
          }
          const moves: Record<string, number> = {
            ArrowRight: 1,
            ArrowUp: 1,
            ArrowLeft: -1,
            ArrowDown: -1,
            PageUp: page,
            PageDown: -page,
          };
          if (key in moves) stepBy(moves[key]);
          else if (key === "Home") goTo(0);
          else if (key === "End") goTo(count - 1);
          else if (/^\d$/.test(key)) type(key);
          else if (key === "Escape" || key === "Enter") onClose();
          else return;
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          controls.current?.stop();
          target.current = null;
          e.currentTarget.setPointerCapture(e.pointerId);
          const k = (e.target as HTMLElement).closest<HTMLElement>("[data-k]")
            ?.dataset.k;
          drag.current = {
            x: e.clientX,
            from: pos.get(),
            moved: false,
            tapped: k === undefined ? undefined : Number(k),
          };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 4) d.moved = true;
          // Dragging right brings lower numbers in from the left
          if (d.moved) pos.set(d.from - dx / SPACING);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        className="absolute inset-0 cursor-grab touch-none rounded-full outline-none active:cursor-grabbing"
      >
        {Array.from({ length: count }, (_, k) => (
          <ArcNumber
            key={k}
            k={k}
            count={count}
            pos={pos}
            text={label(unit, k)}
            colours={colours}
          />
        ))}
      </div>

      {[-1, 1].map((by) => {
        const p = point(by * END);
        return (
          <motion.button
            key={by}
            type="button"
            // Keyboard users have the arrow keys; keep focus on the spinbutton
            tabIndex={-1}
            aria-label={by < 0 ? "Previous" : "Next"}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => stepBy(by)}
            // whileTap, not :active: the cancelled mousedown can stop :active
            // from applying
            whileTap={{ scale: 0.92 }}
            transition={{ type: "spring", duration: 0.2, bounce: 0 }}
            className={cn(
              "absolute flex size-6.5 cursor-pointer items-center justify-center rounded-full",
              colours.arrow,
            )}
            style={{ left: p.x - 13, top: p.y - 13 }}
          >
            <span className={cn("flex", by > 0 && "rotate-180")}>
              <ArcChevronIcon />
            </span>
          </motion.button>
        );
      })}
    </motion.div>
  );
}

function ArcNumber({
  k,
  count,
  pos,
  text,
  colours,
}: {
  k: number;
  count: number;
  pos: MotionValue<number>;
  text: string;
  colours: Colours;
}) {
  // Distance from the top of the arc, in numbers
  const d = useTransform(pos, (p) => wrap(k - p, count));
  const x = useTransform(d, (d) => RADIUS * Math.sin(rad(d * STEP)));
  const y = useTransform(d, (d) => RADIUS * (1 - Math.cos(rad(d * STEP))));
  const rotate = useTransform(d, (d) => d * STEP);
  const opacity = useTransform(d, (d) => Math.max(0, 1 - (d / FADE) ** 2));
  // A progressive blur towards the arc's ends
  const filter = useTransform(d, (d) => {
    const t = Math.max(0, Math.abs(d) - BLUR_FROM) / (FADE - BLUR_FROM);
    return `blur(${(Math.min(1, t) * BLUR_MAX).toFixed(2)}px)`;
  });
  // Hidden ones mustn't catch clicks below the arc
  const visibility = useTransform(d, (d) =>
    Math.abs(d) < FADE ? "visible" : "hidden",
  );
  const scale = useTransform(d, [-1, 0, 1], [1, 1.3, 1]);
  const color = useTransform(
    d,
    [-1, 0, 1],
    [colours.number, colours.current, colours.number],
  );
  return (
    <motion.span
      data-k={k}
      className="absolute flex h-6 w-8 select-none items-center justify-center font-allo text-[13px] font-bold tabular-nums"
      style={{
        left: WIDTH / 2 - 16,
        top: TOP - 12,
        x,
        y,
        rotate,
        opacity,
        filter,
        visibility,
        scale,
        color,
      }}
    >
      {text}
    </motion.span>
  );
}
