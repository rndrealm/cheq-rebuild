"use client";
import React, { useState } from "react";
import LearnSheet from "./learn-sheet";
import { MONEY_SRC, TOKEN_SRC, Trophy, USDC_SRC } from "./trophy/trophy";
import { AnimatePresence } from "motion/react";
import { ParallaxBlock } from "./parallax-block";
import { TOKEN_STICKER_SET, TOKEN_STICKERS } from "./block-stickers";

// The money and USDC take turns: both clips (4.8s) drop their pieces in, rest,
// and from 3.4s drop them out of the card. The coins start falling in as the
// money falls out, then the money returns as the coins leave, every 6.8s.
// Module-level so the objects keep their identity between renders.
const CASH_TURN = 3.4;
const MONEY_SEQUENCE = {
  group: "credits-cash",
  offset: 0,
  cycle: CASH_TURN * 2,
};
const USDC_SEQUENCE = {
  group: "credits-cash",
  offset: CASH_TURN,
  cycle: CASH_TURN * 2,
};
// With reduced motion, both show their resting pile
const CASH_STILL_AT = 3;
// Both drawn a little bigger than the embed's default fit (1)
const CASH_PADDING = 0.8;

const Section3 = () => {
  const [openLearnMore, setOpenLearnMore] = useState(false);
  return (
    <>
      {/* The padding keeps the content off the screen edges until it's
          narrower than the viewport */}
      <section className="bg-[#0B0B0B] px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28 lg:pt-30.5 lg:pb-35 font-monument">
        {/* From xl, the heading sits beside the cards, which start lower down.
            Below that the heading is on top, so the cards keep enough width
            for their text. */}
        <div className="max-w-287.75 mx-auto flex flex-col gap-10 xl:flex-row xl:gap-4.5">
          <div className="max-w-76.25 xl:shrink-0">
            <h2 className="text-white/60 font-monument text-[2rem] leading-10 tracking-[-0.768px]">
              <span className="text-white font-semibold font-allo">
                Credits
              </span>{" "}
              based system, fully swappable for{" "}
              <span className="text-white font-semibold font-allo">$USD.</span>
            </h2>
            <button
              type="button"
              aria-haspopup="dialog"
              className="bg-white/6 rounded-[40px] h-9 text-caption font-medium text-white/70 px-4 mt-6 cursor-pointer"
              onClick={() => setOpenLearnMore(!openLearnMore)}
            >
              Learn More
            </button>
          </div>
          {/* Below md, a swipeable row like Section2's: each column is 85% wide
              so the next one peeks in, and the row runs to the screen edges
              (the negative margin undoes the section's padding). From md, three
              columns filling the space; 263px each at full width, as designed. */}
          <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 scroll-px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden *:w-[85%] *:shrink-0 *:snap-start md:mx-0 md:px-0 md:grid md:grid-cols-3 md:overflow-visible md:*:w-auto xl:flex-1 xl:mt-45">
            <div className="flex flex-col gap-5">
              {/* The trophy fills what's left under "1=$1"; overflow-hidden
                  keeps its spin inside the card */}
              <div className="w-full h-34 bg-white/4 rounded-[30px] flex-1 flex flex-col overflow-hidden">
                <p className="font-allo text-white/50 font-extrabold text-[4rem] text-center leading-14 tracking-[-0.221px] pt-14.5">
                  1=$1
                </p>
                <Trophy className="flex-1 min-h-0" />
              </div>
              {/* A minimum height, so the text can't spill out when the card is
                  narrower */}
              <div className="w-full min-h-26.75 bg-[#111111] rounded-[30px] flex items-center justify-center px-6 py-4">
                <p className="text-[#EDEDED] text-sm font-allo leading-5.25 tracking-[-0.064px]">
                  1 Credit is the equivalent of 1 dollar and that’s just how we
                  built this particular app.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-5">
              {/* The coin over the trophy's stickers; both follow the pointer
                  at different depths */}
              <ParallaxBlock
                stickers={TOKEN_STICKERS}
                set={TOKEN_STICKER_SET}
                color="#7EEB84"
                className="w-full h-34 rounded-[30px]"
              >
                <Trophy src={TOKEN_SRC} />
              </ParallaxBlock>
              {/* Backgrounds: a light shade of the model's core colour, 18% of
                  it on white (money: bill green #039256; USDC: coin blue
                  #2675CA, both from the GLBs) */}
              <div className="w-full h-34 bg-[#D2EBE1] rounded-[30px] overflow-hidden">
                <Trophy
                  src={MONEY_SRC}
                  sequence={MONEY_SEQUENCE}
                  stillAt={CASH_STILL_AT}
                  padding={CASH_PADDING}
                />
              </div>
              <div className="w-full h-34 bg-[#D8E6F6] rounded-[30px] overflow-hidden">
                <Trophy
                  src={USDC_SRC}
                  sequence={USDC_SEQUENCE}
                  stillAt={CASH_STILL_AT}
                  padding={CASH_PADDING}
                />
              </div>
            </div>
            {/* No set height: the row and the grid both stretch it to the tallest
                column (h-full blocked that in the row, where the parent has no
                fixed height) */}
            <div className="w-full bg-white rounded-[30px] p-6">
              <p className="text-[#0B0B0B]/60 text-lg leading-6 tracking-[-0.432px] font-monument">
                <span className="text-[#0B0B0B] font-medium font-allo">
                  Win a wager
                </span>{" "}
                and the credits your opponent put up are yours to{" "}
                <span className="text-[#0B0B0B] font-medium font-allo">
                  cash out.
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <LearnSheet isOpen={openLearnMore} setIsOpen={setOpenLearnMore} />
    </>
  );
};

export default Section3;
