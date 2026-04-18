import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";
import { changelog } from "@/data/changelog";

const ChangelogPage = () => {
  usePageMeta({
    title: "Changelog — BrandId",
    description: "Historique des versions et nouveautés de BrandId.",
    robots: "index, follow",
  });

  return (
    <div className="min-h-screen bg-[#EDEDEC]">
      <PublicNavbar />

      {/* Hero */}
      <section className="titan-container pt-8 md:pt-12">
        <div className="titan-card">
          <span className="titan-eyebrow">Évolution produit</span>
          <h1 className="titan-h1 mt-3 mb-3">Changelog</h1>
          <p className="titan-lead max-w-xl">L'historique des nouveautés, améliorations et corrections.</p>
        </div>
      </section>

      {/* Timeline */}
      <section className="titan-container mt-6 mb-16">
        <div className="titan-card">
          <div className="flex flex-col gap-6">
            {changelog.map((v) => (
              <div key={v.ver} className="titan-card-inner">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-sm font-bold text-[#1A1A18]">v{v.ver}</span>
                  {v.current && (
                    <span className="bg-gradient-to-r from-[#FF5A1F] to-[#FFA94D] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-[0.05em]">
                      Current
                    </span>
                  )}
                  <span className="text-xs text-[#9E9A97] ml-auto">{v.date}</span>
                </div>
                <h3 className="text-base font-bold text-[#1A1A18] mb-3">{v.title}</h3>

                {v.nouveau && v.nouveau.length > 0 && (
                  <div className="mb-3">
                    <div className="text-[#FF6600] text-[10px] font-bold uppercase tracking-[0.05em] mb-1.5">✨ Nouveau</div>
                    <div className="flex flex-col gap-1">
                      {v.nouveau.map((item) => (
                        <div key={item} className="text-xs text-[#6B6967] leading-relaxed">→ {item}</div>
                      ))}
                    </div>
                  </div>
                )}

                {v.ameliorations && v.ameliorations.length > 0 && (
                  <div className="mb-3">
                    <div className="text-[#0c8fac] text-[10px] font-bold uppercase tracking-[0.05em] mb-1.5">⚡ Améliorations</div>
                    <div className="flex flex-col gap-1">
                      {v.ameliorations.map((item) => (
                        <div key={item} className="text-xs text-[#6B6967] leading-relaxed">→ {item}</div>
                      ))}
                    </div>
                  </div>
                )}

                {v.corrections && v.corrections.length > 0 && (
                  <div>
                    <div className="text-[#16a34a] text-[10px] font-bold uppercase tracking-[0.05em] mb-1.5">🛠 Corrections</div>
                    <div className="flex flex-col gap-1">
                      {v.corrections.map((item) => (
                        <div key={item} className="text-xs text-[#6B6967] leading-relaxed">→ {item}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ChangelogPage;

