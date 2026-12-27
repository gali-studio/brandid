import { type ReactNode } from "react";

interface PageHeroProps {
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}

/** En-tête commun des pages publiques : un titre, une phrase, une action au plus. */
const PageHero = ({ title, lead, children }: PageHeroProps) => (
  <section className="titan-container pb-10 pt-10 md:pb-14 md:pt-16">
    <h1 className="titan-h1 max-w-4xl">{title}</h1>
    {lead && <p className="titan-lead mt-5 max-w-2xl">{lead}</p>}
    {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
  </section>
);

export default PageHero;
