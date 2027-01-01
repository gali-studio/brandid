import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import type { Todo } from "@/lib/todo";

const SHOWN = 6;

const row = "flex min-h-11 items-center gap-3 rounded-pill border border-dashed border-line-strong px-5 py-2 transition-colors hover:bg-inset";

const TodoCard = ({ todos }: { todos: Todo[] }) => (
  <section className="rounded-card border border-line bg-white p-6" aria-labelledby="a-traiter">
    <h3 id="a-traiter" className="mb-3 text-sm font-semibold text-ink">À traiter</h3>
    {todos.length === 0 ? (
      <p className="py-4 text-small text-ink-soft">Rien à traiter pour l'instant.</p>
    ) : (
      <ul className="space-y-2">
        {todos.slice(0, SHOWN).map((todo) => {
          const content = (
            <>
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: todo.brand.primary_color }} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block text-small font-semibold text-ink">{todo.label}</span>
                <span className="block truncate text-xs text-ink-soft">{todo.brand.name}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden />
            </>
          );
          return (
            <li key={todo.key}>
              {todo.href.startsWith("mailto:") ? <a href={todo.href} className={row}>{content}</a> : <Link to={todo.href} className={row}>{content}</Link>}
            </li>
          );
        })}
      </ul>
    )}
    {todos.length > SHOWN && <p className="mt-3 text-xs text-ink-soft">Et {todos.length - SHOWN} autres.</p>}
  </section>
);

export default TodoCard;
