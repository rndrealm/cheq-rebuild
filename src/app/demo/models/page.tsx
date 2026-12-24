"use client";

import { useState } from "react";
import { Trophy } from "@/components/home/trophy/trophy";

// Preview of new models before they're placed on the landing page. Each sits
// in a card the size of the leaderboard's big cards, on light and dark.
const MODELS = ["football", "cheqhead", "ledger", "racing", "sword"];

export default function ModelsDemoPage() {
  // Bumping the key remounts every model, replaying its intro
  const [run, setRun] = useState(0);

  return (
    <div className="min-h-dvh bg-[#f6f6f6] p-8 font-allo">
      <div className="mx-auto max-w-287.75">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-[#111]">New models</h1>
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            className="cursor-pointer rounded-full bg-[#111] px-4 py-2 text-sm text-white"
          >
            Replay
          </button>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {MODELS.map((name) => (
            <div key={name} className="flex flex-col gap-3">
              <div className="h-80.75 overflow-hidden rounded-[30px] bg-white">
                <Trophy key={run} src={`/models/${name}/${name}.glb`} />
              </div>
              <div className="h-53.75 overflow-hidden rounded-[30px] bg-[#111]">
                <Trophy key={run} src={`/models/${name}/${name}.glb`} />
              </div>
              <p className="text-sm text-[#474747]">{name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
