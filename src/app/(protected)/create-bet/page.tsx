"use client";

import { useRouter } from "next/navigation";
import { CreateBetForm } from "@/components/create-bet-form";
import { AppRoutes } from "@/lib/routes";

export default function CreateBetPage() {
  const router = useRouter();
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-79.25 items-center ">
      {/* Straight to the new bet, where it can be shared; replace so Back
          doesn't return to a spent form */}
      <CreateBetForm
        onCreated={(betId) => router.replace(AppRoutes.betDetail.path(betId))}
      />
    </div>
  );
}
