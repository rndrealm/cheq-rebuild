"use client";

import { cn } from "@/lib/utils";
import {
  easeInOut,
  motion,
  type MotionStyle,
  type MotionValue,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import React, { createContext, useContext, useRef } from "react";

// The ink's 0 -> 1 scroll progress, for inline elements that react to it
const ScrollInkProgress = createContext<MotionValue<number> | null>(null);
// The same, or null outside ScrollInk, for parts that only sometimes sit in it
export const useOptionalScrollInkProgress = () => useContext(ScrollInkProgress);
export const useScrollInkProgress = () => {
  const progress = useContext(ScrollInkProgress);
  if (!progress)
    throw new Error("useScrollInkProgress must be used inside ScrollInk");
  return progress;
};

// Ink colours come from the theme (--ink-faint/--ink-body/--ink-strong, see
// globals.css). Each word's 0..1 fill is passed as --ink and CSS mixes the colours,
// so the fill follows a theme switch, even mid-scroll.
const inkColor = (target: string) =>
  `color-mix(in srgb, var(${target}) calc(var(--ink) * 100%), var(--ink-faint))`;
const INK_BODY = inkColor("--ink-body");
const INK_STRONG = inkColor("--ink-strong");
// Progress runs 0 -> 1 from the block's top reaching 85% down the viewport
// (so the text is in view before it starts), to its bottom reaching 55%:
// about 650px of scrolling for Section1 on a laptop, so the ink comes in
// slowly. (Section1 sits high on the page, so it always scrolls that far.)
const SCROLL_OFFSET = ["start 0.85", "end 0.55"] as const;
// How much of the progress each word takes to ink in. Wide, so the fades of
// neighbouring words overlap (about half the text is mid-fade at once) and
// the colour washes along the line instead of flipping word by word.
const INK_SOFTNESS = 0.5;
// The ink trails the scroll a little and settles, instead of tracking every
// wheel tick: lower stiffness lags more
const INK_SPRING = { stiffness: 60, damping: 22, mass: 0.8 };
// Where word slot i of n inks in: the starts spread so the last ends at 1
const inkRange = (i: number, n: number): [number, number] => {
  const start = n > 1 ? (i / (n - 1)) * (1 - INK_SOFTNESS) : 0;
  return [start, start + INK_SOFTNESS];
};
// The range the end of the text inks in over, for what follows it (the ticket)
export const INK_END_RANGE: [number, number] = [1 - INK_SOFTNESS, 1];
// Not yet inked: greyscale and faded, to sit with the faint words around it
const GREY_FILTER = (grey: number) =>
  `grayscale(${grey}) opacity(${1 - grey * 0.5})`;

/**
 * Greyscale and faded until the ink reaches `range`, then in full colour, for
 * pictures in or after the text. Without a ScrollInk around it (or with
 * nothing to scroll against), it shows in colour.
 */
export const useInkGrey = (range: [number, number]) => {
  const progress = useOptionalScrollInkProgress();
  // Fully inked when there's no ScrollInk
  const inked = useMotionValue(1);
  return useTransform(
    progress ?? inked,
    range,
    [GREY_FILTER(1), GREY_FILTER(0)],
    {
      ease: easeInOut,
    },
  );
};

export type InkSegment =
  | { text: string; strong?: boolean }
  // Inline non-text content (e.g. an icon), shown as-is
  | { element: React.ReactNode };

const InkWord = ({
  progress,
  range,
  strong,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  strong?: boolean;
  children: string;
}) => {
  const ink = useTransform(progress, range, [0, 1], { ease: easeInOut });
  return (
    <motion.span
      className={cn(strong && "font-medium")}
      // Motion animates CSS variables, but MotionStyle doesn't type custom properties
      style={
        { "--ink": ink, color: strong ? INK_STRONG : INK_BODY } as MotionStyle
      }
    >
      {children}
    </motion.span>
  );
};

// Greys its children until the ink reaches `range` (see useInkGrey)
const InkGrey = ({
  range,
  children,
}: {
  range: [number, number];
  children: React.ReactNode;
}) => {
  const filter = useInkGrey(range);
  return <motion.span style={{ filter }}>{children}</motion.span>;
};

/**
 * Text that inks in word by word, in reading order, as it scrolls through the
 * viewport, each word's fade overlapping the next few. Inline elements (an
 * icon) go from grey to colour as the ink reaches them. Scrubbed, so it reverses on the way back up. Strong segments land on
 * --ink-strong, the rest on --ink-body. Only colour changes, so the text never reflows.
 */
export const ScrollInk = ({
  segments,
  className,
  children,
}: {
  segments: InkSegment[];
  className?: string;
  // Rendered after the text, un-inked
  children?: React.ReactNode;
}) => {
  // A block element: scroll progress is measured off its height
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: [...SCROLL_OFFSET],
  });
  const progress = useSpring(scrollYProgress, INK_SPRING);

  const wordCount = segments.reduce(
    (n, s) =>
      "text" in s ? n + s.text.split(/\s+/).filter(Boolean).length : n,
    0,
  );
  let wordIndex = 0;

  return (
    <ScrollInkProgress value={progress}>
      <div ref={ref} className={className}>
        <p className="inline">
          {segments.map((segment, s) => {
            if (!("text" in segment)) {
              // Inks in with the word slot it sits in
              return (
                <InkGrey key={s} range={inkRange(wordIndex, wordCount)}>
                  {segment.element}
                </InkGrey>
              );
            }
            // Keep the whitespace between words as plain text, so wrapping is unchanged
            return segment.text.split(/(\s+)/).map((part, p) => {
              if (!part.trim()) return part;
              const i = wordIndex++;
              return (
                <InkWord
                  key={`${s}-${p}`}
                  progress={progress}
                  range={inkRange(i, wordCount)}
                  strong={segment.strong}
                >
                  {part}
                </InkWord>
              );
            });
          })}
        </p>
        {children}
      </div>
    </ScrollInkProgress>
  );
};
