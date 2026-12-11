"use client";

import { TokenCard } from "@/components/token-card";
import { DEMO_BET } from "@/lib/constants/bets";

export default function DemoPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#f6f6f6] p-8">
      <TokenCard bet={DEMO_BET} />
    </div>
  );
}
