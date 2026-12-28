/** Page à rouvrir après connexion. Chemin interne uniquement : jamais une autre adresse. */
export function safeRedirect(value: string | null | undefined): string | null {
  return value && /^\/(?![/\\])/.test(value) && !/^\/(login|register)(\/|\?|$)/.test(value) ? value : null;
}

export const withRedirect = (page: "/login" | "/register", target: string | null) =>
  target ? `${page}?redirect=${encodeURIComponent(target)}` : page;
