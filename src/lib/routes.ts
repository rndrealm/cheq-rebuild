export const AppRoutes = {
  // The public landing page
  landing: {
    path: "/",
  },
  // Joining the waitlist (public)
  waitlist: {
    path: "/waitlist",
  },
  // Signing in and signing up: one flow, branching on whether the email has
  // an account
  auth: {
    path: "/auth",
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
  // The dashboard's bet form, the one place bets are opened from in the app
  newBet: {
    path: "/dashboard#new-bet",
  },
  createBet: {
    path: "/create-bet",
  },
  betDetail: {
    path: (id: string) => `/bet/${id}`,
  },
};

// The id of the dashboard's bet form, which `newBet` scrolls to
export const NEW_BET_ID = "new-bet";

// The query param carrying where to go after signing in
export const NEXT_PARAM = "next";

/**
 * The page to go to after signing in: `next` if it's a path on this site,
 * else the dashboard. Anything else (another origin, `//host`) is ignored, so
 * the param can't be used to send people off-site.
 */
export function afterSignInPath(next: string | null | undefined) {
  if (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")) {
    return next;
  }
  return AppRoutes.home.path;
}
