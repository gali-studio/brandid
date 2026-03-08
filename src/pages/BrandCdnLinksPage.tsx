import { useParams, Link } from "react-router-dom";
import TopBar from "@/components/shared/TopBar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Copy, ExternalLink, Check } from "lucide-react";
import { useState } from "react";

const mockLinks = [
  { id: "1", label: "Logo principal (SVG)", url: "https://cdn.brandid.app/acme/logo-primary.svg", type: "image/svg+xml" },
  { id: "2", label: "Logo blanc (PNG)", url: "https://cdn.brandid.app/acme/logo-white.png", type: "image/png" },
  { id: "3", label: "Favicon", url: "https://cdn.brandid.app/acme/favicon.ico", type: "image/x-icon" },
  { id: "4", label: "OG Image", url: "https://cdn.brandid.app/acme/og-image.png", type: "image/png" },
  { id: "5", label: "Brand Kit (ZIP)", url: "https://cdn.brandid.app/acme/brand-kit.zip", type: "application/zip" },
];

const BrandCdnLinksPage = () => {
  const { slug } = useParams();
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <main className="mx-auto max-w-3xl px-4 py-8 lg:px-6">
        <Link to={`/brand/${slug}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Retour à la marque
        </Link>

        <div className="mb-8 animate-slideUp">
          <h1 className="font-display text-2xl font-bold text-foreground">Liens CDN</h1>
          <p className="text-sm text-muted-foreground">Liens directs vers vos assets hébergés</p>
        </div>

        <div className="space-y-3">
          {mockLinks.map((link, i) => (
            <div
              key={link.id}
              className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 animate-slideUp"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{link.label}</p>
                <p className="text-xs text-muted-foreground truncate">{link.url}</p>
              </div>
              <span className="hidden sm:inline text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">{link.type}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopy(link.url, link.id)}
                className="gap-1.5"
              >
                {copied === link.id ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default BrandCdnLinksPage;
