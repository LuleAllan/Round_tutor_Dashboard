import type { Metadata } from 'next';
import Link from 'next/link';

import {
  RTLegalDocument,
  RTSupportEmail,
  type LegalSection,
} from '@/components/RTLegal';

export const metadata: Metadata = {
  title: 'Terms of Service | RoundTutor',
  description: 'The terms for using the RoundTutor student and tutor apps.',
};

const SECTIONS: LegalSection[] = [
  {
    id: 'service',
    title: 'What RoundTutor does',
    body: (
      <p>
        Tutors use RoundTutor to publish lessons: topic shorts,
        past-paper walkthroughs and live sessions. Students subscribe to
        watch them, and can send a tutor private feedback about a lesson. Tutors
        are responsible for the lessons they publish. We do not promise any
        particular exam result.
      </p>
    ),
  },
  {
    id: 'eligibility',
    title: 'Students under 18',
    body: (
      <p>
        If you are under 18, you need the permission of a parent or guardian to
        create an account, and they must agree to these terms for you. They
        should also approve any payment you make. Tutors must be at least 18.
      </p>
    ),
  },
  {
    id: 'accounts',
    title: 'Your account',
    body: (
      <ul>
        <li>Give accurate details when you sign up, and keep them up to date.</li>
        <li>
          Keep your password private, and do not share your account. Tell us
          promptly if you think someone else has used it.
        </li>
        <li>
          Use a phone number and email address that belong to you, or that you
          have permission to use.
        </li>
      </ul>
    ),
  },
  {
    id: 'subscriptions',
    title: 'Subscriptions and payments',
    body: (
      <>
        <p>
          A subscription covers one tutor&apos;s subject and the lesson
          categories you choose, for the number of months you choose at checkout.
        </p>
        <ul>
          <li>
            Tutors set their own prices. The total shown before you pay includes
            the payment provider&apos;s processing fee.
          </li>
          <li>
            You pay by mobile money, by approving a prompt on your phone. Your
            subscription starts when the payment is confirmed. If you approve
            the prompt late, the payment can still go through.
          </li>
          <li>
            Subscriptions do not renew automatically. Access ends when the
            period you paid for ends, unless you pay again.
          </li>
          <li>
            A price change does not affect a subscription you have already paid
            for.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'refunds',
    title: 'Refunds',
    body: (
      <>
        <p>
          Payments are generally not refundable once you have access to the
          lessons. Contact us if you were charged twice, were charged without
          receiving access, or lost access to lessons you had paid for because
          of a problem on our side. We will look into it and restore your access
          or refund you, as appropriate.
        </p>
        <p>This does not limit any refund right you have by law.</p>
      </>
    ),
  },
  {
    id: 'tutors',
    title: 'Terms for tutors',
    body: (
      <ul>
        <li>
          You keep 70% of the subscription price you set, and RoundTutor keeps
          30%. The processing fee added at checkout is not part of that price.
          We will give you notice before changing this split.
        </li>
        <li>
          You can request a withdrawal to a mobile money number from the tutor
          app. We review each request and may reject it, giving a reason. The
          app shows the minimum amount and any transfer charge.
        </li>
        <li>
          Check the number you give us. We may be unable to recover money sent
          to a wrong number that you provided.
        </li>
        <li>
          We may hold a withdrawal while we investigate suspected fraud, a
          payment dispute or a breach of these terms.
        </li>
        <li>You are responsible for any tax due on your earnings.</li>
        <li>
          Get any permission you need before recording in a school. Do not record
          identifiable students without their consent and, if they are under 18,
          the consent of a parent or guardian.
        </li>
      </ul>
    ),
  },
  {
    id: 'content',
    title: 'Lessons and ownership',
    body: (
      <>
        <p>
          Tutors keep ownership of the lessons they create. By publishing a
          lesson, a tutor gives RoundTutor permission to store, process, display
          and stream it in order to run and promote the service. That permission
          ends when the lesson is removed, except where we need to keep it to
          honour subscriptions already paid for or to meet a legal duty.
        </p>
        <p>
          Tutors must have the right to use everything in their lessons,
          including textbook pages and past papers.
        </p>
        <p>
          Students may watch lessons for their own study. You may not download,
          record, copy, share or resell them without the tutor&apos;s permission.
        </p>
        <p>
          If you believe a lesson uses your work without permission, email us
          with the lesson&apos;s name and proof that the work is yours.
        </p>
      </>
    ),
  },
  {
    id: 'conduct',
    title: 'Acceptable use',
    body: (
      <>
        <p>Do not use RoundTutor to:</p>
        <ul>
          <li>harass, threaten, exploit or endanger anyone, especially a child;</li>
          <li>
            publish or send anything unlawful, sexual, hateful, fraudulent or
            misleading;
          </li>
          <li>impersonate another person or school;</li>
          <li>
            get around payment or access limits, or interfere with the service
            or its security.
          </li>
        </ul>
        <p>
          Report harmful content or behaviour to <RTSupportEmail />.
        </p>
      </>
    ),
  },
  {
    id: 'termination',
    title: 'Suspending or closing an account',
    body: (
      <>
        <p>
          You can ask us to close your account at any time. The{' '}
          <Link href="/privacy#delete-account" className="underline">
            Privacy Policy
          </Link>{' '}
          explains how, and what we need to keep.
        </p>
        <p>
          We may remove content, or suspend or close an account, if these terms
          are seriously or repeatedly broken, if the law requires it, or to
          protect other people. Where we can, we will tell you why. You can ask
          us to review the decision. Closing a tutor&apos;s account does not
          cancel earnings properly due to them.
        </p>
      </>
    ),
  },
  {
    id: 'liability',
    title: 'Availability and liability',
    body: (
      <>
        <p>
          We work to keep RoundTutor available, but it may sometimes be
          interrupted, including by problems with mobile networks or payment
          providers.
        </p>
        <p>
          As far as the law allows, RoundTutor is not liable for indirect losses,
          or for losses caused by something outside our reasonable control.
          Nothing in these terms excludes liability that cannot legally be
          excluded.
        </p>
      </>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    body: (
      <p>
        We may update these terms. We will post the new version here with a new
        effective date, and tell you in the app or by email before an important
        change takes effect. If you do not agree with a change, you can stop
        using RoundTutor and ask us to close your account.
      </p>
    ),
  },
  {
    id: 'law',
    title: 'Governing law and contact',
    body: (
      <>
        <p>
          The laws of Uganda govern these terms, and disputes go to the courts of
          Uganda. Please contact us first so we can try to resolve the problem.
        </p>
        <p>
          Email: <RTSupportEmail />
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <RTLegalDocument
      title="Terms of Service"
      intro={
        <p>
          These terms are an agreement between you and RoundTutor
          (&ldquo;we&rdquo;, &ldquo;us&rdquo;). They apply when you use the
          RoundTutor student or tutor app. By creating an account or using the
          apps, you agree to them. Our{' '}
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>{' '}
          explains how we handle your personal data.
        </p>
      }
      sections={SECTIONS}
    />
  );
}
