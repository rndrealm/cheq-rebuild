import type { Metadata } from "next";
import { ChangelogEntry } from "@/components/changelog/changelog-entry";
import { CHANGELOG, REPO_URL } from "@/content/changelog";

export const metadata: Metadata = {
  title: "Changelog · Cheq",
  description: "What’s new in Cheq.",
};

// Every release, newest first
export default function Page() {
  return (
    <div className="max-w-287.75 mx-auto">
      <h1 className="font-geist font-medium text-4xl leading-10 sm:text-[44px] sm:leading-12 tracking-[-0.024em] text-(--landing-heading)">
        Changelog
      </h1>

      <ol className="mt-16">
        {CHANGELOG.map((entry) => (
          <ChangelogEntry key={entry.slug} entry={entry} />
        ))}
      </ol>

      <p className="mt-4 text-[13px] text-(--landing-muted)">
        Every change is on{" "}
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="text-(--landing-heading) underline-offset-4 hover:underline"
        >
          GitHub
        </a>
        .
      </p>
    </div>
  );
}
