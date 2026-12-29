import type { Metadata } from "next";
import { NOTICE_VERSION } from "@jintu/contracts";
import { VisitCountingControl } from "@/components/visit-counting";
import { LegalHeader, LegalSection, LegalToc } from "@/components/marketing/legal";

export const metadata: Metadata = {
  title: "Privacy notice",
  description:
    "What Jintu collects, why, how long we keep it, and how to get it deleted.",
  alternates: { canonical: "/privacy" },
};

/**
 * Standalone privacy notice — deliberately its own page and not a section of
 * the Terms, per docs/LEGAL.md §2.3.
 *
 * The version string below is the same constant written to
 * consents.notice_version, so every consent row can be traced to the
 * exact text the person read. If you change anything material on this page,
 * bump NOTICE_VERSION in @jintu/contracts. Do not edit a published version
 * in place.
 *
 * TOC is just the IDs below handed to LegalToc — see that component for why
 * there is no second, hand-typed list of section titles to drift from it.
 */
const SECTIONS = [
  { id: "who-we-are", label: "Who we are" },
  { id: "18-or-older", label: "You must be 18 or older" },
  { id: "what-we-collect", label: "What we collect, and why" },
  { id: "your-choices", label: "What you choose separately" },
  { id: "never-do", label: "What we never do" },
  { id: "where-stored", label: "Where it is stored" },
  { id: "how-long", label: "How long we keep it" },
  { id: "your-rights", label: "Your rights" },
  { id: "changes", label: "Changes to this notice" },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex max-w-[1060px] flex-col gap-8 px-5 py-12 sm:py-16 lg:flex-row lg:items-start lg:gap-18 lg:px-12">
      <LegalToc entries={SECTIONS} />

      <article className="flex min-w-0 max-w-[700px] flex-1 flex-col gap-7">
        <LegalHeader
          title="Privacy notice"
          version={`Version ${NOTICE_VERSION}. This is the notice in force for consents recorded under that version.`}
        />

        <LegalSection id="who-we-are" title="Who we are">
          <p>
            Jintu is a free, self-paced roadmap platform for learning from
            curated free content. We are the data
            fiduciary for the information described here. To reach us about
            anything on this page, write to{" "}
            <a className="underline" href="mailto:privacy@jintu.in">
              privacy@jintu.in
            </a>
            .
          </p>
        </LegalSection>

        <LegalSection id="18-or-older" title="You must be 18 or older">
          <p>
            Jintu is not open to anyone under 18, and we do not knowingly
            collect information about children. Our product tracks your
            progress, streaks and points over time, which is a form of
            profiling, and we are not permitted to do that to a minor. If you
            tell us you are under 18, we will not sign you up.
          </p>
        </LegalSection>

        <LegalSection id="what-we-collect" title="What we collect, and why">
          <dl className="flex flex-col gap-4">
            <Item term="Your email address">
              To sign you in. We send a six-digit code to that address, and
              holding it is how we know it is you. You can add a password
              afterwards if you prefer one; the code always works.
            </Item>
            <Item term="Your mobile number">
              To reach you with the one daily reminder, if you turn reminders
              on. It is not how you sign in, and declining reminders changes
              nothing about what you can use.
            </Item>
            <Item term="Your name and college (optional)">
              To address you properly and to group you with the right batch.
              You can leave both blank.
            </Item>
            <Item term="Your progress">
              Which nodes you finished, what you saved for later, your streak,
              your points and the review cards you write. This is the product
              working; it is also profiling, which is why the 18+ rule exists.
              It is private to you by default.
            </Item>
            <Item term="Your tests and certificates">
              If you take a final test: the questions you were given, your
              score, and when. If you claim a certificate: the name you typed
              on it. A certificate has its own link, and anyone you give that
              link to can see your name, the course, your score and the date.
              Lessons you play without signing in are remembered only on your
              own device.
            </Item>
            <Item term="Your visit, if you say yes">
              If you let Google Analytics count your visit, Google receives
              the pages you open, your kind of phone or computer, and your
              rough location. It puts cookies on your device to recognise it
              next time. Nothing goes to Google Analytics before you say yes.
            </Item>
          </dl>
        </LegalSection>

        <LegalSection id="your-choices" title="What you choose separately">
          <p>
            Each of these is a separate choice. None of them is on until you
            say so, and declining any of them does not affect the service you
            get.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-medium">Reminders</strong> — one
              well-timed daily nudge, on the channel and at the time you pick.
            </li>
            <li>
              <strong className="font-medium">Product analytics</strong> — how
              people move through the app, so we can fix what is confusing.
            </li>
            <li>
              <strong className="font-medium">A public profile</strong> —
              publishing a page about your learning at a shareable link, if
              we ever build one. Off unless you turn it on.
            </li>
            <li>
              <strong className="font-medium">Google Analytics</strong> — lets
              Google count your visits for us, with or without an account. We
              ask on your first visit, and your answer stays on this device.
              Say yes only if you are 18 or older.
            </li>
          </ul>
          <VisitCountingControl notice={NOTICE_VERSION} />
        </LegalSection>

        <LegalSection id="never-do" title="What we never do">
          <ul className="list-disc space-y-2 pl-5">
            <li>Sell your data, or share it with advertisers.</li>
            <li>
              Publish an outcome — an interview, an offer — without documentary
              evidence and your written permission, separately given.
            </li>
            <li>Give your contact details to a college without telling you.</li>
          </ul>
        </LegalSection>

        <LegalSection id="where-stored" title="Where it is stored">
          <p>
            In a database hosted in Mumbai. Some of the services we rely on
            to send messages and watch for errors operate outside India; we
            send them only what they need to do that job. If you say yes to
            Google Analytics, Google may also store that information outside
            India.
          </p>
        </LegalSection>

        <LegalSection id="how-long" title="How long we keep it">
          <p>
            Your progress, streaks, points, review cards, tests and
            certificates: while your account exists. Consent records: kept after withdrawal, because
            the record that consent existed is exactly what the law asks us
            to be able to show.
          </p>
        </LegalSection>

        <LegalSection id="your-rights" title="Your rights">
          <p>
            You can ask us for a copy of what we hold, ask us to correct it,
            ask us to delete it, and withdraw any consent you gave. Withdrawing
            is as easy as giving — one message to the address above, or the
            controls in your account. Withdrawal does not undo what was already
            done while the consent was live.
          </p>
          <p>
            If we get something wrong and you are not satisfied with our
            answer, you can complain to the Data Protection Board of India.
          </p>
        </LegalSection>

        <LegalSection id="changes" title="Changes to this notice">
          <p>
            When this notice changes materially we publish it under a new
            version number rather than editing this one, so it is always
            possible to see which text you agreed to.
          </p>
        </LegalSection>
      </article>
    </main>
  );
}

function Item({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-medium text-ink-900">{term}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}
