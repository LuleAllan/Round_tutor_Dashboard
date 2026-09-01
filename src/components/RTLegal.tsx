import type { ReactNode } from 'react';

import { LEGAL_EFFECTIVE_DATE, SUPPORT_EMAIL } from '@/constants/legal';

export type LegalSection = {
  /** Doubles as the URL fragment, so keep it stable once published. */
  id: string;
  title: string;
  body: ReactNode;
};

/** The shared shape of a public legal page: intro, contents, numbered sections. */
export function RTLegalDocument({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <article className="leading-7 [&_ul>li]:mt-2 [&_p+p]:mt-3 [&_ul+p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
      <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-rt-muted">
        Effective {LEGAL_EFFECTIVE_DATE}
      </p>
      <div className="mt-6">{intro}</div>

      <nav aria-label="Contents" className="rt-card mt-8 p-5">
        <h2 className="text-sm font-bold">Contents</h2>
        <ol className="mt-2 list-decimal pl-5 text-sm sm:columns-2 sm:gap-8">
          {sections.map((section) => (
            <li key={section.id} className="break-inside-avoid">
              <a href={`#${section.id}`} className="hover:underline">
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {sections.map((section, index) => (
        <section key={section.id} id={section.id} className="mt-10 scroll-mt-6">
          <h2 className="mb-3 text-xl font-bold tracking-tight">
            {index + 1}. {section.title}
          </h2>
          {section.body}
        </section>
      ))}
    </article>
  );
}

export function RTSupportEmail() {
  return (
    <a
      href={`mailto:${SUPPORT_EMAIL}`}
      className="font-semibold text-(--rt-ink-pink) underline underline-offset-2"
    >
      {SUPPORT_EMAIL}
    </a>
  );
}
