import type { Metadata } from "next";
import Link from "next/link";
import {
  ContactLink,
  LegalList,
  LegalPage,
  LegalSection,
} from "@/components/legal/legal-page";
import { LEGAL_UPDATED } from "@/components/legal/contact";
import { AppRoutes } from "@/lib/routes";
import {
  CHALLENGE_EXPIRY_MS,
  MAX_ACTIVE_BETS,
  MAX_COUNTER_ROUNDS,
  MAX_WAGER,
  MIN_WAGER,
} from "../../../../convex/lib/constants";

export const metadata: Metadata = {
  title: "Terms of Service · Cheq",
  description: "The rules for using Cheq, its credits and its wagers.",
};

const EXPIRY_HOURS = CHALLENGE_EXPIRY_MS / 3_600_000;

export default function Page() {
  return (
    <LegalPage
      title="Terms of Service"
      updated={LEGAL_UPDATED}
      intro={
        <p>
          These terms cover your use of Cheq, a platform where friends and
          rivals make wagers on crypto prices using credits. By creating an
          account or using Cheq, you agree to them. If you don’t agree, please
          don’t use Cheq.
        </p>
      }
    >
      <LegalSection title="Who can use Cheq">
        <p>
          You must be at least 18 years old and live somewhere wagering of this
          kind is legal. It’s up to you to check the rules where you are. We may
          ask you to confirm your age or location, and we may limit where Cheq
          is available.
        </p>
        <p>
          One account per person. The details you give us must be accurate and
          belong to you.
        </p>
      </LegalSection>

      <LegalSection title="Your account">
        <p>
          You can sign in with Google or with your email. Keep your sign-in
          secure: you’re responsible for everything that happens on your
          account. Your username is shown to other players, so don’t pick one
          that impersonates someone or is offensive. We may ask you to change
          it.
        </p>
      </LegalSection>

      <LegalSection title="Credits">
        <p>
          Credits are Cheq’s unit of value, used to make and settle wagers. One
          credit is worth one US dollar. Credits can be exchanged for US
          dollars, subject to eligibility checks, local rules and any conditions
          we show you at the time.
        </p>
        <p>
          Cheq is not a bank or a licensed financial institution. Credits aren’t
          a deposit, don’t earn interest and aren’t insured against losses on
          wagers.
        </p>
      </LegalSection>

      <LegalSection title="Wagers">
        <p>
          A wager is a call on a token’s price: whether it goes up or down,
          whether it hits a price, or which of two tokens does better. You put
          up credits and another player takes the other side with theirs.
        </p>
        <LegalList>
          <li>
            A wager is between {MIN_WAGER} and {MAX_WAGER} credits, and you can
            have up to {MAX_ACTIVE_BETS} live at once.
          </li>
          <li>
            An opponent can counter your stake, up to {MAX_COUNTER_ROUNDS}{" "}
            times.
          </li>
          <li>
            A challenge stays open for {`${EXPIRY_HOURS} hours`}. If nobody
            accepts it, it expires and your credits come back. You can cancel it
            any time before it’s accepted.
          </li>
          <li>
            Once accepted, a wager can’t be cancelled. When its time is up, the
            market price decides it and the winner takes both stakes. In a tie,
            both players get their stake back.
          </li>
        </LegalList>
        <p>
          Prices come from Binance. If we can’t get a reliable price to settle a
          wager, we may cancel it and return both stakes. Settled results are
          final, except where we find an error or a breach of these terms.
        </p>
      </LegalSection>

      <LegalSection title="Playing fair">
        <p>Don’t use Cheq to cheat or to harm other players. That means no:</p>
        <LegalList>
          <li>more than one account, or using someone else’s</li>
          <li>arranging results with other players</li>
          <li>bots, scripts or automated play</li>
          <li>exploiting bugs, or getting into parts of Cheq you shouldn’t</li>
          <li>harassing, threatening or impersonating anyone</li>
        </LegalList>
        <p>
          If we find any of this, we may cancel the wagers involved, remove
          credits gained from it, and suspend or close the accounts concerned.
        </p>
      </LegalSection>

      <LegalSection title="Risk">
        <p>
          Wagering involves risk: you can lose the credits you put up. Only
          wager what you’re comfortable losing. Nothing on Cheq is financial
          advice, and token prices can move fast and without warning.
        </p>
      </LegalSection>

      <LegalSection title="Cheq is in beta">
        <p>
          Cheq is still being built. Features, credit amounts, wager rules and
          limits may change as we improve it, and things may sometimes break or
          be unavailable. We’ll try to give notice of changes that matter.
        </p>
      </LegalSection>

      <LegalSection title="Closing your account">
        <p>
          You can stop using Cheq and ask us to close your account at any time.
          We may suspend or close an account that breaks these terms, or where
          the law requires it. Wagers already accepted are settled first. How we
          handle your data afterwards is set out in our{" "}
          <Link href={AppRoutes.privacy.path}>Privacy Policy</Link>.
        </p>
      </LegalSection>

      <LegalSection title="Our responsibility">
        <p>
          We provide Cheq as it is and as available. To the extent the law
          allows, we aren’t liable for indirect losses, or for losses caused by
          things outside our control, such as outages at the services we rely on
          or errors in price data. Nothing here limits rights you have by law
          that can’t be limited.
        </p>
      </LegalSection>

      <LegalSection title="Changes to these terms">
        <p>
          We may update these terms. When we do, we’ll change the date at the
          top, and for changes that matter we’ll let you know in Cheq. Using
          Cheq after a change means you accept the new terms.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about these terms? Write to us at <ContactLink />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
