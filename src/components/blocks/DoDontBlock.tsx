import { useRef, useState } from "react";
import { Check, X, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { userAssetPath } from "@/lib/storagePath";
import { toast } from "sonner";

interface Side {
  image_url?: string;
  description?: string;
}

interface DoDontContent {
  do?: Side;
  dont?: Side;
}

interface Props {
  blockId: string;
  content: DoDontContent;
  canEdit: boolean;
  onChange: (next: DoDontContent) => void;
}

async function uploadImage(file: File, blockId: string, side: "do" | "dont") {
  const path = await userAssetPath(`dodont/${blockId}/${side}-${Date.now()}-${file.name}`);
  const { data, error } = await supabase.storage
    .from("assets")
    .upload(path, file, { upsert: true });
  if (error) throw error;
  const { data: urlData } = supabase.storage
    .from("assets")
    .getPublicUrl(data.path);
  return urlData.publicUrl;
}

const SidePanel = ({
  variant, side, canEdit, blockId, onUpdate,
}: {
  variant: "do" | "dont";
  side: Side;
  canEdit: boolean;
  blockId: string;
  onUpdate: (next: Side) => void;
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const isDo = variant === "do";
  const wrapClasses = isDo
    ? "bg-success-soft border-success/20"
    : "bg-danger-soft border-danger/30";
  const headerColor = isDo ? "text-success" : "text-danger";
  const HeaderIcon = isDo ? Check : X;
  const headerLabel = isDo ? "À faire" : "À éviter";

  const onUpload = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadImage(file, blockId, variant);
      onUpdate({ ...side, image_url: url });
    } catch (e) {
      toast.error("Erreur upload image");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={`rounded-xl border p-5 ${wrapClasses}`}>
      <div className={`flex items-center gap-1.5 mb-3 ${headerColor}`}>
        <HeaderIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
        <span className="text-label font-semibold uppercase tracking-wider">
          {headerLabel}
        </span>
      </div>

      {(canEdit || side.image_url) && <div
        className={`relative rounded-lg overflow-hidden mb-3 group ${side.image_url ? "aspect-video bg-night" : "h-16 border border-dashed border-line-strong"}`}
        onClick={() => canEdit && fileRef.current?.click()}
        role={canEdit ? "button" : undefined}
      >
        {side.image_url ? (
          <img
            src={side.image_url}
            alt={headerLabel}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-small text-ink-soft">
            {canEdit ? (
              <span className="inline-flex items-center gap-1.5">
                <Upload className="h-3.5 w-3.5" /> Ajouter une image (facultatif)
              </span>
            ) : (
              "Aucune image"
            )}
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        {canEdit && (
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUpload(f);
            }}
          />
        )}
      </div>}

      {canEdit ? (
        <textarea
          value={side.description || ""}
          onChange={(e) => onUpdate({ ...side, description: e.target.value })}
          placeholder={isDo ? "Décrivez ce qu'il faut faire…" : "Décrivez ce qu'il faut éviter…"}
          rows={Math.max(3, (side.description ?? "").split("\n").length + 1)}
          aria-label={headerLabel}
          className="grow w-full resize-none bg-transparent text-small text-ink-soft placeholder:text-ink-soft outline-none leading-[1.5]"
        />
      ) : (
        <p className="text-small text-ink-soft leading-[1.5] whitespace-pre-wrap">
          {side.description || ""}
        </p>
      )}
    </div>
  );
};

const DoDontBlock = ({ blockId, content, canEdit, onChange }: Props) => {
  const c = content || {};
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SidePanel
        variant="do"
        side={c.do || {}}
        canEdit={canEdit}
        blockId={blockId}
        onUpdate={(next) => onChange({ ...c, do: next })}
      />
      <SidePanel
        variant="dont"
        side={c.dont || {}}
        canEdit={canEdit}
        blockId={blockId}
        onUpdate={(next) => onChange({ ...c, dont: next })}
      />
    </div>
  );
};

export default DoDontBlock;
