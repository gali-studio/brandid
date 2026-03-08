import { X } from "lucide-react";

interface Comment {
  id: string;
  author: string;
  text: string;
  time: string;
  sectionId: string;
}

const mockComments: Comment[] = [
  { id: "1", author: "Julie M.", text: "Le contraste du logo sur fond sombre est insuffisant", time: "Il y a 2h", sectionId: "logo-usage" },
  { id: "2", author: "Marc D.", text: "Peut-on ajouter une variante monochrome ?", time: "Il y a 5h", sectionId: "logo-versions" },
  { id: "3", author: "Sarah K.", text: "Les couleurs secondaires ne sont pas assez contrastées", time: "Hier", sectionId: "colors-palette" },
  { id: "4", author: "Julie M.", text: "Typo body trop petite en mobile", time: "Hier", sectionId: "typo-body" },
  { id: "5", author: "Marc D.", text: "Manque d'exemples d'application", time: "Il y a 2j", sectionId: "applications" },
];

interface CommentsPanelProps {
  onClose: () => void;
}

const CommentsPanel = ({ onClose }: CommentsPanelProps) => (
  <aside className="w-[300px] shrink-0 border-l border-border bg-card overflow-y-auto">
    <div className="flex items-center justify-between p-4 border-b border-border">
      <h3 className="text-[13px] font-semibold text-foreground">Commentaires ({mockComments.length})</h3>
      <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
        <X className="h-4 w-4" />
      </button>
    </div>
    <div className="p-3 space-y-2">
      {mockComments.map((c) => (
        <div key={c.id} className="rounded-lg border border-border p-3 hover:border-primary/30 transition-colors cursor-pointer">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[12px] font-semibold text-foreground">{c.author}</span>
            <span className="text-[10px] text-muted-foreground">{c.time}</span>
          </div>
          <p className="text-[12px] text-foreground/80 leading-relaxed">{c.text}</p>
        </div>
      ))}
    </div>
  </aside>
);

export default CommentsPanel;
