import type { Metadata } from "next";
import Waitlist from "@/components/waitlist/waitlist";

export const metadata: Metadata = {
  title: "Join the waitlist · Cheq",
  description: "Get notified when Cheq goes live.",
};

export default function Page() {
  return <Waitlist />;
}
