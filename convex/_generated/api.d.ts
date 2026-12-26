/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as __tests___helpers from "../__tests__/helpers.js";
import type * as ask from "../ask.js";
import type * as auth from "../auth.js";
import type * as badges from "../badges.js";
import type * as betActions from "../betActions.js";
import type * as bets from "../bets.js";
import type * as chartSeries from "../chartSeries.js";
import type * as charts from "../charts.js";
import type * as checkpoints from "../checkpoints.js";
import type * as crons from "../crons.js";
import type * as http from "../http.js";
import type * as leaderboards from "../leaderboards.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_betProgress from "../lib/betProgress.js";
import type * as lib_chart from "../lib/chart.js";
import type * as lib_charts from "../lib/charts.js";
import type * as lib_checkpoints from "../lib/checkpoints.js";
import type * as lib_constants from "../lib/constants.js";
import type * as lib_functions from "../lib/functions.js";
import type * as lib_market from "../lib/market.js";
import type * as lib_prices from "../lib/prices.js";
import type * as lib_rating from "../lib/rating.js";
import type * as lib_tokens from "../lib/tokens.js";
import type * as lib_touch from "../lib/touch.js";
import type * as market from "../market.js";
import type * as notifications from "../notifications.js";
import type * as points from "../points.js";
import type * as progression from "../progression.js";
import type * as resolution from "../resolution.js";
import type * as resolutionHelpers from "../resolutionHelpers.js";
import type * as rivalries from "../rivalries.js";
import type * as seed from "../seed.js";
import type * as tokens from "../tokens.js";
import type * as users from "../users.js";
import type * as waitlist from "../waitlist.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "__tests__/helpers": typeof __tests___helpers;
  ask: typeof ask;
  auth: typeof auth;
  badges: typeof badges;
  betActions: typeof betActions;
  bets: typeof bets;
  chartSeries: typeof chartSeries;
  charts: typeof charts;
  checkpoints: typeof checkpoints;
  crons: typeof crons;
  http: typeof http;
  leaderboards: typeof leaderboards;
  "lib/auth": typeof lib_auth;
  "lib/betProgress": typeof lib_betProgress;
  "lib/chart": typeof lib_chart;
  "lib/charts": typeof lib_charts;
  "lib/checkpoints": typeof lib_checkpoints;
  "lib/constants": typeof lib_constants;
  "lib/functions": typeof lib_functions;
  "lib/market": typeof lib_market;
  "lib/prices": typeof lib_prices;
  "lib/rating": typeof lib_rating;
  "lib/tokens": typeof lib_tokens;
  "lib/touch": typeof lib_touch;
  market: typeof market;
  notifications: typeof notifications;
  points: typeof points;
  progression: typeof progression;
  resolution: typeof resolution;
  resolutionHelpers: typeof resolutionHelpers;
  rivalries: typeof rivalries;
  seed: typeof seed;
  tokens: typeof tokens;
  users: typeof users;
  waitlist: typeof waitlist;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  betterAuth: import("@convex-dev/better-auth/_generated/component.js").ComponentApi<"betterAuth">;
  rateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"rateLimiter">;
};
