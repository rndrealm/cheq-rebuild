// eslint-disable-next-line no-restricted-imports -- the waitlist is for people without accounts
import { mutation } from "./_generated/server";
import { v } from "convex/values";

// Matches EMAIL_PATTERN in src/components/auth/validation.ts
const WAITLIST_EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
// SMTP's limit
const MAX_LENGTH = 254;

// Repeat signups succeed silently, so it never reveals who's on the list
export const join = mutation({
  args: { email: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    if (email.length > MAX_LENGTH || !WAITLIST_EMAIL.test(email)) {
      throw new Error("Invalid email");
    }
    const existing = await ctx.db
      .query("waitlist")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (!existing) await ctx.db.insert("waitlist", { email });
    return null;
  },
});
