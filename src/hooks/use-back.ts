"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

// Pages visited in the app shell since it loaded. Module-level so it outlives
// page changes; counted by path, so a re-run effect doesn't count twice.
let visits = 0;
let lastPath: string | null = null;

/** Counts page changes in the app shell. Call once, in its layout. */
export function useTrackVisits() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname === lastPath) return;
    lastPath = pathname;
    visits++;
  }, [pathname]);
}

/**
 * Back to the previous page in the app, or to `fallback` when this page is the
 * first one (opened from a shared link or reloaded), so Back never leaves the
 * site.
 */
export function useBack(fallback: string) {
  const router = useRouter();
  return () => (visits > 1 ? router.back() : router.push(fallback));
}
