import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns/format";
import { fr } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface RenewalModalProps {
  open: boolean;
  onClose: () => void;
  asset: { id: string; name: string; expires_at: string | null } | null;
  onUpdated: () => void;
}

const RenewalModal = ({ open, onClose, asset, onUpdated }: RenewalModalProps) => {
  const [date, setDate] = useState<Date | undefined>(
    asset?.expires_at ? new Date(asset.expires_at) : undefined
  );
  const [removeExpiry, setRemoveExpiry] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!asset) return;
    setSaving(true);
    const newDate = removeExpiry ? null : date?.toISOString() ?? null;
    const { error } = await supabase
      .from("assets")
      .update({ expires_at: newDate } as any)
      .eq("id", asset.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Date mise à jour ✓");
      onUpdated();
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-[380px]">
        <DialogHeader>
          <DialogTitle className="text-[15px] font-semibold">Renouveler l'expiration</DialogTitle>
        </DialogHeader>
        {asset && (
          <div className="space-y-4 pt-2">
            <p className="text-[13px] font-medium text-foreground">{asset.name}</p>

            <div>
              <label className="text-[11px] font-medium text-muted-foreground mb-1.5 block">
                Nouvelle date d'expiration
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    disabled={removeExpiry}
                    className={cn(
                      "w-full justify-start text-left text-[12px]",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                    {date ? format(date, "dd MMM yyyy", { locale: fr }) : "Choisir une date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[12px] text-foreground">Supprimer la date d'expiration</span>
              <Switch checked={removeExpiry} onCheckedChange={setRemoveExpiry} />
            </div>

            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={onClose} className="flex-1 h-8 text-[12px]">
                Annuler
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving || (!removeExpiry && !date)}
                className="flex-1 h-8 text-[12px] bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {saving ? "Enregistrement…" : "Enregistrer"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RenewalModal;
