# Cheq

A play-money prediction game for memecoins. Wager virtual points on token price movements, challenge friends head-to-head, and climb the leaderboard -- all the fun of degen trading with none of the downside.

## What is Cheq?

Cheq lets you prove your crypto prediction skills against friends without real money. Search for any memecoin, pick a direction or target price, set your wager, and challenge an opponent. The app handles resolution automatically using live price data from DexScreener.

No wallets. No real money. Just bragging rights.

## Features

- **Three bet types** -- Up/Down (price direction), Hit Price (touch target before deadline), Token vs Token (percentage gain comparison)
- **Challenge system** -- Challenge friends by username, accept/decline/counter-propose wagers (up to 3 rounds)
- **Automatic resolution** -- Scheduled functions resolve bets at deadline; hit-price bets poll every 30 seconds for instant wins
- **Skill ratings** -- Bayesian ranking via OpenSkill so the leaderboard reflects actual prediction skill, not just volume
- **Rivalries** -- Every head-to-head matchup is tracked with win/loss records and streaks
- **Leaderboards** -- Top Rated, Sharpest (win rate), and On Fire (current streak)
- **Progression** -- XP, levels (21 tiers), and 7 earnable badges (First Blood, Hot Streak, Underdog, etc.)
- **Notifications** -- In-app alerts for challenges, results, badges, and streaks

## Points Economy

| Event | Points |
|---|---|
| Registration bonus | +500 |
| Weekly top-up (active users) | +100 |
| Daily streak bonus | +10 base, 1.5x/day (cap 10 days) |
| Wager range | 10 -- 500 per bet |
| Win | Full pot (your wager + opponent's) |
| Lose | Wager already deducted |
| Tie | Both wagers returned |

Max 5 active/pending bets per user. Challenges expire after 24 hours.

## Tech Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS 4, shadcn/ui, TanStack Form
- **Backend:** Convex (database, serverless functions, scheduled jobs, real-time subscriptions)
- **Auth:** Better Auth via Convex (Google/email)
- **Ratings:** OpenSkill (Weng-Lin Bayesian model)
- **Price Data:** DexScreener API (fallback: GeckoTerminal)
- **Testing:** Vitest, convex-test

## Getting Started

### Prerequisites

- Node.js 24 (`nvm use` reads `.nvmrc`)
- [pnpm](https://pnpm.io/)

### Install

```bash
pnpm install
```

### Environment

Copy `.env.local.example` to `.env.local` and fill in the required values (Convex deployment URL, auth secrets, etc.).

### Development

```bash
pnpm dev
```

Starts the Next.js dev server and Convex dev server together via Portless.

The app is served at `https://cheq.localhost`, and at
`https://cheq.dev.usecheq.app` for Google sign-in (Google won't redirect to
`.localhost`). Portless's proxy is shared by every project on the machine, and
whichever starts it first picks its TLDs, so start it yourself with both:

```bash
pnpm exec portless proxy stop
pnpm exec portless proxy start --tld localhost --tld dev.usecheq.app
```

If sign-in fails with "Invalid origin", the proxy was started without
`dev.usecheq.app`: restart it as above, then restart `pnpm dev`.

### Google sign-in

Each Convex deployment has its own Google OAuth client: "Cheq Dev" for dev,
with the redirect URI `https://cheq.dev.usecheq.app/api/auth/callback/google`,
and "Cheq" for prod, with `https://usecheq.app/...` and
`https://www.usecheq.app/...` (same path). Set its ID and secret on the
deployment (add `--prod` for prod); piping keeps them out of shell history:

```bash
pbpaste | pnpm exec convex env set GOOGLE_CLIENT_ID
pbpaste | pnpm exec convex env set GOOGLE_CLIENT_SECRET
```

Without them the Google button reports an error. `redirect_uri_mismatch` means
the URI isn't registered on that client; `invalid_client` means the ID or
secret belongs to the other environment.

### Testing

```bash
pnpm test        # watch mode
pnpm test:run    # single run
```

## Deployment

### Convex (backend)

```bash
npx convex deploy
```

This targets your project's production deployment when `CONVEX_DEPLOYMENT` is set in `.env.local`, or uses `CONVEX_DEPLOY_KEY` in CI.

Set production environment variables:

```bash
npx convex env set VARIABLE_NAME value
```

### Full deploy (Convex + Next.js)

```bash
npx convex deploy --cmd 'pnpm build'
```

## Project Structure

```
src/
  app/
    (auth)/          # Sign in / sign up pages
    (protected)/     # Main app (feed, create bet, bet detail)
    api/auth/        # Better Auth API route
  components/        # UI components
  hooks/             # Custom React hooks
  lib/               # Utilities (cn, etc.)

convex/
  schema.ts          # Database schema
  bets.ts            # Bet queries and mutations
  betActions.ts      # Bet creation action (price fetching)
  resolution.ts      # Bet resolution logic
  points.ts          # Points management
  progression.ts     # XP and leveling
  badges.ts          # Badge checks and awards
  rivalries.ts       # Head-to-head tracking
  leaderboards.ts    # Leaderboard queries
  notifications.ts   # In-app notifications
  crons.ts           # Scheduled jobs (polling, top-ups, expiry)
  lib/
    constants.ts     # All tunable game parameters
    rating.ts        # OpenSkill rating helpers
    prices.ts        # DexScreener/GeckoTerminal price fetching
```
