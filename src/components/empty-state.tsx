import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { AppRoutes } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** Feed with nothing to show: a line saying so and a way to open a bet. */
export function EmptyState({
  message,
  action,
}: {
  message: string;
  action: string;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <p className="text-sm font-medium text-gray-11">{message}</p>
      <Link
        href={AppRoutes.newBet.path}
        className={cn(
          buttonVariants({ variant: "secondary" }),
          // Sits on a light gray panel, so step up from --secondary to stay visible.
          "bg-gray-4 hover:bg-gray-5",
        )}
      >
        {action}
      </Link>
    </div>
  );
}
