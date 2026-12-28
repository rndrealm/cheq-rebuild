import Link from "next/link";
import { AppRoutes } from "@/lib/routes";
import type { AuthStep } from "../steps";

// In a new tab, so reading the terms doesn't lose your place in signing up
function TermsLink({ className }: { className: string }) {
  return (
    <Link
      href={AppRoutes.terms.path}
      target="_blank"
      rel="noopener"
      className={className}
    >
      Terms of Service
    </Link>
  );
}

/**
 * The auth flow's footer, per step:
 * - email / username / new-password: the terms line (a mistyped email that
 *   landed on sign-up goes back to it with Back)
 * - password: "Forgot Password?" (Figma; not wired to a reset flow yet)
 * - welcome: the legal disclaimer (Figma), grey on the white page
 */
export function AuthFooter({ step }: { step: AuthStep }) {
  if (step === "welcome") {
    return (
      <p className="mx-auto max-w-[432px] text-xs leading-[15px] text-[#8c8c8c]">
        Cheq is a technology and skill-based gaming platform, not a bank or
        licensed financial institution. Funds held in your Cheq wallet are
        subject to our{" "}
        <TermsLink className="font-medium text-[#0b0b0b] underline" /> and are
        not insured against match losses. Participation is strictly limited to
        users 18 years of age or older in eligible jurisdictions.
      </p>
    );
  }

  if (step === "password") {
    return (
      <button
        type="button"
        className="mx-auto block w-70.25 max-w-full rounded-[40px] px-2.5 py-3.75 text-sm leading-4 font-semibold outline-none"
      >
        Forgot Password?
      </button>
    );
  }

  return (
    <p>
      By continuing you agree to our{" "}
      <TermsLink className="font-medium underline" />
    </p>
  );
}

// Which footer a step shows, for AuthScene's `footerKey` (the steps showing
// the terms line share one, so it stays put between them)
export function authFooterKey(step: AuthStep) {
  return step === "password" || step === "welcome" ? step : "terms";
}
