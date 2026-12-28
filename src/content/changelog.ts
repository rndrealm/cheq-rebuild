import {
  DEJI_SIGNATURE,
  KUROSAWA_SIGNATURE,
  STEPHEN_SIGNATURE,
  type SignatureData,
} from "./signatures";

/**
 * The public changelog (/changelog), newest first. Each entry is something
 * that shipped, written for the people who use Cheq rather than for
 * developers. Add an entry when something goes out.
 */
export const REPO_URL = "https://github.com/rndrealm/cheq-rebuild";

export type ChangelogAuthor = {
  name: string;
  role: string;
  /** GitHub username: the name links to their profile */
  github: string;
  /** Their photo, in /public */
  avatar: string;
  /** Drawn at the foot of entries this author wrote */
  signature?: SignatureData;
};

export type ChangelogEntry = {
  /** URL fragment for "Copy link" (/changelog#slug) */
  slug: string;
  /** ISO date it went out */
  date: string;
  title: string;
  authors: ChangelogAuthor[];
  /** Short paragraphs, plain text */
  body: string[];
  /**
   * The media card's image, or a clip when `poster` is set (its still, shown
   * while it loads and under reduced motion). Until there is one, the card
   * shows the title.
   */
  media?: { src: string; alt: string; poster?: string };
  /** Pull requests it covers */
  prs?: number[];
};

// Names, roles and photos as on the rndr-realm-lab team page
const DEJI: ChangelogAuthor = {
  name: "Deji",
  role: "Dev",
  github: "Oladejiraji",
  avatar: "/media/team/deji.webp",
  signature: DEJI_SIGNATURE,
};
const STEPHEN: ChangelogAuthor = {
  name: "Stephen",
  role: "Dev",
  github: "Seun-Oyediran",
  avatar: "/media/team/stephen.webp",
  signature: STEPHEN_SIGNATURE,
};
const KUROSAWA: ChangelogAuthor = {
  name: "Kurosawa",
  role: "Product engr.",
  github: "Krsawa",
  avatar: "/media/team/kurosawa.webp",
  signature: KUROSAWA_SIGNATURE,
};

export const CHANGELOG: ChangelogEntry[] = [
  {
    slug: "the-cheq-homepage",
    date: "2026-12-28",
    title: "The Cheq homepage",
    authors: [DEJI, STEPHEN],
    body: [
      "Cheq has a home. The homepage walks through how it works, from picking a token and setting the time to taking on a rival and climbing the leaderboard.",
      "It’s made to be played with. Spin the time picker’s arc, turn the direction wheel, and flick the models in the footer. Rivals face off in 3D, and the leaderboard has a trophy of its own.",
      "Got a question? Ask us anything in the FAQ and get an answer straight away. Our Terms of Service and Privacy Policy are up too, in plain words.",
    ],
    prs: [10, 13, 18, 20, 21, 22],
  },
  {
    slug: "join-the-waitlist",
    date: "2026-12-14",
    title: "Join the waitlist",
    authors: [DEJI],
    media: {
      src: "/media/changelog/waitlist.mp4",
      poster: "/media/changelog/waitlist-poster.jpg",
      alt: "Joining the waitlist: an email typed in, then You’re In!",
    },
    body: [
      "You can now join the Cheq waitlist. Leave your email and we’ll let you know the moment Cheq goes live.",
      "Signing up hands you a ticket for launch day. Used the wrong address? Register with another email from the same page.",
    ],
    prs: [14],
  },
  {
    slug: "introducing-cheq",
    date: "2026-08-10",
    title: "Introducing Cheq",
    authors: [DEJI, KUROSAWA, STEPHEN],
    media: {
      src: "/media/changelog/rndr-x-cheq.mp4",
      poster: "/media/changelog/rndr-x-cheq-poster.jpg",
      alt: "Cheq coins tumbling onto a green background, then the Cheq mark",
    },
    body: [
      "Cheq is where friendly rivalries get something on the line. Pick a token, make a call on where its price is headed, and challenge a friend to take the other side.",
      "There are three kinds of call: will it go up or down, will it hit a price, or which of two tokens will do better. You both put up credits, and when time’s up the market price decides who takes both stakes.",
      "Winning moves you up the leaderboards: top rated, sharpest calls and hottest streak. Friends see your @username and your record, nothing more.",
      "Cheq isn’t live yet. We’re building it now, and we’ll share each step here.",
    ],
  },
];
