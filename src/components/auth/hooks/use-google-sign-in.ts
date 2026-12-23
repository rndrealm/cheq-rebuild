"use client";

import { useState } from "react";
import { signIn } from "@/lib/auth-client";
import { AppRoutes, NEXT_PARAM } from "@/lib/routes";

// Where a failed Google sign-in lands: back here with `error` added by Better
// Auth (see GOOGLE_ERROR_PARAM), keeping where sign-in was headed
export const GOOGLE_ERROR_PARAM = "error";

function withNext(path: string, next: string) {
  return `${path}?${new URLSearchParams({ [NEXT_PARAM]: next })}`;
}

/**
 * Starts Better Auth's Google sign-in: a full-page redirect to Google, then
 * back to `callbackURL`. A new account goes to pick its username first, and a
 * failure returns to the auth page with an error. Fails with an error until
 * the backend has the Google provider configured.
 */
export function useGoogleSignIn(
  onError: (message: string) => void,
  callbackURL: string,
) {
  const [pending, setPending] = useState(false);

  async function start() {
    setPending(true);
    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL,
        newUserCallbackURL: withNext(AppRoutes.chooseUsername.path, callbackURL),
        errorCallbackURL: withNext(AppRoutes.auth.path, callbackURL),
      });
      if (error) {
        onError(error.message ?? "Couldn't sign in with Google");
        setPending(false);
      }
      // On success the page is on its way to Google, so stay pending
    } catch {
      onError("Something went wrong. Please try again.");
      setPending(false);
    }
  }

  return { start, pending };
}
