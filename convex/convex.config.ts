import { defineApp } from "convex/server";
import { v } from "convex/values";
import betterAuth from "@convex-dev/better-auth/convex.config";
import rateLimiter from "@convex-dev/rate-limiter/convex.config.js";

const app = defineApp({
  env: {
    // Defaults to https://api.binance.us (prod runs in the US, where
    // binance.com is geo-blocked). Set to https://api.binance.com in dev.
    BINANCE_API_BASE: v.optional(v.string()),
    // Google sign-in. Each deployment has its own OAuth client (Cheq Dev for
    // dev, Cheq for prod); without both, the Google provider is off.
    GOOGLE_CLIENT_ID: v.optional(v.string()),
    GOOGLE_CLIENT_SECRET: v.optional(v.string()),
    // "Ask us anything" in the landing page's FAQ. Without it the box
    // answers that it's unavailable.
    ANTHROPIC_API_KEY: v.optional(v.string()),
  },
});
app.use(betterAuth);
app.use(rateLimiter);

export default app;
