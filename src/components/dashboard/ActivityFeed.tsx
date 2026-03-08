const activities = [
  { id: "1", text: 'Logo mis à jour sur "Acme Corp"', time: "Il y a 2h" },
  { id: "2", text: 'Nouvelle palette ajoutée à "StartupX"', time: "Il y a 5h" },
  { id: "3", text: '"TechBrand" publié et partagé', time: "Hier" },
  { id: "4", text: "Commentaire résolu sur la typographie", time: "Hier" },
  { id: "5", text: 'Nouveau projet "FinanceApp" créé', time: "Il y a 2j" },
];

const ActivityFeed = () => (
  <div className="space-y-1">
    <h3 className="font-display text-sm font-semibold text-foreground mb-3">Activité récente</h3>
    {activities.map((a) => (
      <div key={a.id} className="flex items-start gap-3 rounded-lg px-3 py-2 hover:bg-secondary/50 transition-colors cursor-pointer">
        <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-foreground truncate">{a.text}</p>
          <p className="text-xs text-muted-foreground">{a.time}</p>
        </div>
      </div>
    ))}
  </div>
);

export default ActivityFeed;
