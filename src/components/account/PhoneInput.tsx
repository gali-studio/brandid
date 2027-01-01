import { useState } from "react";
import { ChevronDown } from "lucide-react";
import Flag from "@/components/ui/Flag";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { composePhone, dialCountry, DIAL_CODES, parsePhone, type DialCode } from "@/lib/phone";

const item = "min-h-11 gap-3 pl-8 text-sm md:min-h-9";

/** Indicatif choisi avec son drapeau, puis le numéro. La valeur reste une seule chaîne : indicatif, espace, numéro. */
const PhoneInput = ({ id, value, onChange, onCancel }: { id: string; value: string; onChange: (next: string) => void; onCancel: () => void }) => {
  const [state, setState] = useState(() => parsePhone(value));
  const country = dialCountry(state.code);
  const update = (next: { code: DialCode; local: string }) => {
    setState(next);
    onChange(composePhone(next.code, next.local));
  };

  return (
    <div className="flex gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Indicatif : ${country ? `${country.label} ${country.dial}` : "autre pays"}`}
          className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-white px-3 text-sm text-ink hover:bg-inset"
        >
          <Flag code={state.code} />
          <span className="tabular-nums">{country?.dial ?? "Autre"}</span>
          <ChevronDown className="h-4 w-4 text-ink-faint" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="z-[70] max-h-64 w-64 overflow-y-auto border-line bg-white">
          <DropdownMenuRadioGroup value={state.code} onValueChange={(code) => update({ ...state, code: code as DialCode })}>
            {DIAL_CODES.map((c) => (
              <DropdownMenuRadioItem key={c.code} value={c.code} className={item}>
                <Flag code={c.code} />
                <span className="min-w-0 flex-1 truncate">{c.label}</span>
                <span className="tabular-nums text-ink-soft">{c.dial}</span>
              </DropdownMenuRadioItem>
            ))}
            <DropdownMenuRadioItem value="AUTRE" className={item}>
              <Flag code="AUTRE" />
              <span className="flex-1">Autre pays</span>
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoFocus
        autoComplete="tel-national"
        className="min-w-0 flex-1"
        placeholder={state.code === "AUTRE" ? "+ indicatif et numéro" : "07 07 07 07 07"}
        value={state.local}
        // Un numéro complet collé (« +33 … ») choisit son pays tout seul.
        onChange={(e) => {
          const text = e.target.value;
          const parsed = text.startsWith("+") ? parsePhone(text) : null;
          update(parsed && parsed.code !== "AUTRE" ? parsed : { ...state, local: text });
        }}
        onKeyDown={(e) => { if (e.key === "Escape") onCancel(); }}
      />
    </div>
  );
};

export default PhoneInput;
