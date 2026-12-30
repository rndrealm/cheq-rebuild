import React from "react";
import { AT_SRC, SHIELD_SRC, Trophy, WREATH_SRC } from "./trophy/trophy";
import { ParallaxBlock } from "./parallax-block";
import { AT_STICKER_SET, AT_STICKERS } from "./block-stickers";

const Leaderboard = () => {
  return (
    // The padding keeps the content off the screen edges until it's narrower
    // than the viewport
    <section className="px-4 sm:px-6">
      {/* From xl, the heading sits beside the cards, staggered with the first
          column. Below that the heading is on top and the offsets go, so the
          cards keep enough width. */}
      <div className="max-w-287.75 mx-auto mt-16 mb-16 sm:mt-24 sm:mb-20 lg:mt-45.25 lg:mb-24.5 font-monument flex flex-col gap-10 xl:flex-row xl:gap-0">
        <h2 className="font-allo font-semibold text-[2rem] text-[#111] leading-10 tracking-[-0.064px] xl:flex-1 xl:mt-42.75">
          Leaderboards and Privacy
        </h2>

        {/* Below md, a swipeable row like Section2's: each column is 85% wide
            so the next one peeks in, and the row runs to the screen edges (the
            negative margin undoes the section's padding). From md, three
            columns filling the space; from xl the cards take a fixed 829px, as
            designed (263px columns), and the heading the rest. */}
        <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 scroll-px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden *:w-[85%] *:shrink-0 *:snap-start md:mx-0 md:px-0 md:grid md:grid-cols-3 md:overflow-visible md:*:w-auto xl:w-207.25 xl:shrink-0">
          <div className="xl:mt-42.75">
            {/* overflow-hidden keeps the trophy's spin inside the card */}
            <div className="bg-[#0B0B0B05] rounded-[30px] w-full h-80.75 overflow-hidden">
              <Trophy />
            </div>
            <p className="bg-[#0B0B0B08] mt-5 p-6 rounded-[30px] text-[#474747] text-sm leading-5.25 tracking-[-0.064px] w-full font-medium">
              Three boards to climb: top rated, sharpest calls and hottest
              streak. Every wager you win moves you up.
            </p>
          </div>
          <div>
            <div className="bg-[#0B0B0B05] rounded-[30px] w-full h-80.75 overflow-hidden">
              {/* Slower than the trophy beside it, whose wobble is much the same */}
              <Trophy src={SHIELD_SRC} speed={0.7} />
            </div>
            {/* The boards rank people by @username and record. Keep this true
                if they ever show more (see convex/leaderboards.ts). */}
            <p className="bg-[#0B0B0B08] mt-5 p-6 rounded-[30px] text-[#474747] text-sm leading-5.25 tracking-[-0.064px] w-full font-medium">
              Your friends see your @username and your record, nothing more.
              Talk trash all week without putting your name on it.
            </p>
          </div>
          {/* In the swipeable row the two cards share the column's height, so
              it lines up with the others whatever their text wraps to */}
          <div className="flex flex-col gap-5">
            <div className="bg-[#0B0B0B05] rounded-[30px] w-full h-53.75 max-md:flex-1 overflow-hidden">
              <Trophy src={WREATH_SRC} />
            </div>
            {/* The @ over the team's username stickers; both follow the
                pointer at different depths. Dark, like Section3's #111111
                card. */}
            <ParallaxBlock
              stickers={AT_STICKERS}
              set={AT_STICKER_SET}
              color="#111111"
              glow={0.12}
              className="rounded-[30px] w-full h-53.75 max-md:flex-1"
            >
              <Trophy src={AT_SRC} />
            </ParallaxBlock>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Leaderboard;
