export const AppRoutes = {
  // The public landing page
  landing: {
    path: "/",
  },
  // Joining the waitlist (public)
  waitlist: {
    path: "/waitlist",
  },
  // The legal pages, linked from the footer and sign-in (public)
  terms: {
    path: "/terms",
  },
  privacy: {
    path: "/privacy",
  },
  // What's new, newest first (public)
  changelog: {
    path: "/changelog",
  },
  // Signing in and signing up: one flow, branching on whether the email has
  // an account
  auth: {
    path: "/auth",
  },
  // Picking a username after signing up with Google (signed in)
  chooseUsername: {
    path: "/choose-username",
  },
  // The signed-in dashboard
  home: {
    path: "/dashboard",
  },
  feed: {
    path: "/feed",
    // Feed's "Mine" view: your own bets
    mine: "/feed?view=mine",
  },
  // Opening a bet, on its own page (the dashboard also has the form inline)
  newBet: {
    path: "/create-bet",
  },
  betDetail: {
    path: (id: string) => `/bet/${id}`,
  },
};

// The query param carrying where to go after signing in
export const NEXT_PARAM = "next";

/**
 * The page to go to after signing in: `next` if it's a path on this site,
 * else the dashboard. Anything else (another origin, `//host`) is ignored, so
 * the param can't be used to send people off-site.
 */
export function afterSignInPath(next: string | null | undefined) {
  if (
    next &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.startsWith("/\\")
  ) {
    return next;
  }
  return AppRoutes.home.path;
}
