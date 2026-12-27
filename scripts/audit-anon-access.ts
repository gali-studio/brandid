/**
 * Audit de l'accès anonyme aux tables sensibles.
 * Mesure, avec la clé publique, ce que répond un `select('*').limit(1)` sans session.
 * Lecture seule : ne corrige rien, n'affiche et n'écrit jamais le contenu des lignes.
 * Lancement : bun run audit:anon (variables VITE_SUPABASE_* du fichier .env).
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

const REPORT_PATH = resolve(import.meta.dirname, "../docs/03-product/security-audit.md");
const HEADING = "## Audit d'accès anonyme";

// Liste demandée pour la PR-01, conservée telle quelle.
const REQUESTED_TABLES = [
  "brands",
  "guideline_pages",
  "guideline_blocks",
  "brand_assets",
  "publications",
  "publication_access",
  "licences",
  "subscriptions",
  "payments",
];

// Tables du schéma réel qui portent ces données (src/integrations/supabase/types.ts).
const SCHEMA_EQUIVALENTS: [table: string, requested: string][] = [
  ["brand_books", "brands"],
  ["chapters", "guideline_pages"],
  ["sections", "guideline_pages"],
  ["section_blocks", "guideline_blocks"],
  ["assets", "brand_assets"],
  ["publication_configs", "publications"],
  ["publication_unlocks", "publication_access"],
];

type Verdict = "EXPOSÉE" | "RÉPOND, 0 LIGNE" | "REFUSÉE" | "TABLE ABSENTE" | "INDÉTERMINÉ";
type Result = { table: string; status: number; rows: number | null; error: string; verdict: Verdict };

function fail(message: string): never {
  console.error(`Audit interrompu : ${message}`);
  process.exit(1);
}

/** Une clé privilégiée contourne la RLS et fausserait toute la mesure. */
function assertPublicKey(key: string) {
  if (key.startsWith("sb_publishable_")) return;
  let role: unknown;
  try {
    role = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role;
  } catch {
    fail("format de clé non reconnu.");
  }
  if (role !== "anon") fail("la clé fournie n'est pas une clé anonyme.");
}

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) fail("VITE_SUPABASE_URL ou VITE_SUPABASE_PUBLISHABLE_KEY manquante.");
assertPublicKey(key);

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

function classify(status: number, code: string | undefined, rows: number | null): Verdict {
  if (rows !== null) return rows > 0 ? "EXPOSÉE" : "RÉPOND, 0 LIGNE";
  if (code === "42501") return "REFUSÉE"; // permission denied (Postgres)
  if (code === "PGRST205" || code === "42P01") return "TABLE ABSENTE";
  return "INDÉTERMINÉ"; // réseau, clé invalide, erreur serveur : ne prouve aucun refus
}

async function probe(table: string): Promise<Result> {
  const { data, error, status } = await supabase.from(table).select("*").limit(1);
  const rows = error ? null : (data?.length ?? null);
  return {
    table,
    status,
    rows,
    error: error ? [error.code, error.message].filter(Boolean).join(" : ") : "",
    verdict: classify(status, error?.code, rows),
  };
}

const cell = (value: string) => value.replace(/\s+/g, " ").replace(/\|/g, "\\|").trim() || "—";

function toRow(r: Result, requested?: string): string {
  const cells = [`\`${r.table}\``, String(r.status), String(r.rows ?? "—"), r.verdict, cell(r.error)];
  if (requested) cells.splice(1, 0, `\`${requested}\``);
  return `| ${cells.join(" | ")} |`;
}

function buildReport(requested: Result[], equivalents: Result[]): string {
  const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
    cwd: import.meta.dirname,
    encoding: "utf8",
  }).trim();
  const all = [...requested, ...equivalents];
  const list = (verdict: Verdict) =>
    all.filter((r) => r.verdict === verdict).map((r) => `\`${r.table}\``).join(", ") || "aucune";

  return [
    HEADING,
    "",
    `- Date : ${new Date().toISOString()}`,
    `- Commit : \`${commit}\``,
    "- Commande : `bun run audit:anon`",
    "- Requête : `select('*').limit(1)` avec la clé publique, sans session",
    "",
    "### Synthèse",
    "",
    `- Lignes lisibles anonymement : ${list("EXPOSÉE")}`,
    `- Répondent à un SELECT anonyme, sans ligne : ${list("RÉPOND, 0 LIGNE")}`,
    `- Refusées : ${list("REFUSÉE")}`,
    `- Absentes de l'API : ${list("TABLE ABSENTE")}`,
    "",
    "### Tables demandées",
    "",
    "| Table | HTTP | Lignes | Verdict | Erreur |",
    "| --- | --- | --- | --- | --- |",
    ...requested.map((r) => toRow(r)),
    "",
    "### Tables correspondantes du schéma réel",
    "",
    "| Table | Nom demandé | HTTP | Lignes | Verdict | Erreur |",
    "| --- | --- | --- | --- | --- | --- |",
    ...equivalents.map((r, i) => toRow(r, SCHEMA_EQUIVALENTS[i][1])),
    "",
    "« RÉPOND, 0 LIGNE » : le rôle `anon` a le droit SELECT, mais aucune ligne n'est renvoyée. " +
      "La cause peut être la RLS ou une table vide : ce test ne les distingue pas.",
    "",
  ].join("\n");
}

/** Remplace la section existante (jusqu'au prochain titre de niveau 1 ou 2), sinon l'ajoute à la fin. */
function upsertSection(doc: string, section: string): string {
  const lines = doc.split("\n");
  const start = lines.findIndex((line) => line.trim().replace(/’/g, "'") === HEADING);
  if (start === -1) return `${doc.trimEnd()}\n\n${section}`;
  const offset = lines.slice(start + 1).findIndex((line) => /^##? /.test(line));
  const before = lines.slice(0, start).join("\n");
  const after = offset === -1 ? "" : `\n${lines.slice(start + 1 + offset).join("\n")}`;
  return `${before}\n${section}${after}`;
}

const requested = await Promise.all(REQUESTED_TABLES.map(probe));
const equivalents = await Promise.all(SCHEMA_EQUIVALENTS.map(([table]) => probe(table)));
const report = buildReport(requested, equivalents);
console.log(report);

const unknown = [...requested, ...equivalents].filter((r) => r.verdict === "INDÉTERMINÉ");
if (unknown.length > 0) {
  fail(`mesure non concluante pour ${unknown.map((r) => r.table).join(", ")} ; rapport non enregistré.`);
}

const current = existsSync(REPORT_PATH) ? readFileSync(REPORT_PATH, "utf8") : "# Audit de sécurité\n";
writeFileSync(REPORT_PATH, upsertSection(current, report));
console.log(`Rapport enregistré : ${REPORT_PATH}`);
