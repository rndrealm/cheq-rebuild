"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { useConvexMutation } from "@/hooks/use-convex-mutation";
import { getErrorMessage } from "@/lib/helpers/errors";
import { AppRoutes } from "@/lib/routes";
import { cn } from "@/lib/utils";

// Feed's "Open New Position" button: black with a lit top edge. The outline
// one is for the action you'd take less often (declining).
const BUTTON_CLASS =
  "flex h-13.5 w-full cursor-pointer items-center justify-center rounded-full text-sm leading-4 font-semibold outline-none transition-[scale,opacity] duration-150 ease-out focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97] disabled:pointer-events-none";
const VARIANTS = {
  primary:
    "bg-[#0b0b0b] text-white shadow-[inset_0px_2px_4px_0px_#0b0b0b,inset_0px_2.5px_0px_0px_rgba(255,255,255,0.7)] hover:opacity-90",
  outline:
    "bg-white text-[#0b0b0b] shadow-[0px_0px_0px_1px_rgba(0,0,0,0.11)] hover:bg-[#f5f5f5]",
};

function ActionButton({
  onClick,
  loading,
  variant = "primary",
  children,
}: {
  onClick: () => void;
  loading: boolean;
  variant?: keyof typeof VARIANTS;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={loading}
      aria-busy={loading}
      onClick={onClick}
      className={cn(BUTTON_CLASS, VARIANTS[variant])}
    >
      {loading ? (
        // The auth pages' spinner, in the button's text colour
        <span className="size-5 animate-spin rounded-full border-2 border-current/30 border-t-current" />
      ) : (
        children
      )}
    </button>
  );
}

/** What you can do with a bet from its page; nothing renders if you can't. */
export function BetActions({
  betId,
  canAccept,
  canDecline,
  canCancel,
  canRematch,
}: {
  betId: Id<"bets">;
  canAccept: boolean;
  canDecline: boolean;
  canCancel: boolean;
  canRematch: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  // Accepting is an action: it fetches the start price before the bet starts.
  const acceptBet = useAction(api.betActions.acceptBet);
  const [isAccepting, setIsAccepting] = useState(false);
  const decline = useConvexMutation(api.bets.decline);
  const cancel = useConvexMutation(api.bets.cancel);
  const rematch = useConvexMutation(api.bets.rematch);

  async function run(task: () => Promise<unknown>) {
    setError(null);
    try {
      await task();
    } catch (err) {
      setError(getErrorMessage(err, "Something went wrong. Please try again."));
    }
  }

  return (
    <div className="flex w-full flex-col gap-2">
      {canAccept && (
        <ActionButton
          loading={isAccepting}
          onClick={() =>
            run(async () => {
              setIsAccepting(true);
              try {
                await acceptBet({ betId });
              } finally {
                setIsAccepting(false);
              }
            })
          }
        >
          Accept Challenge
        </ActionButton>
      )}
      {canDecline && (
        <ActionButton
          variant="outline"
          loading={decline.isPending}
          onClick={() => run(() => decline.mutate({ betId }))}
        >
          Decline
        </ActionButton>
      )}
      {canCancel && (
        <ActionButton
          loading={cancel.isPending}
          onClick={() => run(() => cancel.mutate({ betId }))}
        >
          Cancel Bet
        </ActionButton>
      )}
      {canRematch && (
        <ActionButton
          loading={rematch.isPending}
          onClick={() =>
            run(async () => {
              const newBetId = await rematch.mutate({ betId });
              if (newBetId) router.push(AppRoutes.betDetail.path(newBetId));
            })
          }
        >
          Rematch
        </ActionButton>
      )}
      {error && (
        <p role="alert" className="text-center text-xs leading-4 text-loss-11">
          {error}
        </p>
      )}
    </div>
  );
}
