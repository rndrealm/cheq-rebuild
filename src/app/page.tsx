import { Header } from "@/components/home/header";
import { Hero } from "@/components/home/hero";
import Section1 from "@/components/home/section1";
import React from "react";
import Section2 from "@/components/home/section2";
import Footer from "@/components/home/footer";
import Leaderboard from "@/components/home/leaderboard";
import Section3 from "@/components/home/section3";

const HEADING = "Make predictions based on the market";

export default function Page() {
  return (
    // .landing scopes the page's palette
    <div className="landing min-h-screen w-full pt-4 sm:pt-8 bg-(--landing-bg)">
      <Header />

      <main className="flex flex-col mt-16 sm:mt-24 md:mt-32">
        <div className="max-w-149.25 mx-auto w-full px-4 mb-8 sm:mb-12 md:mb-16">
          <h1 className="font-geist font-medium text-4xl leading-10 sm:text-[44px] sm:leading-12 md:text-display md:leading-16 tracking-[-2.4%] text-center text-(--landing-heading)">
            {/* Read as one sentence; the words are split only to animate */}
            <span className="sr-only">{HEADING}</span>
            <span aria-hidden>
              {HEADING.split(" ").map((word, i) => (
                <React.Fragment key={i}>
                  {i > 0 && " "}
                  <span
                    className="intro-word"
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    {word}
                  </span>
                </React.Fragment>
              ))}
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
