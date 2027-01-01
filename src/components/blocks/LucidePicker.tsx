import { useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import dynamicIconImports from "lucide-react/dynamicIconImports";

const NAMES = Object.keys(dynamicIconImports) as (keyof typeof dynamicIconImports)[];

async function toSvg(name: keyof typeof dynamicIconImports): Promise<string> {
  const Icon = (await dynamicIconImports[name]()).default;
  const host = document.createElement("div");
  const root = createRoot(host);
  flushSync(() => root.render(<Icon />));
  const svg = host.innerHTML;
  root.unmount();
  return svg;
}

export default function LucidePicker({ disabled, onPick }: { disabled: boolean; onPick: (name: string, svg: string) => void }) {
  const [q, setQ] = useState("");
  const found = q.trim().length > 1 ? NAMES.filter((n) => n.includes(q.trim().toLowerCase())).slice(0, 24) : [];
  return (
    <div className="space-y-2">
      <label className="block text-xs text-ink-soft">
        Nom de l'icône en anglais (camera, search, qr-code)
        <input value={q} onChange={(e) => setQ(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-white px-3 text-small text-ink" />
      </label>
      <div className="flex flex-wrap gap-2">
        {found.map((n) => (
          <button key={n} type="button" disabled={disabled} onClick={async () => onPick(n, await toSvg(n))} className="min-h-11 rounded-lg border border-line px-3 text-small text-ink hover:border-ink disabled:opacity-50">
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
