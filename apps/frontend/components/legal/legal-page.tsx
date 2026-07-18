import Link from "next/link";
import { BrandMark } from "@/components/ui/brand-mark";
import { TextLink } from "@/components/ui/text-link";
import { PRIVACY_PATH, TERMS_PATH } from "@/constants/legal/legal.constants";
import type { LegalDocument } from "@/types/legal";
import "@/scss/components/legal/legal-page.scss";

export function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <div className="legal_page">
      <header className="legal_page_top">
        <Link className="legal_page_home" href="/" aria-label="Kindred home">
          <BrandMark />
        </Link>
        <nav className="legal_page_nav" aria-label="Legal">
          <TextLink href={TERMS_PATH}>Terms</TextLink>
          <TextLink href={PRIVACY_PATH}>Privacy</TextLink>
        </nav>
      </header>
      <main className="legal_page_main">
        <article className="legal_page_document">
          <h1 className="legal_page_title">{document.title}</h1>
          <p className="legal_page_updated">{document.updated}</p>
          <p className="legal_page_intro">{document.intro}</p>
          {document.sections.map((section) => (
            <section key={section.heading} className="legal_page_section">
              <h2 className="legal_page_heading">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="legal_page_text">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>
      </main>
    </div>
  );
}
