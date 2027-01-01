import { Link, useLocation, useNavigate } from "react-router-dom";
import { Building, ChevronDown, KeyRound, LogOut, Shield, Ticket, User } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { settingsHref, type SettingsTab } from "@/lib/settings";
import Tip from "@/components/onboarding/Tip";
import ThemeSwitch from "@/components/shared/ThemeSwitch";
import { APP_VERSION } from "@/lib/version";
import { menuBox, menuItem } from "./menuStyles";

const ITEMS: { tab: SettingsTab; label: string; icon: typeof User }[] = [
  { tab: "compte", label: "Mon compte", icon: User },
  { tab: "agence", label: "Mon agence", icon: Building },
  { tab: "licences", label: "Licences", icon: Ticket },
  { tab: "securite", label: "Sécurité", icon: Shield },
];

/** L'agence en tête du menu : qui je suis, mes réglages, la sortie. */
const AccountMenu = ({ compact = false }: { compact?: boolean }) => {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { user, workspace } = useUser();
  const isAdmin = useIsAdmin(user?.id);
  const agency = workspace?.name ?? "Espace de travail";
  const fullName = (user?.user_metadata?.full_name as string) || user?.email?.split("@")[0] || "";

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const trigger = (
      <DropdownMenuTrigger aria-label={`${agency}, compte et paramètres`} className={`flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg text-left transition-colors hover:bg-inset data-[state=open]:bg-inset ${compact ? "w-11 justify-center" : "flex-1 px-2"}`}>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white" aria-hidden>{agency.charAt(0).toUpperCase()}</span>
        {!compact && <span className="truncate text-sm font-semibold text-ink">{agency}</span>}
        {!compact && <ChevronDown size={14} className="shrink-0 text-ink-soft" aria-hidden />}
      </DropdownMenuTrigger>
  );

  return (
    <DropdownMenu>
      {compact ? <Tip label={agency} side="right">{trigger}</Tip> : trigger}
      <DropdownMenuContent align="start" className={menuBox}>
        <DropdownMenuLabel className="max-w-64 px-3 py-2">
          <span className="block truncate text-sm font-semibold text-ink">{fullName}</span>
          <span className="block break-all text-xs font-normal text-ink-soft">{user?.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-line" />
        {ITEMS.map(({ tab, label, icon: Icon }) => (
          <DropdownMenuItem key={tab} asChild className={menuItem}>
            <Link to={settingsHref(pathname, search, tab)}><Icon size={16} aria-hidden /> {label}</Link>
          </DropdownMenuItem>
        ))}
        {isAdmin && (
          <>
            <DropdownMenuSeparator className="bg-line" />
            <DropdownMenuItem asChild className={menuItem}><Link to="/admin"><KeyRound size={16} aria-hidden /> Accès bêta (administration)</Link></DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator className="bg-line" />
        <DropdownMenuItem className={menuItem} onSelect={signOut}><LogOut size={16} aria-hidden /> Se déconnecter</DropdownMenuItem>
        <DropdownMenuSeparator className="bg-line" />
        <div className="flex flex-col items-start gap-1 px-3 py-2">
          <ThemeSwitch />
          <span className="text-xs text-ink-faint">Version {APP_VERSION} bêta</span>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AccountMenu;
