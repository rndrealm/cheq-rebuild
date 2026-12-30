import React from "react";
import Image from "next/image";
import Link from "next/link";
import { AppRoutes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { JoinWaitlistButton } from "./join-waitlist-button";

// `intro` fades the bar in with the landing page's opening; other pages show
// it straight away
export function Header({ intro = true }: { intro?: boolean }) {
  return (
    <header className={cn("px-4 sm:px-8", intro && "intro-fade")}>
      <div className="mx-auto flex h-16 w-full max-w-301.75 items-center justify-between sm:px-6">
        <Link
          href={AppRoutes.landing.path}
          className="flex min-h-11 items-center"
        >
          <Image
            src="/media/brand/cheq-logo.svg"
            alt="Cheq"
            width={61}
            height={32}
            loading="eager"
            unoptimized
            className="h-8 w-auto"
          />
        </Link>

        <JoinWaitlistButton />
      </div>
    </header>
  );
}
