"use client";
import React, { useState } from "react";
import { TokenCard } from "../token-card";
import type { BetDirection } from "../token-card/bet-dialog";
import { DEMO_BET } from "@/lib/constants/bets";
import { cn } from "@/lib/utils";
import { CircleArrowIcon } from "@/lib/svgs";

export function Hero() {
  const [direction, setDirection] = useState<BetDirection>("up");

  return (
    // The padding keeps the hero off the screen edges until it's narrower than
    // the viewport, as with the nav
    <div className="px-4">
      <section
        className={cn(
          "intro-rise max-w-6xl w-full mx-auto py-12 sm:py-20 md:py-28 flex justify-center rounded-[32px] sm:rounded-[50px] relative overflow-hidden transition-none duration-500",
          direction === "up" ? "bg-[#6DCB72]" : "bg-[#FF3C83]",
        )}
      >
        {/* Smaller on phones so the pattern still reads as a pattern */}
        <div className="absolute top-6 left-6 flex flex-col gap-6 origin-top-left scale-80 sm:scale-100">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex gap-6"
              style={{ marginLeft: row % 2 === 1 ? -80 : 0 }}
            >
              {new Array(8).fill(0).map((_, i) => (
                <span
                  key={i}
                  className="intro-pop block shrink-0"
                  style={
                    {
                      // Grid position for the intro ripple (globals.css);
                      // odd rows are pulled half a step to the left
                      "--col": row % 2 === 1 ? i - 0.5 : i,
                      "--row": row,
                    } as React.CSSProperties
                  }
                >
                  <CircleArrowIcon
                    iconFill={direction === "down" ? "#FF2A6A" : undefined}
                    arrowFill={direction === "down" ? "#E51435" : undefined}
                    rotation={direction === "down" ? 180 : 0}
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
        {/* The card is a fixed 317px wide; on phones narrower than 360px it's
            scaled down to fit (the chart's pointer maths allows for it) */}
        <div className="relative z-3 max-[359px]:scale-[0.88]">
          {/* Its own wrapper, so the intro doesn't fight the scale above */}
          <div className="intro-settle">
            <TokenCard
              bet={DEMO_BET}
              variant="hero"
              onDirectionChange={setDirection}
            />
          </div>
        </div>

        <div className="absolute inset-0 pointer-none:">
          {/* <Webgl direction={direction} /> */}
        </div>
      </section>
    </div>
  );
}
