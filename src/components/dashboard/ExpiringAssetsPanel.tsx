import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, X, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import RenewalModal from "./RenewalModal";

interface ExpiringAsset {
  id: string;
  name: string;
  format: string;
  expires_at: string;
  brand_book_id: string;
  brand_book_name?: string;
  brand_book_slug?: string;
}

function daysUntil(date: string) {
  return Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
}

function urgencyBg(days: number) {
  if (days <= 0) return "bg-[hsl(0_86%_97%)]";
  if (days <= 3) return "bg-[hsl(0_86%_97%)]";
  if (days <= 7) return "bg-[hsl(48_96%_95%)]";
  return "bg-[hsl(214_95%_97%)]";
}

const ExpiringAssetsPanel = () => {
  const { workspace } = useUser();
  const navigate = useNavigate();
  const [assets, setAssets] = useState<ExpiringAsset[]>([]);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [renewAsset, setRenewAsset] = useState<ExpiringAsset | null>(null);

  const fetchExpiring = useCallback(async () => {
    if (!workspace) return;

    const { data: books } = await supabase
      .from("brand_books")
      .select("id, name, slug")
      .eq("workspace_id", workspace.id);

    if (!books || books.length === 0) return;

    const bookIds = books.map((b: any) => b.id);
    const thirtyDaysFromNow = new Date(Date.now() + 30 * 86400000).toISOString();

    const { data } = await supabase
      .from("assets")
      .select("id, name, format, expires_at, brand_book_id")
      .in("brand_book_id", bookIds)
      .not("expires_at", "is", null)
      .lte("expires_at", thirtyDaysFromNow)
      .order("expires_at");

    if (data) {
      setAssets(
        (data as any[]).map((a) => {
          const book = books.find((b: any) => b.id === a.brand_book_id) as any;
          return {
            ...a,
            brand_book_name: book?.name || "",
            brand_book_slug: book?.slug || "",
          };
        })
      );
    }
  }, [workspace]);

  useEffect(() => { fetchExpiring(); }, [fetchExpiring]);

  const visible = assets.filter((a) => !hidden.has(a.id));
  if (visible.length === 0) return null;

  return (
    <>
      <div className="mb-6">
        <div className="flex items-center gap-1.5 mb-3">
          <AlertTriangle className="h-3.5 w-3.5 text-warning" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            À surveiller
          </span>
        </div>
        <div className="space-y-2">
          {visible.map((a) => {
            const days = daysUntil(a.expires_at);
            const isExpired = days <= 0;

            return (
              <div
                key={a.id}
                className={`flex items-center gap-2.5 rounded-lg border border-border p-2.5 ${urgencyBg(days)}`}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-medium text-foreground truncate">{a.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{a.brand_book_name}</p>
                  <span className={`inline-flex mt-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-medium ${
                    isExpired ? "bg-destructive/15 text-destructive" : days <= 3 ? "bg-destructive/15 text-destructive" : days <= 7 ? "bg-warning/15 text-warning" : "bg-info/15 text-info"
                  }`}>
                    {isExpired ? "Expiré" : `Dans ${days}j`}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => setRenewAsset(a)}
                  >
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground"
                    onClick={() => setHidden((prev) => new Set([...prev, a.id]))}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <RenewalModal
        open={!!renewAsset}
        onClose={() => setRenewAsset(null)}
        asset={renewAsset}
        onUpdated={fetchExpiring}
      />
    </>
  );
};

export default ExpiringAssetsPanel;
