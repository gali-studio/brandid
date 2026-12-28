import { type ReactElement } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** Infobulle d'un outil à icône. L'outil garde son propre nom accessible (aria-label). */
const Tip = ({ label, children }: { label: string; children: ReactElement }) => (
  <Tooltip delayDuration={200}>
    <TooltipTrigger asChild>{children}</TooltipTrigger>
    <TooltipContent className="border-0 bg-ink text-xs font-medium text-white">{label}</TooltipContent>
  </Tooltip>
);

export default Tip;
