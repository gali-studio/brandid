import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import PageHero from "@/components/public/PageHero";
import { usePageMeta } from "@/hooks/usePageMeta";
import { changelog } from "@/data/changelog";

const ChangelogPage = () => {
  usePageMeta({ title: "Nouveautés · BrandID", description: "Les nouveautés et corrections de BrandID.", robots: "index, follow" });

  return (
    <div className="titan-page">
      <PublicNavbar />
      <main>
        <PageHero title="Nouveautés" lead="Ce qui a changé dans BrandID, du plus récent au plus ancien." />
        <div className="titan-container space-y-4">
          {changelog.map((v) => (
            <article key={v.title} className="titan-card grid gap-4 lg:grid-cols-[1fr_2fr]">
              <p className="text-body text-ink-soft">{v.date}</p>
              <div>
                <h2 className="text-heading font-bold text-ink">{v.title}</h2>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-body text-ink-soft marker:text-brand">
                  {v.items.map((i) => <li key={i}>{i}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ChangelogPage;
