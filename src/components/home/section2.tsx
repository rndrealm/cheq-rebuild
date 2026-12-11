import {
  BaseIcon,
  BaseLandingIcon2,
  DownTrendIcon,
  LandingPillIcon,
  LandingPillIcon2,
  LeftTrendIcon,
} from "@/lib/svgs/landing";
import React from "react";

const Section2 = () => {
  return (
    // The padding keeps the cards off the screen edges until they're narrower
    // than the viewport
    <section className="px-4 sm:px-6 mt-18 mb-24 sm:mb-32 lg:mb-63 font-monument">
      {/* Phones: a swipeable row; each card is 85% wide so the next one peeks
          in, and the row runs to the screen edges (the negative margin undoes
          the section's padding, scroll-px keeps snapped cards aligned with it).
          From sm, a grid where cards fill their column: two columns, then four
          from lg (273px each at full width, as designed). */}
      <div className="max-w-287.75 flex items-center gap-5 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 scroll-px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden *:w-[85%] *:shrink-0 *:snap-start sm:mx-auto sm:px-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:*:w-auto lg:grid-cols-4">
        <div>
          <div className="bg-[#0B0B0B05] rounded-[30px] w-full h-81" />
          <p className="pt-2 leading-5.25 text-sm font-allo tracking-[-0.064px] max-w-47.5">
            Select from over 2000+ tokens and coins
          </p>
        </div>

        <div>
          <div className="flex flex-col gap-5">
            <div className="bg-[#0B0B0B05] rounded-[30px] w-full h-38" />
            <div className="bg-[#0B0B0B05] rounded-[30px] w-full h-38" />
          </div>
          <p className="pt-2 leading-5.25 text-sm font-allo tracking-[-0.064px] max-w-47.5">
            Go against rivals, friends, select a pair and play.
          </p>
        </div>

        <div>
          <div className="bg-[#0B0B0B05] rounded-[30px] w-full h-81" />
          <p className="pt-2 leading-5.25 text-sm font-allo tracking-[-0.064px] max-w-47.5">
            A range of categories to pick from against your friends
          </p>
        </div>

        <div>
          <div className="flex flex-col gap-5">
            <div className="bg-[#0B0B0B08] rounded-[30px] w-full h-38 pt-8 pb-4">
              <p className="text-[4rem] text-[#0B0B0B99] font-allo font-extrabold text-center leading-14 tracking-[-0.221px]">
                19:00{" "}
                <span className="text-xs font-semibold text-[#0B0B0B66]">
                  CAT
                </span>
              </p>
              <div className="flex items-center justify-center gap-1 pt-4">
                <BaseIcon />
                <LeftTrendIcon />
                <LandingPillIcon />
              </div>
            </div>
            <div className="bg-[#0B0B0B] rounded-[30px] w-full h-38 pt-8 pb-4">
              <p className="text-[4rem] text-[#E5E5E5] font-allo font-extrabold text-center leading-14 tracking-[-0.221px]">
                20:30
              </p>
              <div className="flex items-center justify-center gap-1 pt-4">
                <BaseLandingIcon2 />
                <DownTrendIcon />
                <LandingPillIcon2 />
              </div>
            </div>
          </div>
          <p className="pt-2 leading-5.25 text-sm font-allo tracking-[-0.064px] max-w-47.5">
            Fully customisable timeframes that work for you
          </p>
        </div>
      </div>
    </section>
  );
};

export default Section2;
