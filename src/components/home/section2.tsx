import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import LandingVideo from "./landing-video";
import DirectionWheel from "./direction-wheel";
import TimeframeRow from "./timeframe-row";
import TimePicker from "./time-picker";
import { ModelCycle } from "./trophy/model-cycle";
import { RIVAL_COLORS, RIVAL_SRCS } from "./trophy/trophy";

// The versus: a new matchup every VERSUS_TURN seconds. The bottom runs two
// models ahead of the top (shift 2), so the two never match and every model
// takes a turn in each block.
const VERSUS_TURN = 5;

// Stickers from the designer's three sheets, cut out with the sheets' baked-in
// drop shadow removed, plus three later ones (trophy, campeones, the-goat). Scattered over the whole block, some
// behind the model and some partly off the edge, tilted. Each is its own image
// so they can animate separately.
type StickerSpot = {
  name: string;
  width: number;
  height: number;
  className: string;
};
const TOP_STICKERS: StickerSpot[] = [
  { name: "skill-over-luck", width: 210, height: 240, className: "-left-2 -top-3 w-14 -rotate-12" },
  { name: "bolt", width: 121, height: 240, className: "left-[26%] top-[46%] w-6 -rotate-12" },
  { name: "plus-100-xp", width: 225, height: 240, className: "left-[14%] -bottom-3 w-11 rotate-8" },
  { name: "locked-in", width: 232, height: 240, className: "left-[52%] bottom-[8%] w-10 -rotate-6" },
  { name: "press-start", width: 240, height: 77, className: "right-[16%] top-[14%] w-15 rotate-10" },
  { name: "top-tier", width: 238, height: 240, className: "-right-2 bottom-[6%] w-13 rotate-12" },
  { name: "trophy", width: 112, height: 118, className: "left-[4%] top-[44%] w-9 rotate-6" },
  { name: "campeones", width: 304, height: 77, className: "right-[3%] top-[42%] w-20 rotate-6" },
];
const BOTTOM_STICKERS: StickerSpot[] = [
  { name: "champions-only", width: 240, height: 240, className: "-left-3 top-3 w-13 -rotate-6" },
  { name: "grid-ball", width: 235, height: 240, className: "left-[30%] top-[12%] w-9 rotate-12" },
  { name: "play-nice", width: 240, height: 236, className: "left-[48%] top-[38%] w-11 rotate-10" },
  { name: "one-more-round", width: 240, height: 240, className: "right-[24%] -bottom-2 w-11 -rotate-6" },
  { name: "gg", width: 240, height: 229, className: "-right-2 -bottom-4 w-12 rotate-12" },
  { name: "the-goat", width: 205, height: 157, className: "left-[5%] top-[50%] w-14 -rotate-8" },
];

// Over the block's background and under its model
function Stickers({ stickers }: { stickers: StickerSpot[] }) {
  return stickers.map((s) => (
    <Image
      key={s.name}
      src={`/media/stickers/${s.name}.webp`}
      alt=""
      width={s.width}
      height={s.height}
      // Already small WebPs: nothing for the optimiser to do
      unoptimized
      className={cn(
        "absolute h-auto pointer-events-none select-none",
        s.className,
      )}
    />
  ));
}

const Section2 = () => {
  return (
    // The padding keeps the cards off the screen edges until they're narrower
    // than the viewport
    <section className="px-4 sm:px-6 mt-18 mb-24 sm:mb-32 lg:mb-63 font-monument">
      {/* For screen reader navigation; each card's caption is a heading under it */}
      <h2 className="sr-only">How Cheq works</h2>
      {/* Phones: a swipeable row; each card is 85% wide so the next one peeks
          in, and the row runs to the screen edges (the negative margin undoes
          the section's padding, scroll-px keeps snapped cards aligned with it).
          The scroll row clips, so pt/-mt leaves room for the time arc above
          the cards. From sm, a grid where cards fill their column: two columns, then four
          from lg (273px each at full width, as designed). */}
      <div className="max-w-287.75 flex items-center gap-5 pt-10 -mt-10 sm:pt-0 sm:mt-0 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 scroll-px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden *:w-[85%] *:shrink-0 *:snap-start sm:mx-auto sm:px-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:*:w-auto lg:grid-cols-4">
        <div>
          {/* Black, to match the clip's own background */}
          <div className="bg-black rounded-[30px] w-full h-81 overflow-hidden">
            <LandingVideo
              src="/media/landing/cheq-coins.mp4"
              poster="/media/landing/cheq-coins-poster.jpg"
            />
          </div>
          <h3 className="pt-2 leading-5.25 text-sm font-allo tracking-[-0.064px] max-w-47.5">
            Select from over 2000+ tokens and coins
          </h3>
        </div>

        <div>
          <div className="flex flex-col gap-5">
            {/* A versus: each block holds all five rivals and shows a new
                matchup every few seconds, the bottom answering just after
                the top */}
            <div className="bg-[#0B0B0B05] rounded-[30px] w-full h-38 overflow-hidden">
              <ModelCycle
                srcs={RIVAL_SRCS}
                colors={RIVAL_COLORS}
                group="versus"
                interval={VERSUS_TURN}
                label="A rival: football helmet, racing helmet, sword, Cheq head or ledger"
              >
                <Stickers stickers={TOP_STICKERS} />
              </ModelCycle>
            </div>
            <div className="bg-[#0B0B0B05] rounded-[30px] w-full h-38 overflow-hidden">
              <ModelCycle
                srcs={RIVAL_SRCS}
                colors={RIVAL_COLORS}
                group="versus"
                interval={VERSUS_TURN}
                offset={0.3}
                shift={2}
                label="The other rival"
              >
                <Stickers stickers={BOTTOM_STICKERS} />
              </ModelCycle>
            </div>
          </div>
          <h3 className="pt-2 leading-5.25 text-sm font-allo tracking-[-0.064px] max-w-47.5">
            Go against rivals, friends, select a pair and play.
          </h3>
        </div>

        <div>
          <DirectionWheel />
          <h3 className="pt-2 leading-5.25 text-sm font-allo tracking-[-0.064px] max-w-47.5">
            A range of categories to pick from against your friends
          </h3>
        </div>

        <div>
          <div className="flex flex-col gap-5">
            <div className="relative bg-[#0B0B0B08] rounded-[30px] w-full h-38 pt-8 pb-4">
              <TimePicker initial="19:00" />
              <TimeframeRow />
            </div>
            <div className="relative bg-[#0B0B0B] rounded-[30px] w-full h-38 pt-8 pb-4">
              <TimePicker initial="20:30" tone="dark" />
              <TimeframeRow tone="dark" trend="down" />
            </div>
          </div>
          <h3 className="pt-2 leading-5.25 text-sm font-allo tracking-[-0.064px] max-w-47.5">
            Fully customisable timeframes that work for you
          </h3>
        </div>
      </div>
    </section>
  );
};

export default Section2;
