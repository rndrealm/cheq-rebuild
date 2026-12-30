"use client";

import { useState } from "react";
import type { StickerSpot } from "./parallax-block";
import { ParallaxBlock } from "./parallax-block";
import { ModelCycle } from "./trophy/model-cycle";

/**
 * One of Section2's versus blocks: a ModelCycle over stickers, all following
 * the pointer like the token block. The background takes the colour of the
 * rival on show.
 */
export function VersusBlock({
  srcs,
  colors,
  interval,
  offset,
  shift = 0,
  label,
  stickers,
  set,
  className,
}: {
  srcs: readonly string[];
  colors: readonly string[];
  interval: number;
  offset?: number;
  shift?: number;
  label: string;
  stickers: StickerSpot[];
  set?: string;
  className?: string;
}) {
  // The first turn shows srcs[shift], as in ModelCycle
  const [shown, setShown] = useState(shift % srcs.length);
  return (
    <ParallaxBlock
      stickers={stickers}
      set={set}
      color={colors[shown]}
      className={className}
    >
      <ModelCycle
        srcs={srcs}
        group="versus"
        interval={interval}
        offset={offset}
        shift={shift}
        label={label}
        onShow={setShown}
      />
    </ParallaxBlock>
  );
}
