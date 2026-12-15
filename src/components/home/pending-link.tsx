import { cn } from "@/lib/utils";

/**
 * Stands in for a link whose page doesn't exist yet. It looks the same but
 * isn't focusable or announced as a link, so keyboard and screen reader users
 * don't land on a dead end. Swap it for a <Link> once there's somewhere to go.
 * `label` names an icon-only one (read as an image).
 */
export function PendingLink({
  className,
  label,
  children,
}: {
  className?: string;
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn("cursor-default", className)}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      {children}
    </span>
  );
}
