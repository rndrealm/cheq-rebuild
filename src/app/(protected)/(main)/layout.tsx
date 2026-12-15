"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { AppSidebar } from "@/components/app-sidebar";
import { PageSwitch } from "@/components/dashboard/page-switch";
import { useTrackVisits } from "@/hooks/use-back";

/** Shell for Home, Feed and bet pages: the sidebar stays put between them. */
export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Keeps your bets subscribed on Home, so the Feed carousel is ready the
  // moment the transition starts instead of arriving as a skeleton.
  useQuery(api.bets.mine);
  // And the balance, so it's there when Home remounts.
  useQuery(api.bets.myBalance);
  // Same for market prices, so the ticker and chart stats are there the
  // moment Home remounts.
  useQuery(api.market.snapshot);
  // So a page's Back knows whether there's an in-app page to return to.
  useTrackVisits();

  return (
    <div className="relative flex flex-1 bg-card">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col px-8 pt-10 pb-6 font-geist">
        {children}
      </div>
      <PageSwitch />
    </div>
  );
}
