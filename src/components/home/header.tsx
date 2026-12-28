import React from "react";
import Link from "next/link";
import { AppRoutes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { PendingLink } from "./pending-link";

// On touch screens the links' hit areas are 44px tall, the recommended minimum,
// without changing how they look
const TAP_TARGET = "flex items-center min-h-11 sm:min-h-0";

// `intro` fades the bar in with the landing page's opening; other pages show
// it straight away
export function Header({ intro = true }: { intro?: boolean }) {
  return (
    // The padding keeps the bar off the screen edges until it's narrower than
    // the viewport
    <header className={cn("px-4", intro && "intro-fade")}>
      <div className="max-w-3xl w-full h-16 mx-auto bg-(--landing-surface) flex items-center justify-between rounded-[14px] shadow-[0_0_0_1px_var(--landing-surface-ring)] px-4 sm:px-6">
        <div className="w-20 h-8 bg-(--landing-placeholder) text-(--landing-heading) flex items-center justify-between blur-md">
          <p>CHEQ</p>
        </div>

        <nav className="flex items-center">
          <PendingLink className={TAP_TARGET}>
            <span className="text-(--landing-muted) text-caption leading-[100%] tracking-normal p-3 font-display">
              About
            </span>
          </PendingLink>
          <Link href={AppRoutes.waitlist.path} className={TAP_TARGET}>
            <div className="px-3 py-2.5 bg-(--landing-cta) rounded-[8px]">
              <p className="text-(--landing-cta-fg) text-caption font-medium leading-[100%] tracking-normal font-display">
                Join Waitlist
              </p>
            </div>
          </Link>
        </nav>
      </div>
    </header>
  );
}
