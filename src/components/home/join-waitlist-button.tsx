"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppRoutes } from "@/lib/routes";

const KEY = "j";

// True when the key press is meant for a text field, so typing a "j" there
// doesn't leave the page
function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.closest("input, textarea, select, [contenteditable]") !== null
  );
}

// The header's waitlist link. Pressing J anywhere on the page opens it too
export function JoinWaitlistButton() {
  const router = useRouter();
  const href = AppRoutes.waitlist.path;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key.toLowerCase() !== KEY) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat) return;
      if (isTyping(e.target)) return;
      router.push(href);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router, href]);

  return (
    <Link
      href={href}
      aria-keyshortcuts="J"
      // min-h-11 keeps the hit area 44px tall on touch screens
      className="group flex min-h-11 items-center"
    >
      <span className="flex items-center gap-2.5 rounded-[11px] bg-(--landing-button) px-3 py-2.5 transition-[background-color,scale] duration-150 group-hover:bg-(--landing-button-hover) group-active:scale-[0.97]">
        <span className="font-allo text-[13px] leading-4 font-semibold tracking-normal text-(--landing-button-fg)">
          Join waitlist
        </span>
        {/* The shortcut hint, shown only where there's likely a keyboard */}
        <kbd
          aria-hidden
          className="hidden rounded-[3px] bg-(--landing-kbd) px-1.5 py-0.5 font-allo text-[13px] leading-4 font-medium tracking-normal text-(--landing-kbd-fg) pointer-fine:block"
        >
          J
        </kbd>
      </span>
    </Link>
  );
}
