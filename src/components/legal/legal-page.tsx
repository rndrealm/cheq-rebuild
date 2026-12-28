import { cn } from "@/lib/utils";
import { LEGAL_CONTACT } from "./contact";

// A text page: its title and when it last changed, then its sections
export function LegalPage({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  // e.g. "December 28, 2026"
  updated: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <article className="max-w-2xl mx-auto">
      <header className="pb-10 sm:pb-12">
        <h1 className="font-geist font-medium text-4xl leading-10 sm:text-[44px] sm:leading-12 tracking-[-0.024em] text-(--landing-heading)">
          {title}
        </h1>
        <p className="pt-3 text-sm leading-5 text-(--landing-muted)">
          Last updated {updated}
        </p>
        {intro && <div className={cn(BODY, "pt-8")}>{intro}</div>}
      </header>
      <div className="flex flex-col gap-10">{children}</div>
    </article>
  );
}

const BODY =
  "flex flex-col gap-4 text-[15px] leading-6 tracking-[-0.01em] text-(--landing-muted) [&_strong]:font-medium [&_strong]:text-(--landing-heading) [&_a]:text-(--landing-heading) [&_a]:underline [&_a]:underline-offset-2";

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="pb-3 font-geist font-medium text-lg leading-7 tracking-[-0.02em] text-(--landing-heading)">
        {title}
      </h2>
      <div className={BODY}>{children}</div>
    </section>
  );
}

// A plain bulleted list in a section
export function LegalList({ children }: { children: React.ReactNode }) {
  return (
    <ul className="flex flex-col gap-2 pl-5 list-disc marker:text-(--ink-faint)">
      {children}
    </ul>
  );
}

// The contact address, as a link that opens an email to it
export function ContactLink() {
  return <a href={`mailto:${LEGAL_CONTACT}`}>{LEGAL_CONTACT}</a>;
}
