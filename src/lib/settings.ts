/** Paramètres du compte : une fenêtre au-dessus de la page en cours, avec sa propre adresse. */
export const SETTINGS_PARAM = "parametres";
export type SettingsTab = "compte" | "agence" | "licences" | "securite";

export const SETTINGS_TABS: { id: SettingsTab; label: string }[] = [
  { id: "compte", label: "Compte" },
  { id: "agence", label: "Agence" },
  { id: "licences", label: "Licences" },
  { id: "securite", label: "Sécurité" },
];

export const toSettingsTab = (value: string | null): SettingsTab | null =>
  value === null ? null : SETTINGS_TABS.find((t) => t.id === value)?.id ?? "compte";

/** Adresse de la page en cours, paramètres ouverts (ou fermés avec null). */
export function settingsHref(pathname: string, search: string, tab: SettingsTab | null): string {
  const params = new URLSearchParams(search);
  if (tab) params.set(SETTINGS_PARAM, tab);
  else params.delete(SETTINGS_PARAM);
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

const OLD: Record<string, SettingsTab> = { account: "compte", workspace: "agence", billing: "licences", security: "securite" };
/** Anciens liens /settings?tab=… */
export const fromOldSettings = (search: string) => settingsHref("/dashboard", "", OLD[new URLSearchParams(search).get("tab") ?? ""] ?? "compte");

/** Émis après un changement de nom ou d'agence : le menu se met à jour sans recharger. */
export const ACCOUNT_CHANGED = "brandid:compte";
