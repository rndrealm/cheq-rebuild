import React from "react";
import { motion } from "motion/react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { RightArrowIcon } from "@/lib/svgs";
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet";

const learnData = [
  {
    value: "item-1",
    trigger: "How do wagers work",
    content: "Wagers work by pitting players against each other",
  },
  {
    value: "item-2",
    trigger: "How do wagers work",
    content: "Wagers work by pitting players against each other",
  },
];

interface IProps {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const LearnSheet = ({ isOpen, setIsOpen }: IProps) => {
  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        // overflow-hidden clips the gradient (and its scrollbar) to the corners
        className="rounded-t-[20px] overflow-hidden"
      >
        <div
          // Scrolls if it's taller than most of the screen (short phones, or
          // with an answer open)
          className="left-0 w-full backdrop-blur-[27px] max-h-[85dvh] overflow-y-auto"
          //   className="fixed bottom-0 left-0 w-full backdrop-blur-[27px]"
          style={{
            background:
              "linear-gradient(360deg, #0B0B0B -19.83%, rgba(9, 12, 9, 0.977049) 12.24%, rgba(3, 14, 4, 0.9) 83.15%, rgba(35, 43, 36, 0.929375) 116.49%)",
          }}
        >
          {/* The padding keeps the content off the screen edges until it's
              narrower than the viewport */}
          <div className="px-4 sm:px-6">
            <div className="max-w-287.75 mx-auto pt-8 pb-16 sm:pb-24 lg:pt-11.25 lg:pb-36.5">
              {/* SheetTitle names the dialog for screen readers */}
              <SheetTitle className="text-lg font-semibold font-allo tracking-[-0.432px] text-white pb-9">
                Understanding Cheq credits
              </SheetTitle>
              <div className="max-w-222.25">
                <p className="text-[#EDEDED] text-sm font-allo leading-5.25 tracking-[-0.064px]">
                  Credits are Cheq&lsquo;s in-platform currency, used to make
                  wagers against friends and rivals. They give every challenge
                  something on the line, with winners taking home the credits
                  wagered by their opponents.
                </p>

                <Accordion className="mt-6">
                  {learnData.map((item) => (
                    <AccordionItem
                      key={item.value}
                      value={item.value}
                      className="border-b-[#1E1E1E]"
                    >
                      <AccordionTrigger className="text-[#EDEDED] py-5.25 text-sm font-allo font-semibold leading-5.25 tracking-[-0.064px]">
                        {item.trigger}
                      </AccordionTrigger>
                      <AccordionContent className="text-[#EDEDED]  text-sm font-allo font-semibold leading-5.25 tracking-[-0.064px]">
                        {item.content}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
                <div className="border-b border-b-[#1E1E1E] py-5 flex items-center justify-between">
                  <input
                    type="text"
                    aria-label="Ask us anything"
                    placeholder=" Ask Us anything"
                    // 16px on phones: iOS Safari zooms the page in on inputs
                    // with smaller text
                    className="text-base sm:text-sm font-allo text-[#EDEDED] leading-6 tracking-[-0.064px] flex-1 outline-none"
                  />

                  {/* Sending isn't built yet, so the arrow is only a picture */}
                  <span aria-hidden className="flex">
                    <RightArrowIcon />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default LearnSheet;
