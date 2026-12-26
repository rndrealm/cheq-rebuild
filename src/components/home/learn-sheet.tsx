import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { RightArrowIcon } from "@/lib/svgs";
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet";

// Every number here matches the backend (convex/lib/constants.ts): keep them in
// step if those change.
const learnData = [
  {
    value: "wagers",
    trigger: "How do wagers work?",
    content:
      "Pick a token and make a call: will it go up or down, will it hit a price, or which of two tokens will do better. Put up some credits, and a friend or rival takes the other side with theirs. When time's up, the market price decides it and the winner takes both stakes. In a tie, everyone gets their own back.",
  },
  {
    value: "credits",
    trigger: "Where do my credits come from?",
    content:
      "You start with 500 credits. Every Monday, everyone who's played in the past week gets another 100.",
  },
  {
    value: "limits",
    trigger: "How much can I wager?",
    content:
      "Between 10 and 500 credits a bet, with up to 5 bets live at once. If the stake doesn't suit your opponent, they can counter with their own, up to three times.",
  },
  {
    value: "expiry",
    trigger: "What if nobody takes my challenge?",
    content:
      "A challenge stays open for 24 hours. If no one accepts it, it expires and your credits come straight back. You can also cancel it any time before it's taken.",
  },
];

// A random id per browser, so the backend can rate-limit each visitor
function visitorId() {
  const KEY = "cheq-ask-visitor";
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

// The streaming endpoint in convex/ask.ts
const ASK_URL = `${process.env.NEXT_PUBLIC_CONVEX_SITE_URL}/ask`;

const AskBox = () => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  // True from sending until the last of the answer arrives
  const [pending, setPending] = useState(false);
  const request = useRef<AbortController | null>(null);

  // Stop streaming if the sheet closes mid-answer
  useEffect(() => () => request.current?.abort(), []);

  const onSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || pending) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setAnswer("");
    try {
      const res = await fetch(ASK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, visitorId: visitorId() }),
        signal: controller.signal,
      });
      if (!res.body) throw new Error("No answer");
      // Error replies (rate limits, no key) are plain text too, so they show
      // the same way
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        setAnswer((prev) => prev + value);
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error(error);
      setAnswer("Something went wrong. Try again in a moment.");
    } finally {
      if (request.current === controller) setPending(false);
    }
  };

  return (
    <div className="border-b border-b-[#1E1E1E]">
      <form onSubmit={onSubmit} className="py-5 flex items-center gap-3">
        <input
          type="text"
          aria-label="Ask us anything"
          placeholder=" Ask Us anything"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={300}
          // 16px on phones: iOS Safari zooms the page in on inputs with
          // smaller text
          className="text-base sm:text-sm font-allo text-[#EDEDED] leading-6 tracking-[-0.064px] flex-1 outline-none bg-transparent"
        />
        <button
          type="submit"
          aria-label="Send question"
          disabled={pending || !question.trim()}
          className={cn(
            "flex transition-opacity disabled:opacity-40",
            pending && "animate-pulse",
          )}
        >
          <RightArrowIcon />
        </button>
      </form>
      {/* aria-busy holds the read-out until the whole answer is in, rather
          than reading each fragment as it streams */}
      <div aria-live="polite" aria-busy={pending}>
        {(pending || answer) && (
          <p className="pb-5 font-allo text-sm font-semibold leading-5.25 tracking-[-0.064px] text-[#EDEDED]">
            {answer || <span className="text-[#EDEDED]/60">Thinking…</span>}
          </p>
        )}
      </div>
    </div>
  );
};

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
        // overflow-hidden clips the gradient (and its scrollbar) to the corners.
        // No top border (the shared sheet gives bottom sheets one) and no
        // background of its own, which showed as a light rim round the
        // corners behind the dark gradient.
        className="rounded-t-[20px] overflow-hidden data-[side=bottom]:border-t-0 bg-transparent"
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
                <AskBox />
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default LearnSheet;
