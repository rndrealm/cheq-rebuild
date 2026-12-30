import type { FeedBet } from "@/lib/helpers/bets";
import type { Id } from "../../../convex/_generated/dataModel";

export const BET_TYPES = [
  { value: "up_down", label: "Up / Down" },
  { value: "hit_price", label: "Hit Price" },
  { value: "token_vs_token", label: "Token vs Token" },
] as const;

export const DURATIONS = [
  { value: "1h", label: "1H" },
  { value: "4h", label: "4H" },
  { value: "24h", label: "24H" },
  { value: "3d", label: "3D" },
  { value: "1w", label: "1W" },
] as const;

// A made-up bet for showcasing the bet card (landing page hero, /demo); not
// real data, and its ids don't exist in the database
export const DEMO_BET: FeedBet = {
  _id: "demo_bet_001" as Id<"bets">,
  creatorId: "demo_user_001" as Id<"users">,
  type: "up_down",
  status: "active",
  token: {
    symbol: "AAVE",
  },
  betTerms: { direction: "up" },
  creatorWager: 50,
  opponentWager: 50,
  duration: "24h",
  creator: { name: "M. Doom", username: "mdoom" },
  opponent: null,
};
