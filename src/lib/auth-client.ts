import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";
import { convexClient } from "@convex-dev/better-auth/client/plugins";

// No baseURL: requests go to the page's own origin (/api/auth), so it works on
// every domain the app is served from
export const authClient = createAuthClient({
  plugins: [usernameClient(), convexClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
