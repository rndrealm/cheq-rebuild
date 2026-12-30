"use client";

import { useState } from "react";
import { ParallaxBlock } from "@/components/home/parallax-block";
import { TOKEN_STICKERS } from "@/components/home/block-stickers";
import { TOKEN_SRC, Trophy } from "@/components/home/trophy/trophy";

// Section3's token block, with switches for the stickers' colours and folds

export default function ModelsDemoPage() {
  // Bumping the key remounts the model, replaying its intro
  const [run, setRun] = useState(0);
  const [complementary, setComplementary] = useState(true);
  const [folded, setFolded] = useState(true);
  const set =
    [complementary && "on-green", folded && "folded"]
      .filter(Boolean)
      .join("-") || undefined;

  return (
    <div className="min-h-dvh bg-[#0b0b0b] p-8 font-allo">
      <div className="mx-auto max-w-287.75">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-white">
            Token block with the trophy’s stickers
          </h1>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFolded((f) => !f)}
              className="cursor-pointer rounded-full bg-white/10 px-4 py-2 text-sm text-white"
            >
              {folded ? "Hide folds" : "Show folds"}
            </button>
            <button
              type="button"
              onClick={() => setComplementary((c) => !c)}
              className="cursor-pointer rounded-full bg-white/10 px-4 py-2 text-sm text-white"
            >
              {complementary
                ? "Show original colours"
                : "Show complementary colours"}
            </button>
            <button
              type="button"
              onClick={() => setRun((r) => r + 1)}
              className="cursor-pointer rounded-full bg-white px-4 py-2 text-sm text-[#111]"
            >
              Replay
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-start gap-8">
          {/* As in Section3 (263px wide at full width), with the stickers and
              the pointer parallax */}
          <ParallaxBlock
            stickers={TOKEN_STICKERS}
            set={set}
            color="#7EEB84"
            className="h-34 w-65.75 rounded-[30px]"
          >
            <Trophy key={run} src={TOKEN_SRC} />
          </ParallaxBlock>
        </div>
      </div>
    </div>
  );
}
