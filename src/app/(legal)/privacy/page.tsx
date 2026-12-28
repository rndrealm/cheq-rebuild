import type { Metadata } from "next";
import {
  ContactLink,
  LegalList,
  LegalPage,
  LegalSection,
} from "@/components/legal/legal-page";
import { LEGAL_UPDATED } from "@/components/legal/contact";

export const metadata: Metadata = {
  title: "Privacy Policy · Cheq",
  description: "What Cheq collects, why, and the choices you have.",
};

export default function Page() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated={LEGAL_UPDATED}
      intro={
        <p>
          This policy explains what we collect when you use Cheq, why we collect
          it, and what you can do about it. We collect only what we need to run
          Cheq. We don’t sell your data and we don’t show ads.
        </p>
      }
    >
      <LegalSection title="What we collect">
        <LegalList>
          <li>
            <strong>Your account:</strong> your email, name and username. If you
            sign in with Google, we also get your name, email and profile photo
            from Google.
          </li>
          <li>
            <strong>Your activity:</strong> the wagers you make and accept,
            their results, your credits, rating, streaks, badges and
            notifications.
          </li>
          <li>
            <strong>The waitlist:</strong> your email, if you join it.
          </li>
          <li>
            <strong>Questions you ask:</strong> what you type into “Ask us
            anything” on our homepage, along with a random ID kept in your
            browser so we can limit how many questions one visitor sends.
          </li>
          <li>
            <strong>Technical details:</strong> basic information such as your
            IP address and browser, which our hosting providers log to keep Cheq
            running and secure.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="How we use it">
        <LegalList>
          <li>To create your account and sign you in</li>
          <li>To run your wagers, settle them and keep your credits right</li>
          <li>To show leaderboards and notify you about your wagers</li>
          <li>To answer the questions you ask on our homepage</li>
          <li>To prevent fraud and abuse, and to keep Cheq secure</li>
          <li>To tell you when Cheq launches, if you joined the waitlist</li>
          <li>To meet our legal obligations</li>
        </LegalList>
      </LegalSection>

      <LegalSection title="What other players see">
        <p>
          Other players see your username, profile photo and record: your wagers
          with them, your results, rating and streaks, and where you rank on the
          leaderboards. They don’t see your email or your name.
        </p>
      </LegalSection>

      <LegalSection title="Who we share it with">
        <p>
          We share data only with the services that help us run Cheq, and only
          what each one needs:
        </p>
        <LegalList>
          <li>
            our hosting and database providers, which store and serve Cheq
          </li>
          <li>Google, if you choose to sign in with it</li>
          <li>
            Anthropic, which writes the answers to questions asked on our
            homepage
          </li>
        </LegalList>
        <p>
          Token prices come from Binance; we don’t send Binance anything about
          you. We may also share data when the law requires it, or to protect
          players and Cheq from fraud or harm.
        </p>
      </LegalSection>

      <LegalSection title="Cookies and storage">
        <p>
          We use one cookie to keep you signed in. Your browser also stores a
          few small settings, such as your preferences and the ID used for
          homepage questions. We don’t use advertising or tracking cookies.
        </p>
      </LegalSection>

      <LegalSection title="How long we keep it">
        <p>
          We keep your account data for as long as you have an account. If you
          close it, we delete or anonymise your data, except records we must
          keep for legal, tax or fraud-prevention reasons, which we keep only as
          long as needed. Waitlist emails are deleted when you ask, or when we
          no longer need them.
        </p>
      </LegalSection>

      <LegalSection title="Your choices">
        <p>
          You can ask us for a copy of your data, to correct it, or to delete
          it, and you can change your username in Cheq. Depending on where you
          live, you may have other rights over your data too. Write to us at{" "}
          <ContactLink /> and we’ll respond within 30 days.
        </p>
      </LegalSection>

      <LegalSection title="Security">
        <p>
          We protect your data with encryption in transit and access controls,
          and we limit who can see it. No service is perfectly secure, so keep
          your sign-in details private and tell us if you think your account has
          been accessed.
        </p>
      </LegalSection>

      <LegalSection title="Age">
        <p>
          Cheq is for people aged 18 and over. We don’t knowingly collect data
          from anyone younger. If you believe someone under 18 is using Cheq,
          let us know and we’ll remove their account.
        </p>
      </LegalSection>

      <LegalSection title="Changes to this policy">
        <p>
          We may update this policy. When we do, we’ll change the date at the
          top, and for changes that matter we’ll let you know in Cheq.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about your privacy? Write to us at <ContactLink />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
