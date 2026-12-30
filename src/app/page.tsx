import { Header } from "@/components/home/header";
import { Hero } from "@/components/home/hero";
import Section1 from "@/components/home/section1";
import React from "react";
import Section2 from "@/components/home/section2";
import Footer from "@/components/home/footer";
import Leaderboard from "@/components/home/leaderboard";
import Section3 from "@/components/home/section3";

// One sentence per line, so neither wraps mid-way
const HEADING_LINES = [
  "Who really knows the market?",
  "Find out with friends.",
];
const HEADING = HEADING_LINES.join(" ");

export default function Page() {
  return (
    // .landing scopes the page's palette
    <div className="landing min-h-screen w-full pt-4 sm:pt-8 bg-(--landing-bg)">
      <Header />

      <main className="flex flex-col mt-16 sm:mt-24 md:mt-32">
        <div className="max-w-200 mx-auto w-full px-4 mb-8 sm:mb-12 md:mb-16">
          <h1 className="font-geist font-medium text-4xl leading-10 sm:text-[44px] sm:leading-12 md:text-display md:leading-16 tracking-[-2.4%] text-center text-balance text-(--landing-heading)">
            {/* Read as one sentence; the words are split only to animate */}
            <span className="sr-only">{HEADING}</span>
            <span aria-hidden>
              {HEADING_LINES.map((line, l) => {
                // Words count on across lines, so the intro stagger runs on
                const before = HEADING_LINES.slice(0, l).join(" ").split(" ");
                const offset = l > 0 ? before.length : 0;
                return (
                  <React.Fragment key={l}>
                    {l > 0 && <br />}
                    {line.split(" ").map((word, i) => (
                      <React.Fragment key={i}>
                        {i > 0 && " "}
                        <span
                          className="intro-word"
                          style={{ "--i": offset + i } as React.CSSProperties}
                        >
                          {word}
                        </span>
                      </React.Fragment>
                    ))}
                  </React.Fragment>
                );
              })}
            </span>
          </h1>
        </div>
        <Hero />
        <Section1 />
        <Section2 />
        <Section3 />
        <Leaderboard />
      </main>
      <Footer />
    </div>
  );
}
