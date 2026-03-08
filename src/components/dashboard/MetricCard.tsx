import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface MetricCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  change?: string;
}

const MetricCard = ({ icon: Icon, label, value, change }: MetricCardProps) => (
  <Card className="border-border bg-card animate-slideUp">
    <CardContent className="flex items-center gap-4 p-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-display text-2xl font-bold text-foreground">{value}</p>
        {change && (
          <p className="text-xs text-success">{change}</p>
        )}
      </div>
    </CardContent>
  </Card>
);

export default MetricCard;
