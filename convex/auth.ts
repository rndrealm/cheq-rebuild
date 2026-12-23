import { betterAuth } from "better-auth";
import { username } from "better-auth/plugins/username";
import { createClient, type AuthFunctions } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { components, internal } from "./_generated/api";
import { env } from "./_generated/server";
import authConfig from "./auth.config";
import type { DataModel } from "./_generated/dataModel";
import type { GenericCtx } from "@convex-dev/better-auth";
import {
  REGISTRATION_BONUS,
  DEFAULT_MU,
  DEFAULT_SIGMA,
  DEFAULT_DISPLAY_RATING,
} from "./lib/constants";

const authFunctions: AuthFunctions = internal.auth;

// The hosts the app is served from. Better Auth builds its URLs (Google's
// redirect URI included) from whichever of these a request came through, so
// each one's sign-in returns to itself. Also its trusted origins.
const APP_HOSTS = [
  "cheq.localhost",
  // Dev with Google: Google won't redirect to .localhost
  "cheq.dev.usecheq.app",
  "usecheq.app",
  "www.usecheq.app",
  "cheq-rebuild.vercel.app",
];

// Social sign-ups have no username: one from the email's local part, made
// valid (letters, numbers, _ and ., no dot at either end, 3-30 characters),
// with a number added if it's taken. The user can change it next.
const USERNAME_STEM_LENGTH = 24;
async function generateUsername(ctx: GenericCtx<DataModel>, email: string) {
  let stem = (email.split("@")[0] ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, "")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, USERNAME_STEM_LENGTH);
  if (stem.length < 3) stem = `user${stem}`;
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate =
      attempt === 0 ? stem : `${stem}${Math.floor(1000 + Math.random() * 9000)}`;
    const taken = await ctx.runQuery(components.betterAuth.adapter.findOne, {
      model: "user",
      where: [{ field: "username", value: candidate }],
    });
    if (!taken) return candidate;
  }
  return `${stem}${Date.now().toString(36)}`;
}

export const authComponent = createClient<DataModel>(components.betterAuth, {
  authFunctions,
  triggers: {
    user: {
      onCreate: async (ctx, doc) => {
        const now = Date.now();
        const userId = await ctx.db.insert("users", {
          authId: doc._id,
          name: doc.name,
          username: doc.username ?? doc.name,
          points: REGISTRATION_BONUS,
          level: 1,
          xp: 0,
          mu: DEFAULT_MU,
          sigma: DEFAULT_SIGMA,
          displayRating: DEFAULT_DISPLAY_RATING,
          currentStreak: 0,
          longestStreak: 0,
          lastActiveAt: now,
        });

        await ctx.db.insert("pointTransactions", {
          userId,
          amount: REGISTRATION_BONUS,
          type: "registration_bonus",
        });
      },
      // A changed username (e.g. picked after signing up with Google) is
      // copied to the app's user
      onUpdate: async (ctx, doc, oldDoc) => {
        if (!doc.username || doc.username === oldDoc.username) return;
        const user = await ctx.db
          .query("users")
          .withIndex("by_authId", (q) => q.eq("authId", doc._id))
          .unique();
        if (user) await ctx.db.patch(user._id, { username: doc.username });
      },
    },
  },
});

export const createAuth = (ctx: GenericCtx<DataModel>) => {
  return betterAuth({
    baseURL: {
      allowedHosts: APP_HOSTS,
      // Requests that don't come through the app (e.g. Convex fetching the
      // JWKS) use the Convex site itself
      fallback: process.env.CONVEX_SITE_URL,
    },
    database: authComponent.adapter(ctx),
    emailAndPassword: {
      enabled: true,
    },
    socialProviders:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
              // Lets someone signed into several Google accounts pick one
              prompt: "select_account",
            },
          }
        : undefined,
    account: {
      // Google verifies emails, so signing in with Google under an email that
      // already has a password account joins that account
      accountLinking: { enabled: true, trustedProviders: ["google"] },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            if (user.username) return;
            const username = await generateUsername(ctx, user.email);
            return {
              data: { ...user, username, displayUsername: username },
            };
          },
        },
      },
    },
    plugins: [
      username(),
      convex({ authConfig }),
    ],
  });
};

export const { getAuthUser } = authComponent.clientApi();
export const { onCreate, onUpdate, onDelete } = authComponent.triggersApi();
