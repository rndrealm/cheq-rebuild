"use client";

import { useEffect, useRef, useState } from "react";
import { AppRoutes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const COPIED_MS = 2000;

/**
 * Copies the bet's link, for sending to someone to accept. Anyone opening it
 * signed out signs in first and comes back here.
 */
export function ShareLinkButton({
  betId,
  className,
}: {
  betId: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function copy() {
    const url = new URL(AppRoutes.betDetail.path(betId), window.location.origin);
    try {
      await navigator.clipboard.writeText(url.href);
    } catch {
      // No clipboard access (insecure context, denied): nothing to confirm.
      return;
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "flex h-6 cursor-pointer items-center gap-2 rounded-md px-1 text-base leading-6 font-medium tracking-[-0.024em] text-fg-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <LinkIcon className="size-4.5" />
      {/* Announced when it changes, so screen readers hear "Link copied". */}
      <span aria-live="polite">{copied ? "Link copied" : "Share link"}</span>
    </button>
  );
}

function LinkIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden className={className}>
      <path
        d="M7.5 10.5a3 3 0 0 0 4.24 0l2.12-2.12a3 3 0 0 0-4.24-4.25l-.53.53M10.5 7.5a3 3 0 0 0-4.24 0L4.14 9.62a3 3 0 0 0 4.24 4.25l.53-.53"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
