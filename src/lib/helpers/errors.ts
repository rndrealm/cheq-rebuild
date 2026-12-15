// Convex wraps server errors as "[CONVEX ...] Uncaught Error: <message> at ...".
// Returns the server's message, or `fallback` when there isn't one.
export function getErrorMessage(error: unknown, fallback: string): string {
  const message = error instanceof Error ? error.message : "";
  const match = message.match(/(?:Uncaught Error: )+(.+?)(?:\n|\s+at |$)/);
  return match?.[1] ?? fallback;
}
