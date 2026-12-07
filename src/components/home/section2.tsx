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
    <section className="max-w-287.75 mx-auto mt-18 mb-63 font-monument">
      <div className="flex items-center gap-5">
        <div>
          <div className="bg-[#0B0B0B05] rounded-[30px] w-68.25 h-81" />
          <p className="pt-2 leading-5.25 text-sm font-allo tracking-[-0.064px] max-w-47.5">
            Select from over 2000+ tokens and coins
          </p>
        </div>

        <div>
          <div className="flex flex-col gap-5">
            <div className="bg-[#0B0B0B05] rounded-[30px] w-68.25 h-38" />
            <div className="bg-[#0B0B0B05] rounded-[30px] w-68.25 h-38" />
          </div>
          <p className="pt-2 leading-5.25 text-sm font-allo tracking-[-0.064px] max-w-47.5">
            Go against rivals, friends, select a pair and play.
          </p>
        </div>

        <div>
          <div className="bg-[#0B0B0B05] rounded-[30px] w-68.25 h-81" />
          <p className="pt-2 leading-5.25 text-sm font-allo tracking-[-0.064px] max-w-47.5">
            A range of categories to pick from against your friends
          </p>
        </div>

        <div>
          <div className="flex flex-col gap-5">
            <div className="bg-[#0B0B0B08] rounded-[30px] w-68.25 h-38 pt-8 pb-4">
              <h2 className="text-[4rem] text-[#0B0B0B99] font-allo font-extrabold text-center leading-14 tracking-[-0.221px]">
                19:00{" "}
                <span className="text-xs font-semibold text-[#0B0B0B66]">
                  CAT
                </span>
              </h2>
              <div className="flex items-center justify-center gap-1 pt-4">
                <BaseIcon />
                <LeftTrendIcon />
                <LandingPillIcon />
              </div>
            </div>
            <div className="bg-[#0B0B0B] rounded-[30px] w-68.25 h-38 pt-8 pb-4">
              <h2 className="text-[4rem] text-[#E5E5E5] font-allo font-extrabold text-center leading-14 tracking-[-0.221px]">
                20:30
              </h2>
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
