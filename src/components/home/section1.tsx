import { type InkSegment, ScrollInk } from "@/components/home/scroll-ink";
import { TicketPull } from "@/components/home/ticket-pull";
import { LandingAvatarIcon } from "@/lib/svgs";

const copy: InkSegment[] = [
  {
    text: "Cheq lets you trade against your friends on market trends, ",
    strong: true,
  },
  { text: "not against the market. A " },
  { text: "product made ", strong: true },
  {
    element: (
      // The icon has a fixed size, so it's scaled with the text here
      <span className="relative -top-1 inline-block [&>svg]:size-10 sm:[&>svg]:size-12 md:[&>svg]:size-16">
        <LandingAvatarIcon />
      </span>
    ),
  },
  { text: " for putting the " },
  { text: "fun into crypto.", strong: true },
];

const Section1 = () => {
  return (
    // The padding keeps the text off the screen edges until it's narrower than
    // the viewport
    <section className="px-4 sm:px-6 mt-24 sm:mt-32 lg:mt-65 font-monument">
      <div className="max-w-287.75 mx-auto">
        {/* For screen reader navigation; the paragraph is its own heading visually */}
        <h2 className="sr-only">What Cheq is</h2>
        {/* The ticket flows inline after the text, so the type styles live on a div:
            the ticket is built from divs, which can't sit inside a <p> */}
        <ScrollInk
          segments={copy}
          className="text-[32px] leading-10 sm:text-[44px] sm:leading-13 md:text-display md:leading-17 tracking-[-2.2%] font-normal"
        >
          {" "}
          <span className="inline-block relative top-2 md:top-4">
            <TicketPull />
          </span>
        </ScrollInk>
      </div>
    </section>
  );
};

export default Section1;
