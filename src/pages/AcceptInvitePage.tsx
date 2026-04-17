import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Loader2, Users } from "lucide-react";
import { usePageMeta } from "@/hooks/usePageMeta";

const AcceptInvitePage = () => {
  usePageMeta({ title: "Accepter l'invitation", robots: "noindex, nofollow" });
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<"loading" | "needsAuth" | "accepting" | "accepted" | "error">("loading");
  const [invitation, setInvitation] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setErrorMsg("Lien d'invitation invalide");
      return;
    }
    checkInvitation();
  }, [token]);

  const checkInvitation = async () => {
    // 1. Try workspace_members first (existing flow)
    const { data: wsInv } = await supabase
      .from("workspace_members")
      .select("*, workspaces(name)")
      .eq("invitation_token", token)
      .eq("status", "pending")
      .maybeSingle();

    if (wsInv) {
      setInvitation({ ...wsInv, kind: "workspace" });
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setStatus("needsAuth"); return; }
      await acceptWorkspaceInvitation(user.id);
      return;
    }

    // 2. Try brand_book_invitations
    const { data: bbInv } = await supabase
      .from("brand_book_invitations")
      .select("*, brand_books(name), workspaces(name)")
      .eq("token", token!)
      .is("accepted_at", null)
      .maybeSingle();

    if (bbInv) {
      setInvitation({
        ...bbInv,
        kind: "brand_book",
        workspaces: { name: (bbInv as any).brand_books?.name ?? (bbInv as any).workspaces?.name },
      });
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setStatus("needsAuth"); return; }
      await acceptBrandBookInvitation(user.id, bbInv as any);
      return;
    }

    setStatus("error");
    setErrorMsg("Invitation introuvable ou déjà acceptée.");
  };

  const acceptWorkspaceInvitation = async (userId: string) => {
    setStatus("accepting");
    const { error } = await supabase
      .from("workspace_members")
      .update({
        user_id: userId,
        status: "accepted",
        accepted_at: new Date().toISOString(),
      })
      .eq("invitation_token", token);

    if (error) { setStatus("error"); setErrorMsg(error.message); return; }
    setStatus("accepted");
    toast.success("Invitation acceptée !");
    setTimeout(() => navigate("/dashboard"), 2000);
  };

  const acceptBrandBookInvitation = async (userId: string, inv: any) => {
    setStatus("accepting");
    // Add as workspace member if not already
    const { data: existing } = await supabase
      .from("workspace_members")
      .select("id")
      .eq("workspace_id", inv.workspace_id)
      .eq("user_id", userId)
      .maybeSingle();

    if (!existing) {
      const { error: memErr } = await supabase.from("workspace_members").insert({
        workspace_id: inv.workspace_id,
        user_id: userId,
        role: inv.role,
        status: "accepted",
        accepted_at: new Date().toISOString(),
      });
      if (memErr) { setStatus("error"); setErrorMsg(memErr.message); return; }
    }

    await supabase
      .from("brand_book_invitations")
      .update({ accepted_at: new Date().toISOString() })
      .eq("id", inv.id);

    setStatus("accepted");
    toast.success("Vous avez rejoint le brand book ✓");
    setTimeout(() => navigate("/dashboard"), 2000);
  };

  // Legacy alias
  const acceptInvitation = async (userId: string, _userEmail: string) => {
    if (invitation?.kind === "brand_book") {
      await acceptBrandBookInvitation(userId, invitation);
    } else {
      await acceptWorkspaceInvitation(userId);
    }
  };

  const handleLoginAndAccept = () => {
    // Redirect to login with return URL
    navigate(`/login?redirect=/accept-invite/${token}`);
  };

  const handleRegisterAndAccept = () => {
    navigate(`/register?redirect=/accept-invite/${token}`);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
              <span className="text-[13px] font-bold text-primary-foreground">B</span>
            </div>
            <span className="text-[18px] font-bold tracking-tight text-foreground">BrandId</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 md:p-8 text-center space-y-4">
          {status === "loading" && (
            <>
              <Loader2 className="h-10 w-10 text-primary animate-spin mx-auto" />
              <p className="text-[14px] text-muted-foreground">Vérification de l'invitation…</p>
            </>
          )}

          {status === "needsAuth" && (
            <>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mx-auto">
                <Users className="h-7 w-7 text-primary" />
              </div>
              <h2 className="text-[18px] font-bold text-foreground">Invitation au workspace</h2>
              {invitation?.workspaces?.name && (
                <p className="text-[14px] text-muted-foreground">
                  Vous êtes invité à rejoindre <strong className="text-foreground">{invitation.workspaces.name}</strong> en tant que{" "}
                  <span className="font-medium text-primary">
                    {invitation.role === "viewer" ? "Lecteur" : invitation.role === "editor" ? "Éditeur" : "Administrateur"}
                  </span>
                </p>
              )}
              <div className="space-y-2 pt-2">
                <Button onClick={handleLoginAndAccept} className="w-full h-10 bg-primary text-primary-foreground font-semibold">
                  Se connecter et accepter
                </Button>
                <Button onClick={handleRegisterAndAccept} variant="outline" className="w-full h-10">
                  Créer un compte et accepter
                </Button>
              </div>
            </>
          )}

          {status === "accepting" && (
            <>
              <Loader2 className="h-10 w-10 text-primary animate-spin mx-auto" />
              <p className="text-[14px] text-muted-foreground">Acceptation en cours…</p>
            </>
          )}

          {status === "accepted" && (
            <>
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
              <h2 className="text-[18px] font-bold text-foreground">Invitation acceptée !</h2>
              <p className="text-[14px] text-muted-foreground">
                Vous êtes maintenant membre du workspace. Redirection vers le dashboard…
              </p>
            </>
          )}

          {status === "error" && (
            <>
              <XCircle className="h-12 w-12 text-destructive mx-auto" />
              <h2 className="text-[18px] font-bold text-foreground">Invitation invalide</h2>
              <p className="text-[14px] text-muted-foreground">{errorMsg}</p>
              <Button onClick={() => navigate("/login")} variant="outline" className="mt-2">
                Retour à la connexion
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AcceptInvitePage;
