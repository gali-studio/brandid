export interface Persona {
  id: string;
  image_url?: string;
  name?: string;
  role?: string;
  goal?: string;
  brake?: string;
  moment?: string;
  quote?: string;
  channels?: string;
  brands?: string;
  tone?: string;
  source?: string;
}

export interface PersonaContent {
  personas?: Persona[];
}

type Field = { key: Exclude<keyof Persona, "id" | "image_url" | "name" | "role">; label: string };

export const PERSONA_FIELDS: Field[] = [
  { key: "goal", label: "Ce que cette personne cherche" },
  { key: "brake", label: "Ce qui la freine" },
  { key: "moment", label: "Quand et où" },
];

export const PERSONA_DETAILS: Field[] = [
  { key: "quote", label: "Citation" },
  { key: "channels", label: "Canaux préférés" },
  { key: "brands", label: "Marques appréciées" },
  { key: "tone", label: "Comment lui parler" },
  { key: "source", label: "Fiche établie à partir de" },
];

/** Les fiches où quelque chose a été saisi : les seules montrées au client. */
export const filledPersonas = (content: PersonaContent | null | undefined): Persona[] =>
  (content?.personas ?? []).filter((p) => Object.entries(p).some(([k, v]) => k !== "id" && String(v ?? "").trim()));
