"use client";
import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { BaseIcon } from "@/lib/svgs/landing";
import { cn } from "@/lib/utils";
import type { Tone } from "./timeframe-row";

// Example prices for the landing page. `color` is the logo's main colour,
// which tints the ring round it (see tintRing).
export const PICKER_TOKENS: {
  symbol: string;
  name: string;
  image?: string;
  color?: string;
  price: number;
}[] = [
  // No image: drawn by BaseIcon, from the designs
  { symbol: "BASE", name: "Base", price: 20.3 },
  {
    symbol: "AAVE",
    name: "Aave",
    image: "/media/tokens/aave.png",
    color: "#9492FE",
    price: 312.48,
  },
  {
    symbol: "USDC",
    name: "USD Coin",
    image: "/media/tokens/usdc.png",
    color: "#3E73C4",
    price: 1,
  },
  {
    symbol: "GHO",
    name: "GHO",
    image: "/media/tokens/gho.png",
    color: "#28D358",
    price: 1,
  },
  {
    symbol: "USDT",
    name: "Tether",
    image: "/media/tokens/usdt.png",
    color: "#26A17B",
    price: 1,
  },
  {
    symbol: "LINK",
    name: "Chainlink",
    image: "/media/tokens/link.png",
    color: "#0847F7",
    price: 23.87,
  },
];
const TOKENS = PICKER_TOKENS;

// Strip geometry in px. Tokens shrink below MAX_ITEM on narrow cards.
const INSET = 8;
const PAD = 6;
const GAP = 6;
const MAX_ITEM = 32;
const TRIGGER = 26;
// The icon row's vertical centre in the card
const ROW_CENTRE = 120;
const glide = { type: "spring" as const, duration: 0.5, bounce: 0 };

// A logo's ring, by the rule Base's follows in the designs: on light cards a
// pale tint (about 20% of the colour on white, #2563EB -> #D3DEF8), on dark
// cards a deep shade (the colour at about 62%, #2563EB -> #0E3A9A).
const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toCss = (c: number[]) => `rgb(${c.map(Math.round).join(" ")})`;
const lightRing = (hex: string) =>
  toCss(rgb(hex).map((c) => 255 - (255 - c) * 0.2));
const darkRing = (hex: string) => toCss(rgb(hex).map((c) => c * 0.62));

// noShadow matches shadow's layers at zero so the two can animate
const TONES: Record<
  Tone,
  {
    strip: string;
    shadow: string;
    noShadow: string;
    selected: string;
    baseRing: string;
    // For logos without a colour
    logoRing: string;
    tintRing: (hex: string) => string;
  }
> = {
  light: {
    strip: "bg-white",
    shadow:
      "0 16px 32px -8px rgba(11,11,11,0.22), 0 0 0 1px rgba(11,11,11,0.04)",
    noShadow: "0 0px 0px 0px rgba(11,11,11,0), 0 0 0 0px rgba(11,11,11,0)",
    selected: "ring-[#0B0B0B14]",
    baseRing: "#D3DEF8",
    logoRing: "#E9E9EC",
    tintRing: lightRing,
  },
  dark: {
    strip: "bg-[#1C1C1C]",
    shadow:
      "0 16px 32px -8px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)",
    noShadow: "0 0px 0px 0px rgba(0,0,0,0), 0 0 0 0px rgba(255,255,255,0)",
    selected: "ring-[#FFFFFF26]",
    baseRing: "#0E3A9A",
    logoRing: "#2A2A2A",
    tintRing: darkRing,
  },
};

