"use client";
import { useState } from "react";
import TokenPicker, { PICKER_TOKENS } from "./token-picker";
import TrendToggle, { type Trend } from "./trend-toggle";
import PricePill from "./price-pill";

// Light for the pale card, dark for the black one
export type Tone = "light" | "dark";

// A timeframe card's bottom row: pick a token, set a trend, see its price.
// Needs a positioned card (the token strip opens across it).
export default function TimeframeRow({
  tone = "light",
  trend = "up",
}: {
  tone?: Tone;
  // The trend it starts on
  trend?: Trend;
}) {
  const [token, setToken] = useState(0);
  return (
    <div className="flex items-center justify-center gap-1 pt-4">
      <TokenPicker selected={token} onSelect={setToken} tone={tone} />
      <TrendToggle initial={trend} tone={tone} />
      <PricePill price={PICKER_TOKENS[token].price} tone={tone} />
    </div>
  );
}
