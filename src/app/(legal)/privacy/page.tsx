import type { Metadata } from 'next';
import Link from 'next/link';

import {
  RTLegalDocument,
  RTSupportEmail,
  type LegalSection,
} from '@/components/RTLegal';

export const metadata: Metadata = {
  title: 'Privacy Policy | RoundTutor',
  description:
    'What personal data the RoundTutor apps collect, why, and the choices you have.',
};

const SECTIONS: LegalSection[] = [
  {
    id: 'data-we-collect',
    title: 'What we collect',
    body: (
      <ul>
        <li>
          <strong>Account details:</strong> your name, title, gender, phone
          number, email address, school, class, education level and password. We
          store the password only as a one-way hash, so we cannot read it.
        </li>
        <li>
          <strong>Profile photo,</strong> if you add one.
        </li>
        <li>
          <strong>Payments:</strong> the mobile money number, network, amount,
          date, status and reference of each payment or withdrawal, and any note
          a tutor adds to a withdrawal request. We never see your mobile money
          PIN.
        </li>
        <li>
          <strong>Learning activity:</strong> your subscriptions, and the lessons
          you view and like.
        </li>
        <li>
          <strong>Messages:</strong> feedback between students and tutors,
          replies, and announcements tutors send to subscribers.
        </li>
        <li>
          <strong>Lessons:</strong> the videos tutors record or upload, including
          sound, and their descriptions.
        </li>
        <li>
          <strong>Device details:</strong> a notification token and whether you
          use Android or iOS, if you allow notifications. Our servers and
          providers also receive technical data such as your IP address when the
          app connects.
        </li>
      </ul>
    ),
  },
  {
    id: 'permissions',
    title: 'Phone permissions',
    body: (
      <>
        <p>The apps ask for these only for the features that need them:</p>
        <ul>
          <li>
            <strong>Photos and videos:</strong> to choose a profile photo or, in
            the tutor app, a lesson video.
          </li>
          <li>
            <strong>Camera and microphone</strong> (tutor app): to record
            lessons.
          </li>
          <li>
            <strong>Notifications:</strong> to tell you about new lessons and
            messages.
          </li>
        </ul>
        <p>You can turn any of them off in your phone&apos;s settings.</p>
      </>
    ),
  },
  {
    id: 'how-we-use-it',
    title: 'How we use your data',
    body: (
      <>
        <ul>
          <li>To create your account, sign you in and reset your password.</li>
          <li>To provide lessons, subscriptions, messages and notifications.</li>
          <li>To take payments, pay tutors and keep financial records.</li>
          <li>To answer support requests.</li>
          <li>To prevent fraud and abuse, and keep people safe.</li>
          <li>To understand how the service is used and improve it.</li>
          <li>To meet our legal duties.</li>
        </ul>
        <p>
          We do this with your consent, to provide the service you asked for, or
          where the law requires or allows it. We do not sell your personal data,
          and the apps do not show third-party advertising.
        </p>
      </>
    ),
  },
  {
    id: 'who-sees-it',
    title: 'Who can see your data',
    body: (
      <>
        <ul>
          <li>
            <strong>Students see</strong> tutors&apos; profiles, including their
            name, photo, school, class, email address and phone number, along
            with their subjects and lessons.
          </li>
          <li>
            <strong>Tutors see</strong> the name, photo and class of students who
            subscribe to them, when they joined and how much they have paid.
          </li>
          <li>
            <strong>Feedback</strong> is shown in the apps only to the student
            and the tutor in that conversation.
          </li>
          <li>
            <strong>RoundTutor administrators</strong> can access data when they
            need it to run the service, review withdrawals, give support or
            investigate a problem.
          </li>
        </ul>
        <p>
          Profile photos are stored at a web address that does not require
          signing in, so anyone who has the exact link can open the photo.
        </p>
      </>
    ),
  },
  {
    id: 'providers',
    title: 'Companies that help us',
    body: (
      <>
        <p>We share only what each provider needs to do its job:</p>
        <ul>
          <li>
            <strong>MarzPay</strong> and the mobile money networks process
            payments and withdrawals.
          </li>
          <li>
            <strong>Cloudflare</strong> stores and streams lesson videos.
          </li>
          <li>
            <strong>Expo, Google and Apple</strong> deliver notifications, which
            can include the text of a message.
          </li>
          <li>
            <strong>Hosting and email providers</strong> run our servers and send
            account emails, such as password reset codes.
          </li>
        </ul>
        <p>
          Some of these companies may process data outside Uganda. When they do,
          we take the steps the law requires to protect it. We may also share
          data when the law requires it, or to protect someone from harm.
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: (
      <p>
        Many of our students are under 18. They may use RoundTutor only with the
        consent of a parent or guardian. A parent or guardian can email us to see,
        correct or delete their child&apos;s data, or to withdraw consent. If we
        learn that a child has an account without that consent, we will close it
        and delete the data we are not legally required to keep.
      </p>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep data',
    body: (
      <p>
        We keep your data while your account is open. After it closes, we keep
        only what we need for legal, tax and accounting duties, to resolve
        disputes or to prevent fraud, and only for as long as those reasons
        apply.
      </p>
    ),
  },
  {
    id: 'delete-account',
    title: 'Deleting your account',
    body: (
      <>
        <p>
          To delete your student or tutor account, email <RTSupportEmail /> from
          the address on the account with the subject &ldquo;Delete my
          account&rdquo;. If you cannot use that address, include the phone number
          on the account. We will check that the request is yours before we act
          on it.
        </p>
        <ul>
          <li>
            <strong>We delete</strong> your profile, activity and messages and,
            for tutors, your lessons.
          </li>
          <li>
            <strong>We may keep</strong> records of payments and withdrawals, and
            the details needed to identify them. If students have paid for a
            tutor&apos;s lessons, those lessons may stay available until the
            subscriptions end.
          </li>
        </ul>
        <p>
          Deleting the app from your phone does not delete your account. Tutors
          should withdraw their earnings before asking us to delete an account.
        </p>
      </>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your rights',
    body: (
      <>
        <p>
          Under Uganda&apos;s Data Protection and Privacy Act, 2019, you can ask
          us for a copy of your data, ask us to correct or delete it, object to
          how we use it, or withdraw your consent. Email <RTSupportEmail /> to
          make a request.
        </p>
        <p>
          If you are unhappy with our answer, you can complain to Uganda&apos;s
          Personal Data Protection Office.
        </p>
      </>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: (
      <p>
        We protect your data with measures such as password hashing, sign-ins
        that expire, signed links for lesson videos and limits on administrator
        access. No system is completely secure. If a breach affects your data, we
        will notify the authorities and you as the law requires.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes and contact',
    body: (
      <>
        <p>
          We will post any new version of this policy here with a new effective
          date, and tell you in the app or by email before an important change
          takes effect.
        </p>
        <p>
          Questions about privacy: <RTSupportEmail />
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <RTLegalDocument
      title="Privacy Policy"
      intro={
        <p>
          This policy explains what personal data RoundTutor (&ldquo;we&rdquo;,
          &ldquo;us&rdquo;) collects through the student and tutor apps, how we
          use it, and the choices you have. It goes with our{' '}
          <Link href="/terms" className="underline">
            Terms of Service
          </Link>
          .
        </p>
      }
      sections={SECTIONS}
    />
  );
}
