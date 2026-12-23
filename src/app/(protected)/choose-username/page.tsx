"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { NEXT_PARAM, afterSignInPath } from "@/lib/routes";
import { useUser } from "@/components/providers/user-provider";
import { AuthScene } from "@/components/auth/auth-scene";
import { AuthPill, EnterSubmits, PillField } from "@/components/auth/auth-field";
import { AuthSlot, SlotText } from "@/components/auth/auth-slot";
import { ContinueButton } from "@/components/auth/continue-button";
import { usernameReason } from "@/components/auth/validation";
import { UsernameField } from "@/app/(auth)/auth/_components/username-field";
import { AUTH_SCENES } from "@/app/(auth)/auth/steps";

const FORM_ID = "choose-username-form";
const ERROR_ID = "choose-username-error";

// Better Auth's code for a username someone else has
const USERNAME_TAKEN = "USERNAME_IS_ALREADY_TAKEN";

/**
 * Right after signing up with Google: the account already exists with a
 * username made from the email, offered here to keep or change. Saving
 * updates Better Auth's user, which copies it to the app's user (the
 * `onUpdate` trigger in convex/auth.ts). Then on to where sign-in was headed.
 */
export default function ChooseUsernamePage() {
  const router = useRouter();
  const destination = afterSignInPath(useSearchParams().get(NEXT_PARAM));
  const user = useUser();
  const [username, setUsername] = useState(user.username);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const reason = usernameReason(username);

  async function save() {
    setError("");
    setLoading(true);
    try {
      if (username.toLowerCase() !== user.username.toLowerCase()) {
        const { error } = await authClient.updateUser({ username });
        if (error) {
          setError(
            error.code === USERNAME_TAKEN
              ? "That username is taken"
              : (error.message ?? "Couldn't save that username"),
          );
          setLoading(false);
          return;
        }
      }
      // Spinner on until the next page takes over
      router.replace(destination);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    if (!e.currentTarget.checkValidity()) {
      e.currentTarget.reportValidity();
      return;
    }
    void save();
  }

  function slot() {
    if (error) {
      return (
        <SlotText key="error" role="alert" className="font-medium text-[#0b0b0b]">
          <span id={ERROR_ID}>{error}</span>
        </SlotText>
      );
    }
    if (loading || !reason) {
      return <ContinueButton key="continue" form={FORM_ID} pending={loading} />;
    }
    return <SlotText key="reason">{reason}</SlotText>;
  }

  return (
    <AuthScene {...AUTH_SCENES.username} error={!!error}>
      <form
        id={FORM_ID}
        onSubmit={handleSubmit}
        noValidate
        className="w-full"
        aria-busy={loading}
      >
        <AuthPill error={!!error}>
          <PillField key="username">
            <UsernameField
              id="choose-username"
              value={username}
              onValueChange={(value) => {
                setUsername(value);
                setError("");
              }}
              busy={loading}
              errorId={error ? ERROR_ID : undefined}
            />
          </PillField>
        </AuthPill>
        <EnterSubmits />
      </form>

      <AuthSlot>{slot()}</AuthSlot>
    </AuthScene>
  );
}
