import { useParams, Link } from "react-router-dom";
import TopBar from "@/components/shared/TopBar";
import MetricCard from "@/components/dashboard/MetricCard";
import { ArrowLeft, Eye, Users, Clock, TrendingUp, MousePointer } from "lucide-react";

const BrandAnalyticsPage = () => {
  const { slug } = useParams();

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <main className="mx-auto max-w-5xl px-4 py-8 lg:px-6">
        <Link to={`/brand/${slug}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Retour à la marque
        </Link>

        <div className="mb-8 animate-slideUp">
          <h1 className="font-display text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground">Statistiques de consultation du brand book</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <MetricCard icon={Eye} label="Vues totales" value="847" change="+12% cette semaine" />
          <MetricCard icon={Users} label="Visiteurs uniques" value="234" change="+8%" />
          <MetricCard icon={Clock} label="Temps moyen" value="2m 34s" />
          <MetricCard icon={MousePointer} label="Téléchargements" value="56" change="+24%" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Chart placeholder */}
          <div className="rounded-xl border border-border bg-card p-6 animate-slideUp">
            <h3 className="font-display text-base font-semibold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" /> Vues par jour
            </h3>
            <div className="flex h-48 items-center justify-center rounded-lg bg-secondary">
              <p className="text-sm text-muted-foreground">Graphique bientôt disponible</p>
            </div>
          </div>

          {/* Top sections */}
          <div className="rounded-xl border border-border bg-card p-6 animate-slideUp" style={{ animationDelay: "100ms" }}>
            <h3 className="font-display text-base font-semibold text-foreground mb-4">Sections les plus vues</h3>
            <div className="space-y-3">
              {[
                { name: "Logo", views: 342, pct: 100 },
                { name: "Couleurs", views: 289, pct: 84 },
                { name: "Typographie", views: 198, pct: 58 },
                { name: "Guidelines", views: 145, pct: 42 },
                { name: "Templates", views: 67, pct: 20 },
              ].map((s) => (
                <div key={s.name} className="flex items-center gap-3">
                  <span className="text-sm text-foreground w-24">{s.name}</span>
                  <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${s.pct}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground w-12 text-right">{s.views}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default BrandAnalyticsPage;
