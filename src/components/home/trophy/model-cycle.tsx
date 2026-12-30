"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Several models in one canvas, swapped on a clock shared by every
 * ModelCycle with the same `group` (see cycle-embed.js). Fills its parent.
 * Like Trophy, three.js and the models only load as it nears the screen, and
 * without WebGL the block shows empty.
 */
export function ModelCycle({
  srcs,
  group,
  interval,
  offset,
  shift = 0,
  padding,
  label,
  colors,
  onShow,
  className,
  children,
}: {
  srcs: readonly string[];
  group: string;
  /** Seconds per turn */
  interval: number;
  /** Seconds this one lags the group's turns */
  offset?: number;
  /** Each turn shows srcs[(turn + shift) % srcs.length]; give each block in a
      group a different shift so they never show the same model */
  shift?: number;
  padding?: number;
  label: string;
  /** A background per model, matching srcs; it fades as the models swap */
  colors?: readonly string[];
  /** Told the index of each model as it comes in, for a background drawn
      elsewhere (e.g. under a ParallaxBlock's stickers) */
  onShow?: (index: number) => void;
  className?: string;
  /** Drawn over the background and under the models (e.g. stickers) */
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // The first turn shows srcs[shift]
  const [shown, setShown] = useState(shift % srcs.length);
  const near = useInView(ref, { once: true, margin: "200px 0px" });
  // Read when a model comes in, so a new callback doesn't remount the canvas
  const onShowRef = useRef(onShow);
  useEffect(() => {
    onShowRef.current = onShow;
  });

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    let cycle: { destroy: () => void; ready: Promise<unknown> } | undefined;
    void import("./cycle-embed").then(({ mountCycle }) => {
      if (cancelled || !ref.current) return;
      try {
        cycle = mountCycle(ref.current, {
          srcs,
          group,
          interval,
          offset,
          pick: (turn: number) => (turn + shift) % srcs.length,
          padding,
          label,
          onShow: (index: number) => {
            setShown(index);
            onShowRef.current?.(index);
          },
        });
        cycle.ready.catch(() => {});
      } catch {
        // Only the embed's canvas: the children are React's
        ref.current?.querySelector("canvas")?.remove();
      }
    });
    return () => {
      cancelled = true;
      cycle?.destroy();
    };
  }, [near, srcs, group, interval, offset, shift, padding, label]);

  return (
    <div
      ref={ref}
      style={colors ? { backgroundColor: colors[shown] } : undefined}
      className={cn(
        // The canvas positioned and raised, so the models paint over the
        // children (absolutely positioned stickers) even when React inserts a
        // sticker after the canvas
        "relative size-full transition-colors duration-500 [&>canvas]:relative [&>canvas]:z-1",
        className,
      )}
    >
      {children}
    </div>
  );
}
