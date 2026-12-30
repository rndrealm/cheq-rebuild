import React from "react";
import LandingVideo from "./landing-video";
import DirectionWheel from "./direction-wheel";
import TimeframeRow from "./timeframe-row";
import TimePicker from "./time-picker";
import { VersusBlock } from "./versus-block";
import {
  VERSUS_BOTTOM_STICKERS,
  VERSUS_STICKER_SET,
  VERSUS_TOP_STICKERS,
} from "./block-stickers";
import { RIVAL_COLORS, RIVAL_SRCS } from "./trophy/trophy";

// The versus: a new matchup every VERSUS_TURN seconds. The bottom runs two
// models ahead of the top (shift 2), so the two never match and every model
// takes a turn in each block.
const VERSUS_TURN = 5;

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
            <VersusBlock
              srcs={RIVAL_SRCS}
              colors={RIVAL_COLORS}
              interval={VERSUS_TURN}
              label="A rival: football helmet, racing helmet, sword, Cheq head or ledger"
              stickers={VERSUS_TOP_STICKERS}
              set={VERSUS_STICKER_SET}
              className="rounded-[30px] w-full h-38"
            />
            <VersusBlock
              srcs={RIVAL_SRCS}
              colors={RIVAL_COLORS}
              interval={VERSUS_TURN}
              offset={0.3}
              shift={2}
              label="The other rival"
              stickers={VERSUS_BOTTOM_STICKERS}
              set={VERSUS_STICKER_SET}
              className="rounded-[30px] w-full h-38"
            />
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
