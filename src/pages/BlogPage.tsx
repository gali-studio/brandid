import PublicNavbar from "@/components/shared/PublicNavbar";
import Footer from "@/components/shared/Footer";
import { usePageMeta } from "@/hooks/usePageMeta";
import { toast } from "sonner";

const BlogPage = () => {
  usePageMeta({ title: "Blog — BrandId", description: "Ressources & insights pour les agences créatives.", robots: "index, follow" });

  const featured = {
    tag: "Strategy",
    tagClass: "bg-primary/10 text-primary",
    time: "12 min read",
    title: "The Future of Brand Identity in the AI Era",
    desc: "How artificial intelligence is reshaping brand creation while human creativity remains irreplaceable in building authentic connections.",
    author: "Marcus Thorne",
    date: "Nov 24, 2024",
    bg: "bg-accent",
    icon: "🧠",
  };

  const articles = [
    { tag: "Branding", tagClass: "bg-primary/10 text-primary", time: "8 min read", title: "Visual Systems for Scalable Identity", desc: "Exploring how modular design systems are reshaping how we build brands for global markets.", author: "Elena Rodriguez", date: "Oct 12, 2024" },
    { tag: "Collaboration", tagClass: "bg-purple-soft text-[#5B21B6]", time: "15 min read", title: "Synchronous Creative Workflows", desc: "Bridging the gap between design and development through real-time asset management.", author: "James Chen", date: "Oct 08, 2024" },
    { tag: "Assets", tagClass: "bg-success/10 text-success", time: "6 min read", title: "Digital Asset Sovereignty", desc: "Why owning your infrastructure is critical for long-term brand equity and asset safety.", author: "Sarah Miller", date: "Sep 29, 2024" },
    { tag: "Productivity", tagClass: "bg-destructive/10 text-destructive", time: "10 min read", title: "The Deep Work Manual for Creatives", desc: "Structuring your agency's day to maximize flow state and minimize context switching.", author: "Marcus Thorne", date: "Sep 20, 2024" },
    { tag: "Regional", tagClass: "bg-warning/10 text-warning", time: "14 min read", title: "Global Design, Local Impact", desc: "Navigating cultural nuances when rolling out global brand identities in APAC markets.", author: "Linh Pham", date: "Sep 15, 2024" },
    { tag: "Strategy", tagClass: "bg-info/10 text-info", time: "11 min read", title: "Pricing for Creative Excellence", desc: "A shift from hourly billing to value-based outcomes for high-end boutique agencies.", author: "Elena Rodriguez", date: "Sep 05, 2024" },
  ];

  const handleClick = () => toast.info("Article bientôt disponible ✓");

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />

      {/* Hero */}
      <div className="bg-card border-b border-border py-14 text-center" style={{ borderBottomWidth: "0.5px" }}>
        <div className="mx-auto max-w-[720px] px-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary mb-2.5">Insights & Resources</div>
          <h1 className="text-[42px] font-bold text-foreground mb-4" style={{ letterSpacing: "-0.03em", lineHeight: 1.1 }}>Resources & insights</h1>
          <p className="text-[16px] text-muted-foreground max-w-[500px] mx-auto">
            Branding, identity, and client management strategies curated for the modern creative agency.
          </p>
        </div>
      </div>

      <section className="bg-card py-16">
        <div className="mx-auto max-w-[1080px] px-6">
          {/* Featured Article */}
          <div
            onClick={handleClick}
            className="mb-10 bg-card border border-border rounded-[14px] overflow-hidden cursor-pointer hover:border-primary hover:shadow-[0_4px_16px_hsl(24_100%_50%/0.08)] transition-all grid grid-cols-1 md:grid-cols-[1fr_1.2fr]"
            style={{ borderWidth: "0.5px" }}
          >
            <div className={`h-[240px] md:h-full flex items-center justify-center text-[64px] ${featured.bg}`}>
              {featured.icon}
            </div>
            <div className="p-7">
              <div className="flex items-center gap-2.5 mb-3">
                <span className={`inline-flex rounded-full px-3 py-1 text-[12px] font-medium ${featured.tagClass}`}>{featured.tag}</span>
                <span className="text-[12px] text-muted-foreground">{featured.time}</span>
              </div>
              <h2 className="text-[24px] font-bold text-foreground mb-2.5" style={{ letterSpacing: "-0.02em", lineHeight: 1.2 }}>{featured.title}</h2>
              <p className="text-[14px] text-muted-foreground leading-relaxed mb-4">{featured.desc}</p>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold text-foreground">
                  {featured.author.split(' ').map(n => n[0]).join('')}
                </div>
                <span className="text-[13px] font-medium text-foreground">{featured.author}</span>
                <span className="text-[12px] text-muted-foreground">|</span>
                <span className="text-[12px] text-muted-foreground">{featured.date}</span>
              </div>
            </div>
          </div>

          {/* Articles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {articles.map((a) => (
              <div
                key={a.title}
                onClick={handleClick}
                className="bg-card border border-border rounded-[14px] p-5 cursor-pointer hover:border-primary hover:shadow-[0_4px_16px_hsl(24_100%_50%/0.08)] transition-all flex gap-4"
                style={{ borderWidth: "0.5px" }}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${a.tagClass}`}>{a.tag}</span>
                    <span className="text-[11px] text-muted-foreground">{a.time}</span>
                  </div>
                  <h3 className="text-[16px] font-semibold text-foreground mb-1.5" style={{ lineHeight: 1.3 }}>{a.title}</h3>
                  <p className="text-[13px] text-muted-foreground leading-relaxed mb-2.5">{a.desc}</p>
                  <div className="text-[12px] text-muted-foreground">
                    {a.author}<span className="mx-1.5">|</span>{a.date}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load More */}
          <div className="text-center mt-10">
            <button
              onClick={() => toast.info("Plus d'articles bientôt disponibles ✓")}
              className="inline-flex items-center px-6 py-2.5 bg-secondary text-foreground rounded-[10px] text-[13px] font-semibold hover:bg-secondary/80 transition-colors border border-border"
              style={{ borderWidth: "0.5px" }}
            >
              Load More Insights
            </button>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default BlogPage;
