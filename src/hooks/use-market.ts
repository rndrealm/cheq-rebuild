"use client";

import { useMemo } from "react";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { api } from "../../convex/_generated/api";

export type TokenStats = FunctionReturnType<typeof api.market.snapshot>[number];

/**
 * Latest price and 24h stats for every supported token, keyed by symbol.
 * Reactive: the server refreshes it every 30s and pushes changes, so there's
 * nothing to poll. Undefined while loading.
 */
export function useMarket(enabled = true): Map<string, TokenStats> | undefined {
  // Not subscribed at all when disabled (e.g. the landing page's demo card)
  const rows = useQuery(api.market.snapshot, enabled ? {} : "skip");
  return useMemo(
    () => (rows ? new Map(rows.map((row) => [row.symbol, row])) : undefined),
    [rows],
  );
}

/** One token's price and 24h stats, or null until it's available (always
    null when disabled). */
export function useTokenStats(
  symbol: string,
  enabled = true,
): TokenStats | null {
  return useMarket(enabled)?.get(symbol) ?? null;
}
