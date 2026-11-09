import { supabase } from "@/integrations/supabase/client";

/**
 * Chemin de stockage d'un fichier dans le bucket « assets ».
 * La politique storage n'autorise l'écriture que dans le dossier de l'utilisateur
 * connecté : (storage.foldername(name))[1] = auth.uid(). Tout envoi doit donc
 * commencer par l'identifiant de l'utilisateur.
 * Les segments sont normalisés (accents, espaces, caractères spéciaux) pour
 * éviter les clés refusées par le stockage.
 */
export async function userAssetPath(path: string): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const uid = data.session?.user.id;
  if (!uid) throw new Error("Session expirée : reconnectez-vous pour envoyer un fichier.");
  const safe = path
    .split("/")
    .filter(Boolean)
    .map((segment) =>
      segment
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^A-Za-z0-9._-]/g, "-"),
    )
    .join("/");
  return `${uid}/${safe}`;
}
