"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { usePaginatedQuery, useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { BetCarousel } from "@/components/feed/bet-carousel";
import { CARD_HEIGHT, CARD_WIDTH } from "@/components/feed/bet-carousel-card";
import {
  HeaderTransition,
  PageTransition,
} from "@/components/dashboard/page-transition";
import { EmptyState } from "@/components/empty-state";
import { useUser } from "@/components/providers/user-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppRoutes } from "@/lib/routes";
import { ChevronLeftIcon, FilterIcon } from "@/lib/svgs";

type View = "all" | "mine";

const VIEWS: Record<View, { label: string; empty: string; action: string }> = {
  all: {
    label: "Open bets",
    empty: "No open bets right now.",
    action: "Open a position",
  },
  mine: {
    label: "Your bets",
    empty: "No bets yet.",
    action: "Create your first bet",
  },
};

// Open bets load in pages; the next one loads when you're this close to the end.
const PAGE_SIZE = 20;
const LOAD_AHEAD = 3;

export default function FeedPage() {
  const user = useUser();
  const router = useRouter();
  const pathname = usePathname();
  // In the URL, so Back from a bet returns to the same view.
  const view: View = useSearchParams().get("view") === "mine" ? "mine" : "all";
  const reducedMotion = useReducedMotion();

  // Both stay subscribed, so switching views is instant. Mine is also kept
  // warm by the layout.
  const mine = useQuery(api.bets.mine);
  const open = usePaginatedQuery(
    api.bets.open,
    {},
    { initialNumItems: PAGE_SIZE },
  );
  const openBets = open.status === "LoadingFirstPage" ? undefined : open.results;
  const bets = view === "mine" ? mine : openBets;

  const totalStake = mine?.reduce(
    (sum, bet) =>
      sum + (bet.creatorId === user._id ? bet.creatorWager : bet.opponentWager),
    0,
  );

  function setView(next: View) {
    router.replace(next === "mine" ? AppRoutes.feed.mine : pathname, {
      scroll: false,
    });
  }

  return (
    // No wrapping element: ViewTransition only animates entering and leaving
    // when nothing sits above it in the page, so the padding is in the layout.
    <>
      <HeaderTransition>
        {/* Same 24px line as Home's header, so the two line up when they swap. */}
        <header className="flex h-6 items-center justify-between">
          <Link
            href={AppRoutes.home.path}
            aria-label="Back to home"
            className="flex size-8 items-center justify-center rounded-lg text-fg-base outline-none transition-colors hover:bg-gray-3 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ChevronLeftIcon className="size-4.5" />
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex h-6 cursor-pointer items-center gap-3 rounded-md text-base leading-6 font-medium tracking-[-0.024em] text-gray-12/55 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              <FilterIcon className="size-4.5 text-gray-12" />
              {view === "mine" ? "My bets" : "Filter"}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="w-40">
              <DropdownMenuRadioGroup
                value={view}
                onValueChange={(value) => setView(value as View)}
              >
                <DropdownMenuRadioItem value="all">All bets</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="mine">My bets</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
      </HeaderTransition>

      {/* mt-25.25 leaves room for the page switch button, in the layout. */}
      <PageTransition page="feed" className="mt-25.25 flex flex-1 flex-col">
        <main className="flex flex-1 flex-col">
          {bets === undefined ? (
            <div
              className="mx-auto animate-pulse rounded-xl bg-gray-3"
              style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
            />
          ) : bets.length === 0 ? (
            <EmptyState
              message={VIEWS[view].empty}
              action={VIEWS[view].action}
            />
          ) : (
            <>
              {/* Keyed by view: each starts at its own beginning. */}
              <BetCarousel
                key={view}
                bets={bets}
                viewerId={user._id}
                label={VIEWS[view].label}
                markYours={view === "all"}
                onIndexChange={
                  view === "all"
                    ? (index) => {
                        if (
                          open.status === "CanLoadMore" &&
                          index >= bets.length - LOAD_AHEAD
                        ) {
                          open.loadMore(PAGE_SIZE);
                        }
                      }
                    : undefined
                }
              />

              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: "easeOut", delay: 0.155 }}
                className="mx-auto mt-4 flex w-79.25 max-w-full flex-col items-center font-display"
              >
                <Link
                  href={AppRoutes.newBet.path}
                  className="flex h-13.5 w-full items-center justify-center rounded-full bg-[#0b0b0b] text-sm leading-4 font-semibold text-white shadow-[inset_0px_2px_4px_0px_#0b0b0b,inset_0px_2.5px_0px_0px_rgba(255,255,255,0.7)] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  Open New Position
                </Link>

                <p className="mt-6 text-center text-xs leading-4 font-medium text-hint">
                  Cheq is not in direct control of any tokens or memecoins in the
                  market.
                </p>

                {/* Your stake, so only under your own bets. */}
                {view === "mine" && (
                  <div className="mt-8 flex min-w-25.25 flex-col items-center gap-2.5">
                    <div className="flex w-full items-center justify-center rounded-[10px] bg-gray-2 px-2.5 py-1 text-2xl leading-10 font-semibold tabular-nums text-fg-base shadow-[inset_0px_0px_2px_0px_rgba(0,0,0,0.16),inset_0px_1px_2px_0px_rgba(0,0,0,0.08)]">
                      ${(totalStake ?? 0).toLocaleString()}
                    </div>
                    <p className="text-sm leading-5 font-medium tracking-[-0.0046em] text-fg-base">
                      Total Stake
                    </p>
                  </div>
                )}
              </motion.div>
            </>
          )}
        </main>
      </PageTransition>
    </>
  );
}
