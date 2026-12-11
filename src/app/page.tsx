import { Header } from "@/components/home/header";
import { Hero } from "@/components/home/hero";
import { LandingThemeScript } from "@/components/home/landing-theme";
import { LANDING_ID } from "@/lib/constants/landing";
import Section1 from "@/components/home/section1";
import React from "react";
import Section2 from "@/components/home/section2";
import Footer from "@/components/home/footer";
import Leaderboard from "@/components/home/leaderboard";
import Section3 from "@/components/home/section3";

export default function Page() {
  return (
    // .landing scopes the page's palette; the theme script may add .dark before
    // hydration, hence suppressHydrationWarning
    <div
      id={LANDING_ID}
      className="landing min-h-screen w-full pt-4 sm:pt-8 bg-(--landing-bg)"
      suppressHydrationWarning
    >
      <LandingThemeScript />
      <Header />

      <div className="flex flex-col mt-16 sm:mt-24 md:mt-32">
        <div className="max-w-149.25 mx-auto w-full px-4 mb-8 sm:mb-12 md:mb-16">
          <h1 className="font-geist font-medium text-4xl leading-10 sm:text-[44px] sm:leading-12 md:text-display md:leading-16 tracking-[-2.4%] text-center text-(--landing-heading)">
            Make predictions based on the market
          </h1>
        </div>
        <Hero />
        <Section1 />
        <Section2 />
        <Section3 />
        <Leaderboard />
        <Footer />
      </div>
    </div>
  );
}
