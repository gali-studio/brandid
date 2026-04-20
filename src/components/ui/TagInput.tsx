import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface TagInputProps {
  brandBookId: string;
  initialTags?: string[];
  placeholder?: string;
  maxTags?: number;
}

const SAVE_DEBOUNCE_MS = 800;

const TagInput = ({
  brandBookId,
  initialTags = [],
  placeholder = "Ajouter des mots-clés...",
  maxTags = 20,
}: TagInputProps) => {
  const [tags, setTags] = useState<string[]>(initialTags);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstRender = useRef(true);

  // Debounced save
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const { error } = await supabase
        .from("brand_books")
        .update({ tags } as any)
        .eq("id", brandBookId);
      if (error) toast.error("Mots-clés non sauvegardés");
    }, SAVE_DEBOUNCE_MS);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [tags, brandBookId]);

  const addTag = (raw: string) => {
    const t = raw.trim().toLowerCase().replace(/,+$/g, "");
    if (!t) return;
    if (tags.length >= maxTags) {
      toast.error(`Limite de ${maxTags} mots-clés atteinte`);
      return;
    }
    if (tags.includes(t)) {
      setValue("");
      return;
    }
    setTags([...tags, t]);
    setValue("");
  };

  const removeTag = (t: string) => setTags(tags.filter((x) => x !== t));

  const SUGGESTED_TAGS = [
    "agence", "startup", "restaurant", "mode", "tech",
    "luxe", "ONG", "retail", "Abidjan", "Paris",
  ];

  return (
    <div>
    <div
      ref={wrapperRef}
      onClick={() => inputRef.current?.focus()}
      className="flex min-h-[48px] cursor-text flex-wrap items-center gap-2 rounded-2xl bg-[#F5F4F2] p-3 ring-1 ring-transparent transition-colors focus-within:ring-[rgba(255,102,0,0.3)]"
    >
      {tags.map((t) => (
        <span
          key={t}
          className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs text-[#1A1A18] ring-1 ring-[rgba(0,0,0,0.08)]"
        >
          {t}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              removeTag(t);
            }}
            aria-label={`Retirer ${t}`}
            className="text-[#9E9A97] transition-colors hover:text-[#1A1A18]"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}

      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => {
          const v = e.target.value;
          if (v.endsWith(",")) {
            addTag(v.slice(0, -1));
          } else {
            setValue(v);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag(value);
          } else if (e.key === "Backspace" && !value && tags.length) {
            removeTag(tags[tags.length - 1]);
          }
        }}
        onBlur={() => {
          if (value.trim()) addTag(value);
        }}
        placeholder={tags.length === 0 ? placeholder : ""}
        className="min-w-[80px] flex-1 border-none bg-transparent text-xs text-[#1A1A18] outline-none placeholder:text-[#9E9A97]"
      />
    </div>

    {tags.length === 0 && (
      <div className="mt-2 flex flex-wrap gap-1.5">
        {SUGGESTED_TAGS.slice(0, 6).map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => addTag(tag)}
            className="rounded-full bg-black/[0.04] px-2.5 py-1 text-[10px] text-[#9E9A97] ring-1 ring-black/[0.06] transition-colors hover:bg-[rgba(255,102,0,0.08)] hover:text-[#FF6600]"
          >
            + {tag}
          </button>
        ))}
      </div>
    )}
    </div>
  );
};

export default TagInput;
