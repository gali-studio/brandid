import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, X } from "lucide-react";
import { firstSteps, type FirstStepsState } from "@/lib/firstSteps";
import { cn } from "@/lib/utils";

const KEY = "brandid_premiers_pas_masques";
const hidden = () => {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

/** Premiers pas : quatre étapes, l'étape en cours dépliée. Disparaît une fois tout coché, ou sur demande. */
const FirstSteps = ({ state, slug }: { state: FirstStepsState; slug?: string }) => {
  const [closed, setClosed] = useState(hidden);
  const steps = firstSteps(state, slug);
  const done = steps.filter((s) => s.done).length;
  const current = steps.find((s) => !s.done);
  if (closed || !current) return null;

  return (
    <section aria-labelledby="premiers-pas" className="mb-4 rounded-card border border-line bg-white">
      <div className="flex items-center justify-between gap-3 py-2 pl-4 pr-2 sm:pl-6">
        <h2 id="premiers-pas" className="text-sm font-semibold text-ink">
          Premiers pas <span className="font-normal text-ink-soft">· {done} sur {steps.length}</span>
        </h2>
        <button
          type="button"
          aria-label="Masquer les premiers pas"
          title="Masquer"
          onClick={() => {
            try { window.localStorage.setItem(KEY, "1"); } catch { /* stockage indisponible */ }
            setClosed(true);
          }}
          className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-inset hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <ol className="grid border-t border-line lg:grid-cols-4">
        {steps.map((s, i) => {
          const on = s.id === current.id;
          return (
            <li key={s.id} aria-current={on ? "step" : undefined} className={cn("flex gap-3 border-b border-line px-4 py-4 last:border-b-0 sm:px-6 lg:border-b-0 lg:border-r lg:last:border-r-0", !on && "py-3 lg:py-4")}>
              <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold", s.done ? "bg-success text-white" : on ? "bg-ink text-white" : "border border-line-strong text-ink-soft")}>
                {s.done ? <Check className="h-3.5 w-3.5" aria-label="Fait" /> : i + 1}
              </span>
              <div className="min-w-0">
                <h3 className={cn("text-sm font-semibold", s.done ? "text-ink-soft" : "text-ink")}>{s.title}</h3>
                <p className={cn("mt-0.5 text-small text-ink-soft", !on && "hidden lg:block")}>{s.text}</p>
                {on && <Link to={s.to} className="action-link mt-1">{s.action} <ArrowRight className="h-4 w-4" aria-hidden /></Link>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default FirstSteps;
