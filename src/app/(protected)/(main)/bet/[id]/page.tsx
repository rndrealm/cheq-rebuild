"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { api } from "../../../../../../convex/_generated/api";
import { BetActions } from "@/components/bet-detail/bet-actions";
import { ShareLinkButton } from "@/components/bet-detail/share-link-button";
import {
  BetCarouselCard,
  CARD_BACKGROUND,
  CARD_HEIGHT,
  CARD_WIDTH,
  Row,
} from "@/components/feed/bet-carousel-card";
import { useUser } from "@/components/providers/user-provider";
import { useBack } from "@/hooks/use-back";
import {
  DURATION_LABELS,
  getBetDescription,
  getPositions,
} from "@/lib/helpers/bets";
import { formatPrice } from "@/lib/helpers/format";
import { AppRoutes } from "@/lib/routes";
import { ChevronLeftIcon } from "@/lib/svgs";

export default function BetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const user = useUser();
  const back = useBack(AppRoutes.feed.path);
  const bet = useQuery(api.bets.detail, { betId: id });

  const open = bet && bet.status === "pending" && !bet.opponentId;

  return (
    <>
      {/* The Feed header's 24px line: back on the left, sharing on the right. */}
      <header className="flex h-6 items-center justify-between">
        <button
          type="button"
          onClick={back}
          aria-label="Back"
          className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-fg-base outline-none transition-colors hover:bg-gray-3 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeftIcon className="size-4.5" />
        </button>
        {open && <ShareLinkButton betId={bet._id} />}
      </header>

      <main className="mt-10 flex flex-1 flex-col items-center gap-4 pb-10 font-display">
        {bet === undefined ? (
          <div
            className="animate-pulse rounded-[20px] bg-gray-3"
            style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
          />
        ) : bet === null ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            <p className="text-sm font-medium text-gray-11">
              This bet doesn’t exist.
            </p>
            <Link
              href={AppRoutes.feed.path}
              className="text-sm font-medium text-fg-base underline"
            >
              Go to Feed
            </Link>
          </div>
        ) : (
          <BetBody bet={bet} viewerId={user._id} />
        )}
      </main>
    </>
  );
}

type Bet = NonNullable<FunctionReturnType<typeof api.bets.detail>>;

function BetBody({ bet, viewerId }: { bet: Bet; viewerId: string }) {
  const isCreator = bet.creatorId === viewerId;
  const isOpponent = bet.opponentId === viewerId;
  const waiting = bet.status === "pending" || bet.status === "countered";
  // Open challenges can be accepted by anyone but the creator; ones sent to
  // someone, only by them.
  const canAccept = !isCreator && waiting && (!bet.opponentId || isOpponent);
  const canDecline = isOpponent && waiting;
  const canCancel = isCreator && waiting;
  const canRematch =
    (isCreator || isOpponent) &&
    (bet.status === "resolved" || bet.status === "tied");

  // Your side if you're in the bet; otherwise the creator's terms.
  const position =
    isCreator || isOpponent
      ? { label: "Your position", value: getPositions(bet, isCreator).mine }
      : getBetDescription(bet);
  const opponent = bet.opponent
    ? isOpponent
      ? "You"
      : `@${bet.opponent.username}`
    : "Open to anyone";
  const won = bet.status === "resolved" && bet.winnerId === viewerId;
  const pool = bet.creatorWager + bet.opponentWager;

  return (
    <>
      <BetCarouselCard bet={bet} viewerId={viewerId} />

      <section
        aria-label="Details"
        className="rounded-[20px] border-2 border-transparent p-4 shadow-[0px_4px_16px_0px_rgba(0,0,0,0.04)]"
        style={{ width: CARD_WIDTH, background: CARD_BACKGROUND }}
      >
        <div className="flex flex-col gap-3 rounded-[10px] bg-[#f0f0f0] px-3 py-2.5 text-caption leading-4 font-medium text-[#434343]">
          <Row label={position.label} value={position.value} />
          {/* Bets start on acceptance; until then the creation price is a preview. */}
          <Row
            label={bet.priceAtStart !== undefined ? "Start Price" : "Market Price"}
            value={formatPrice(bet.priceAtStart ?? bet.priceAtCreation)}
          />
          <Row
            label="Timeframe"
            value={DURATION_LABELS[bet.duration] ?? bet.duration}
          />
          <Row label="Opponent" value={opponent} />
          {bet.status === "resolved" && (isCreator || isOpponent) && (
            <Row
              label="Result"
              value={won ? `Won ${pool} Points` : "Lost"}
              className="font-semibold"
            />
          )}
        </div>
      </section>

      <div className="mt-2" style={{ width: CARD_WIDTH }}>
        <BetActions
          betId={bet._id}
          canAccept={canAccept}
          canDecline={canDecline}
          canCancel={canCancel}
          canRematch={canRematch}
        />
      </div>
    </>
  );
}
