import { supabase } from "@/integrations/supabase/client";

export type ChangelogAction =
  | "create"
  | "update"
  | "delete"
  | "publish"
  | "unpublish"
  | "status_changed";

export type ChangelogEntityType =
  | "brand_book"
  | "chapter"
  | "section"
  | "asset"
  | "block";

interface LogParams {
  brand_book_id: string;
  action: ChangelogAction;
  entity_type?: ChangelogEntityType;
  entity_id?: string | null;
  entity_label?: string | null;
  metadata?: Record<string, unknown>;
}

/**
 * Best-effort changelog logger. Never throws — failures are silent
 * to avoid blocking user actions.
 */
export async function logChange(params: LogParams): Promise<void> {
  try {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;
    let userName: string | null = null;
    if (user) {
      const { data: prof } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle();
      userName = prof?.full_name ?? user.email ?? null;
    }

    // Cast: types.ts is regenerated post-migration; table exists at runtime.
    await (supabase.from as any)("brand_book_changelog").insert({
      brand_book_id: params.brand_book_id,
      user_id: user?.id ?? null,
      user_name: userName,
      action: params.action,
      entity_type: params.entity_type ?? "brand_book",
      entity_id: params.entity_id ?? null,
      entity_label: params.entity_label ?? null,
      metadata: params.metadata ?? {},
    });
  } catch (err) {
    // Silent fail — logging must not break UX
    console.warn("[changelog] log failed", err);
  }
}