// The coin morphs into a strip of tokens across the card and back.
// Needs a positioned card.
export default function TokenPicker({
  selected,
  onSelect,
  tone = "light",
}: {
  selected: number;
  onSelect: (index: number) => void;
  tone?: Tone;
}) {
  const colours = TONES[tone];
  // Keeps two pickers' layout ids apart
  const group = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  // Measured on open
  const [layout, setLayout] = useState({
    width: 0,
    item: MAX_ITEM,
    origin: 0,
    left: 0,
    top: 0,
  });

  const show = () => {
    const button = trigger.current;
    const card = button?.offsetParent;
    if (!button || !card) return;
    const width = card.clientWidth - INSET * 2;
    const gaps = (TOKENS.length - 1) * GAP;
    setLayout({
      width,
      item: Math.min(MAX_ITEM, (width - PAD * 2 - gaps) / TOKENS.length),
      origin: button.offsetLeft + button.offsetWidth / 2 - INSET,
      left: button.offsetLeft,
      top: button.offsetTop,
    });
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  // Escape and outside clicks happen outside React's tree, so they're
  // subscribed here, and only while open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (strip.current?.contains(target)) return;
      if (trigger.current?.contains(target)) return;
      setOpen(false);
    };
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onPointer);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const token = TOKENS[selected];
  const { width, item, origin, left, top } = layout;
  const height = item + PAD * 2;
  const content = TOKENS.length * item + (TOKENS.length - 1) * GAP;
  const start = (width - content) / 2;
  const centre = (i: number) => start + i * (item + GAP) + item / 2;
  const box = {
    left: INSET,
    right: INSET,
    top: ROW_CENTRE - height / 2,
    height,
  };
  // The background morphs between these
  const coinBox = { left, top, width: TRIGGER, height: TRIGGER };
  const stripBox = { left: INSET, top: box.top, width, height };
  const id = (part: string) => `${group}-${part}`;
  const pick = (i: number) => {
    onSelect(i);
    close();
  };
  // Arrow-key focus, wrapping at the ends
  const step = (i: number, by: number) =>
    strip.current
      ?.querySelector<HTMLButtonElement>(
        `[data-index="${(i + by + TOKENS.length) % TOKENS.length}"]`,
      )
      ?.focus();

  return (
    <LayoutGroup id={group}>
      <button
        ref={trigger}
        type="button"
        onClick={() => (open ? close() : show())}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Token: ${token.name}. Change token`}
        // 44px touch area
        className="relative flex size-6.5 cursor-pointer rounded-full after:absolute after:-inset-2.25 after:content-['']"
      >
        {!open && (
          <motion.span
            layoutId={id(`coin-${selected}`)}
            transition={glide}
            // Above the strip and the rest of the row as it flies home
            className="relative z-20 flex"
          >
            <TokenIcon
              image={token.image}
              color={token.color}
              size={TRIGGER}
              colours={colours}
            />
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="strip-bg"
            // Real box animation, not layoutId: layoutId scales, and freezes
            // the shadow
            transition={glide}
            className={cn("absolute z-10 rounded-full", colours.strip)}
            initial={{ ...coinBox, boxShadow: colours.noShadow }}
            animate={{ ...stripBox, boxShadow: colours.shadow }}
            exit={{ ...coinBox, boxShadow: colours.noShadow }}
          />
        )}
      </AnimatePresence>

      <div
        ref={strip}
        role="listbox"
        aria-label="Tokens"
        aria-orientation="horizontal"
        className={cn("absolute z-10", !open && "pointer-events-none")}
        style={box}
      >
        {/* custom gives exiting tokens the new selection, so the picked one
            hides and the trigger's coin flies home from its spot */}
        <AnimatePresence custom={selected}>
          {open &&
            TOKENS.map((t, i) => (
              <Token
                key={t.symbol}
                index={i}
                item={item}
                left={centre(i) - item / 2}
                selected={i === selected}
                from={origin - centre(i)}
                layoutId={id(`coin-${i}`)}
                colours={colours}
                onPick={pick}
                onStep={step}
              />
            ))}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}

// Puts the keyboard on the current token when the strip opens
const focusOnMount = (el: HTMLButtonElement | null) =>
  el?.focus({ preventScroll: true });

function Token({
  index,
  item,
  left,
  selected,
  from,
  layoutId,
  colours,
  onPick,
  onStep,
}: {
  index: number;
  item: number;
  left: number;
  selected: boolean;
  // Offset to the trigger, where it fans from
  from: number;
  layoutId: string;
  colours: (typeof TONES)[Tone];
  onPick: (index: number) => void;
  onStep: (index: number, by: number) => void;
}) {
  const t = TOKENS[index];
  return (
    <motion.button
      type="button"
      role="option"
      data-index={index}
      aria-selected={selected}
      aria-label={t.name}
      ref={selected ? focusOnMount : undefined}
      onClick={() => onPick(index)}
      onKeyDown={(e) => {
        const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!by) return;
        e.preventDefault();
        onStep(index, by);
      }}
      // No CSS transform transition: it fights motion and stutters
      className={cn(
        "absolute flex rounded-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]",
        selected && cn("ring-2", colours.selected),
      )}
      style={{ left, top: PAD }}
      layoutId={layoutId}
      transition={glide}
      variants={{
        fanned: { x: from, opacity: 0 },
        shown: {
          x: 0,
          opacity: 1,
          transition: { x: glide, opacity: { duration: 0.2 } },
        },
        leave: (picked: number) =>
          picked === index
            ? { opacity: 0, transition: { duration: 0 } }
            : {
                x: from,
                opacity: 0,
                transition: {
                  x: { ...glide, duration: 0.35 },
                  opacity: { duration: 0.15 },
                },
              },
      }}
      // The selected one flies in by layoutId instead
      initial={selected ? false : "fanned"}
      animate="shown"
      exit="leave"
      whileHover={{ scale: 1.1 }}
    >
      <TokenIcon
        image={t.image}
        size={item}
        colours={colours}
        color={t.color}
      />
    </motion.button>
  );
}

// Logos get a ring to match Base's, tinted from the logo when it has a colour
function TokenIcon({
  image,
  size,
  colours,
  color,
}: {
  image?: string;
  size: number;
  colours: (typeof TONES)[Tone];
  color?: string;
}) {
  if (!image) return <BaseIcon size={size} ring={colours.baseRing} />;
  return (
    <span
      className="flex rounded-full"
      style={{
        padding: (size * 3) / 26,
        width: size,
        height: size,
        background: color ? colours.tintRing(color) : colours.logoRing,
      }}
    >
      <Image
        src={image}
        alt=""
        width={MAX_ITEM}
        height={MAX_ITEM}
        className="size-full rounded-full"
      />
    </span>
  );
}
