/** Numéro calculé à chaque construction (vite.config.ts) : il avance tout seul à chaque publication. */
export const APP_VERSION: string = typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "dev";
