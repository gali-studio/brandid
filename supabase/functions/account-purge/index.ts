// Efface les comptes dont le délai de 30 jours est passé. Tâche planifiée, sans session :
// la base ne désigne et n'efface que les comptes arrivés à échéance (accounts_due, purge_account).
import { createClient } from "npm:@supabase/supabase-js@2";

const db = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
type Db = ReturnType<typeof db>;

async function files(supabase: Db, folder: string): Promise<string[]> {
  const found: string[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await supabase.storage.from("assets").list(folder, { limit: 100, offset });
    if (error) throw error;
    for (const item of data) {
      const path = `${folder}/${item.name}`;
      if (item.id) found.push(path);
      else found.push(...(await files(supabase, path)));
    }
    if (data.length < 100) return found;
  }
}

async function purge(supabase: Db, userId: string) {
  const { data: user } = await supabase.auth.admin.getUserById(userId);
  if (user?.user) {
    const { error } = await supabase.rpc("purge_account", { p_user_id: userId });
    if (error) throw error;
  }
  const unused: string[] = [];
  for (const path of await files(supabase, userId)) {
    const { data: used, error } = await supabase.rpc("file_still_used", { p_path: path });
    if (error) throw error;
    if (!used) unused.push(path);
  }
  if (unused.length) {
    const { error } = await supabase.storage.from("assets").remove(unused);
    if (error) throw error;
  }
  // La demande disparaît en dernier : en cas d'échec, la nuit suivante reprend.
  const { error } = await supabase.from("account_deletions").delete().eq("user_id", userId);
  if (error) throw error;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const supabase = db();
  const { data, error } = await supabase.rpc("accounts_due");
  if (error) return new Response("error", { status: 500 });
  let purged = 0;
  for (const userId of (data ?? []) as string[]) {
    try {
      await purge(supabase, userId);
      purged++;
    } catch (e) {
      console.error("Suppression de compte", userId, (e as Error).message);
    }
  }
  return Response.json({ purged });
});
