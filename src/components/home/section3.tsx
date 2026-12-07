"use client";
import React, { useState } from "react";
import LearnSheet from "./learn-sheet";
import { AnimatePresence } from "motion/react";

const Section3 = () => {
  const [openLearnMore, setOpenLearnMore] = useState(false);
  return (
    <>
      <section className="max-w-287.75 mx-auto pt-30.5 pb-35 font-monument ">
        <div className="flex gap-4.5">
          <div className="max-w-76.25">
            <h2 className="text-[#111]/60 font-monument text-[2rem] leading-10 tracking-[-0.768px]">
              <span className="text-[#111] font-semibold font-allo">
                Credits
              </span>{" "}
              based system, fully swappable for{" "}
              <span className="text-[#111] font-semibold font-allo">$USD.</span>
            </h2>
            <button
              className="bg-[#0B0B0B0A] rounded-[40px] h-9 text-caption font-medium text-[#474747] px-4 mt-6 cursor-pointer"
              onClick={() => setOpenLearnMore(!openLearnMore)}
            >
              Learn More
            </button>
          </div>
          <div className="flex gap-5 mt-45">
            <div className="flex flex-col gap-5">
              <div className="w-65.75 h-34 bg-[#EDEDED] rounded-[30px] flex-1 ">
                <p className="font-allo text-[#0B0B0B80] font-extrabold text-[4rem]  text-center leading-14 tracking-[ -0.221px] pt-14.5">
                  1=$1
                </p>
              </div>
              <div className="w-65.75 h-26.75 bg-[#111111] rounded-[30px] flex items-center justify-center px-6">
                <p className="text-[#EDEDED] text-sm font-allo leading-5.25 tracking-[-0.064px]">
                  1 Credit is the equivalent of 1 dollar and that’s just how we
                  built this particular app.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-5">
              <div className="w-65.75 h-34 bg-[#7EEB84] rounded-[30px]" />
              <div className="w-65.75 h-34 bg-[#847EEB] rounded-[30px]" />
              <div className="w-65.75 h-34 bg-[#EB847E] rounded-[30px]" />
            </div>
            <div className="w-65.75 h-full bg-[#000000] rounded-[30px] p-6">
              <p className="text-white/60 text-lg leading-6 tracking-[-0.432px] font-monument">
                <span className="text-white font-medium font-allo">
                  Credits
                </span>{" "}
                based system, fully swappable for{" "}
                <span className="text-white font-medium font-allo">$USD.</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <LearnSheet isOpen={openLearnMore} setIsOpen={setOpenLearnMore} />
      {/* {openLearnMore ? (
        <AnimatePresence>
          <LearnSheet />
        </AnimatePresence>
      ) : null} */}
    </>
  );
};

export default Section3;
