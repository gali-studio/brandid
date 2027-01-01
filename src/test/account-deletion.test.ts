import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync("supabase/migrations/20270101000000_pr_13_suppression_compte.sql", "utf8");

describe("suppression de compte : accès", () => {
  it("les fonctions d'effacement sont réservées au serveur", () => {
    for (const fn of ["accounts_due()", "purge_account(uuid)", "file_still_used(text)"]) {
      expect(sql).toContain(`revoke execute on function public.${fn} from public, anon, authenticated;`);
      expect(sql).toContain(`grant execute on function public.${fn} to service_role;`);
    }
  });

  it("un anonyme ne peut ni demander, ni annuler, ni lire", () => {
    expect(sql).toContain("revoke execute on function public.request_account_deletion(text) from public, anon;");
    expect(sql).toContain("revoke execute on function public.cancel_account_deletion() from public, anon;");
    expect(sql).toContain("revoke all on table public.account_deletions from public, anon, authenticated;");
  });

  it("une session restée ouverte n'annule pas, et les paiements sont conservés", () => {
    expect(sql).toContain("u.last_sign_in_at > d.requested_at");
    expect(sql).toMatch(/payments_workspace_id_fkey[\s\S]*on delete set null/);
  });
});
