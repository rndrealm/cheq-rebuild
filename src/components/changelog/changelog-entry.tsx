import Image from "next/image";
import { REPO_URL, type ChangelogEntry as Entry } from "@/content/changelog";
import { cn } from "@/lib/utils";
import { CopyLink } from "./copy-link";
import { MediaVideo } from "./media-video";
import { Signature } from "./signature";
import { SignatureFade } from "./signature-fade";

const DATE = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * One release, under a hairline, in two columns: the title and authors on
 * the left (sticky beside a long entry, with the signatures at the foot),
 * and on the right the date, PR links and Copy link, a media card and the
 * text. One column on phones.
 */
export function ChangelogEntry({ entry }: { entry: Entry }) {
  return (
    <li
      id={entry.slug}
      className="scroll-mt-8 border-t border-(--landing-surface-ring) pt-10 pb-16"
    >
      <div className="grid gap-x-20 gap-y-8 md:grid-cols-2">
        <div className="flex flex-col">
          {/* Pushed down by the date row (32px + 12px), so the title tops out
              level with the media card */}
          <div data-entry-head className="md:sticky md:top-8 md:pt-11">
            <h2 className="font-geist text-2xl leading-8 font-medium tracking-[-0.01em] text-balance text-(--landing-heading)">
              {entry.title}
            </h2>
            <Authors entry={entry} />
          </div>
          {/* Desktop: blurs away as it scrolls up into the sticky title and
              authors */}
          <SignatureFade className="hidden pt-10 md:mt-auto md:block">
            <Signatures entry={entry} className="flex" />
          </SignatureFade>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-(--landing-muted)">
              <time dateTime={entry.date} className="tabular-nums">
                {DATE.format(new Date(entry.date))}
              </time>
              {entry.prs?.map((n) => (
                <a
                  key={n}
                  href={`${REPO_URL}/pull/${n}`}
                  target="_blank"
                  rel="noreferrer"
                  className="tabular-nums text-(--ink-faint) transition-colors duration-150 hover:text-(--landing-heading)"
                >
                  #{n}
                </a>
              ))}
            </div>
            <CopyLink slug={entry.slug} />
          </div>
          <MediaCard entry={entry} />
          <div className="mt-10 flex flex-col gap-6">
            {entry.body.map((p) => (
              <p
                key={p}
                className="text-[15px] leading-6 tracking-[-0.01em] text-pretty text-(--landing-muted)"
              >
                {p}
              </p>
            ))}
          </div>
          <Signatures entry={entry} className="mt-8 flex md:hidden" />
        </div>
      </div>
    </li>
  );
}

function Authors({ entry }: { entry: Entry }) {
  return (
    <ul className="mt-7 flex flex-col gap-1">
      {entry.authors.map((a) => (
        <li key={a.github}>
          {/* Pulled 8px left so the avatar stays on the column edge while the
              hover fill has room */}
          <a
            href={`https://github.com/${a.github}`}
            target="_blank"
            rel="noreferrer"
            className="-ml-2 flex w-fit items-center gap-2.5 rounded-xl py-1 pr-3 pl-2 transition-colors duration-150 hover:bg-(--landing-placeholder)"
          >
            <Image
              src={a.avatar}
              alt=""
              width={32}
              height={32}
              className="size-8 shrink-0 rounded-full object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.06)]"
            />
            <div className="text-[13px] leading-5">
              <div className="font-medium text-(--landing-heading)">
                {a.name}
              </div>
              <div className="text-(--landing-muted)">{a.role}</div>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

// The release's clip or image when there is one, otherwise its title on grey
function MediaCard({ entry }: { entry: Entry }) {
  const { media } = entry;
  return (
    <div className="relative aspect-560/292 overflow-hidden rounded-2xl border border-(--landing-surface-ring) bg-(--landing-surface)">
      {media?.poster ? (
        <MediaVideo src={media.src} poster={media.poster} label={media.alt} />
      ) : media ? (
        // eslint-disable-next-line @next/next/no-img-element -- local release art, sized by the card
        <img
          src={media.src}
          alt={media.alt}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <span className="absolute bottom-6 left-6 font-geist text-xl font-medium tracking-[-0.015em] text-(--landing-heading)/80 sm:bottom-8 sm:left-10 sm:text-2xl">
          {entry.title}
        </span>
      )}
    </div>
  );
}

// The authors' signatures, drawn on as they scroll in
function Signatures({
  entry,
  className,
}: {
  entry: Entry;
  className?: string;
}) {
  if (!entry.authors.some((a) => a.signature)) return null;
  return (
    <div className={cn("gap-6", className)}>
      {entry.authors.map(
        (a) =>
          a.signature && (
            <Signature
              key={a.github}
              signature={a.signature}
              label={`Signed by ${a.name}`}
            />
          ),
      )}
    </div>
  );
}
