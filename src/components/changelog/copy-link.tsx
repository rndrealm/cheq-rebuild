"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const SWAP = {
  initial: { opacity: 0, filter: "blur(4px)", transform: "scale(0.8)" },
  animate: { opacity: 1, filter: "blur(0px)", transform: "scale(1)" },
  exit: { opacity: 0, filter: "blur(4px)", transform: "scale(0.8)" },
  transition: { duration: 0.18, ease: [0.23, 1, 0.32, 1] as const },
};

type State = "idle" | "copied" | "failed";

/**
 * Copies the link to one changelog entry (/changelog#slug). The icon blurs
 * into a check for a moment (or a cross if the browser refused), announced
 * to screen readers through a live region.
 */
export function CopyLink({ slug }: { slug: string }) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    let next: State = "copied";
    try {
      await navigator.clipboard.writeText(
        `${location.origin}/changelog#${slug}`,
      );
    } catch {
      next = "failed";
    }
    setState(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1500);
  };

  return (
    <button
      type="button"
      aria-label="Copy link"
      title={
        state === "copied"
          ? "Copied"
          : state === "failed"
            ? "Couldn’t copy"
            : "Copy link"
      }
      onClick={copy}
      className="-mr-2 grid size-8 cursor-pointer place-items-center rounded-full text-(--landing-muted) transition-[color,background-color,scale] duration-150 hover:bg-(--landing-placeholder) hover:text-(--landing-heading) active:scale-[0.94]"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={state} {...SWAP} className="grid place-items-center">
          {state === "copied" ? (
            <CheckIcon />
          ) : state === "failed" ? (
            <CrossIcon />
          ) : (
            <LinkIcon />
          )}
        </motion.span>
      </AnimatePresence>
      <span role="status" className="sr-only">
        {state === "copied"
          ? "Link copied"
          : state === "failed"
            ? "Couldn’t copy the link"
            : ""}
      </span>
    </button>
  );
}

const ICON = {
  width: 16,
  height: 16,
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function LinkIcon() {
  return (
    <svg {...ICON}>
      <path d="M6.5 9.5a3 3 0 0 0 4.24 0l2.12-2.12a3 3 0 0 0-4.24-4.24l-.7.7" />
      <path d="M9.5 6.5a3 3 0 0 0-4.24 0L3.14 8.62a3 3 0 0 0 4.24 4.24l.7-.7" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg {...ICON} className="text-(--landing-heading)">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg {...ICON}>
      <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
    </svg>
  );
}
