"use client";
import {
  useEffect,
  useEffectEvent,
  useId,
  useState,
  type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { api } from "../../../convex/_generated/api";
import { useConvexMutation } from "@/hooks/use-convex-mutation";
import { Ticket, type TicketFinish } from "@/components/ticket/ticket";
import { useSwapMotion } from "@/components/auth/motion";
import { AuthSlot, SlotText } from "@/components/auth/auth-slot";
import { ContinueButton } from "@/components/auth/continue-button";
import { AuthBackground } from "@/components/auth/visuals/auth-background";
import { EMAIL_PATTERN, isValidEmail } from "@/components/auth/validation";
import { AppRoutes } from "@/lib/routes";

// As on the auth pages
const swap = {
  initial: { opacity: 0, filter: "blur(6px)" },
  animate: { opacity: 1, filter: "blur(0px)" },
  exit: { opacity: 0, filter: "blur(4px)" },
  transition: { duration: 0.2 },
};
// The ticket's flip, from the orange pass to the holo one. Each 180° reads
// as one flip (the front always shows), so 360° is two. One ease-in-out
// curve: starts slow, gathers speed, decelerates to a stop.
const SPIN = 360;
const SPIN_TRANSITION = {
  duration: 1.8,
  // A light ease-in (it gets going quickly) and a long ease-out
  ease: [0.45, 0, 0.2, 1] as [number, number, number, number],
};
// The finish changes at the last edge-on, so the holo side is what lands
const SWAP_AT = SPIN - 90;
const PERSPECTIVE = 700;

const mod = (n: number, m: number) => ((n % m) + m) % m;

const focusOnMount = (el: HTMLElement | null) =>
  el?.focus({ preventScroll: true });

// Email form, then the joined state. Joined is its own history entry, so
// any Back returns to a fresh form instead of leaving the page.
export default function Waitlist() {
  const [joined, setJoined] = useState(false);
  // Returning from joined: focus the field
  const [again, setAgain] = useState(false);
  const [email, setEmail] = useState("");
  const join = useConvexMutation(api.waitlist.join);
  const swapMotion = useSwapMotion(swap);
  const ids = useId();
  const [finish, setFinish] = useState<TicketFinish>("orange");
  const reduced = useReducedMotion();
  // Total turn, 0 (orange) to SPIN (holo). The finish follows it, so an
  // interrupted flip can't leave the wrong one showing.
  const spin = useMotionValue(0);
  // Each half-turn restarts from the far edge: it reads as one continuous
  // spin, but the ticket's back (mirrored) never shows
  const rotateY = useTransform(spin, (a) => mod(a + 90, 180) - 90);
  useMotionValueEvent(spin, "change", (a) =>
    setFinish(a > SWAP_AT ? "holo" : "orange"),
  );

  const flip = (to: TicketFinish) => {
    const target = to === "holo" ? SPIN : 0;
    if (reduced) spin.jump(target);
    else animate(spin, target, SPIN_TRANSITION);
  };

  const startOver = useEffectEvent(() => {
    setEmail("");
    join.reset();
    setAgain(true);
    setJoined(false);
    flip("orange");
  });

  // Back while joined starts over
  useEffect(() => {
    if (!joined) return;
    const onPop = () => startOver();
    addEventListener("popstate", onPop);
    return () => removeEventListener("popstate", onPop);
  }, [joined]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (join.isPending || !isValidEmail(email)) return;
    try {
      await join.mutate({ email });
      history.pushState(null, "");
      setJoined(true);
      flip("holo");
    } catch {
      // Shown in the slot (join.isError)
    }
  };

  // Under the field, as on the auth email step: the design's line until the
  // email is valid, then the submit button
  const slot = () => {
    if (join.isPending || (isValidEmail(email) && !join.isError)) {
      return (
        <ContinueButton
          key="join"
          form={`${ids}-form`}
          label="Join waitlist"
          pending={join.isPending}
        />
      );
    }
    if (join.isError) {
      return (
        <SlotText key="error" role="alert">
          Couldn’t add you. Try again.
        </SlotText>
      );
    }
    return (
      <SlotText key="hint" className="font-display text-[#ffffffb3]">
        Get notified when we go live
      </SlotText>
    );
  };

  return (
    <main className="relative min-h-dvh overflow-hidden bg-white">
      <AuthBackground tone={joined ? "black" : "grey"} variant="circles" />

      <Link
        href={AppRoutes.landing.path}
        // While joined, back to the form
        onClick={(e) => {
          if (!joined) return;
          e.preventDefault();
          history.back();
        }}
        aria-label={joined ? "Back" : "Back to home"}
        // 44px touch area
        className="absolute top-4 left-4 z-10 flex size-6 items-center justify-center rounded-[20px] bg-[#ffffff33] outline-none after:absolute after:-inset-2.5 after:content-[''] focus-visible:ring-2 focus-visible:ring-white sm:top-8 sm:left-8"
      >
        <Image
          src="/media/waitlist/back.svg"
          alt=""
          width={16}
          height={16}
          unoptimized
        />
      </Link>

      <div className="relative flex flex-col items-center px-4 pt-28 sm:pt-39">
        {/* .landing supplies the ticket's window colours */}
        <motion.div
          className="landing"
          style={{ rotateY, transformPerspective: PERSPECTIVE }}
        >
          <Ticket open finish={finish} />
        </motion.div>

        <div className="mt-16 flex w-full max-w-70.25 flex-col items-center gap-8 sm:mt-23">
          <AnimatePresence mode="wait" initial={false}>
            {joined ? (
              <motion.div
                key="joined"
                className="flex w-full flex-col items-center gap-8"
                {...swapMotion}
              >
                <h1
                  ref={focusOnMount}
                  tabIndex={-1}
                  aria-describedby={`${ids}-joined`}
                  className="text-center font-display text-[32px] leading-8 font-semibold text-white outline-none"
                >
                  You’re In!
                </h1>
                <div className="flex w-full flex-col items-center gap-3.25">
                  <p
                    id={`${ids}-joined`}
                    className="flex h-10 items-center px-3 text-center font-display text-sm leading-4 text-[#ffffffb3]"
                  >
                    We’ll let you know when we go live
                  </p>
                  <button
                    type="button"
                    onClick={() => history.back()}
                    className="cursor-pointer rounded-[40px] bg-[#5757574d] px-7 py-4.5 font-display text-sm leading-4 font-medium text-[#ffffff80] transition-colors outline-none hover:text-[#ffffffcc] focus-visible:ring-2 focus-visible:ring-white/60"
                  >
                    Register with another mail
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                className="flex w-full flex-col items-center gap-8"
                {...swapMotion}
              >
                <h1 className="text-center font-display text-[32px] leading-8 font-semibold text-white">
                  Join the Fun
                </h1>
                <div className="flex w-full flex-col gap-3.25">
                <form
                  id={`${ids}-form`}
                  onSubmit={submit}
                  noValidate
                >
                  <label htmlFor={`${ids}-email`} className="sr-only">
                    Email
                  </label>
                  <div className="relative w-full overflow-hidden rounded-[40px] focus-within:ring-2 focus-within:ring-white/60">
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          "linear-gradient(179.52deg, rgba(245,245,245,0.3) 25.159%, rgba(227,227,227,0.3) 343.35%)",
                      }}
                    />
                    <input
                      ref={again ? focusOnMount : undefined}
                      id={`${ids}-email`}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      pattern={EMAIL_PATTERN}
                      required
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (join.isError) join.reset();
                      }}
                      readOnly={join.isPending}
                      className="relative w-full bg-transparent px-7 py-4.5 font-display text-sm leading-4 font-medium text-white outline-none placeholder:text-[#ffffffb3]"
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_-1px_0px_0px_0px_#0000000d,inset_0px_0.5px_2px_0px_#0b0b0b1f,inset_0px_2px_0px_0px_#ffffff33]"
                    />
                  </div>
                </form>
                <AuthSlot>{slot()}</AuthSlot>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
