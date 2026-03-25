const BrandBookUneJournee = () => (
  <>
    <p>Deux semaines. C'est le délai moyen qu'une agence passe entre la validation du brief et la livraison d'un brand book. Pas parce que le travail créatif est long — le travail créatif se fait en quelques heures. Parce que le reste — structurer, exporter, partager, recueillir les retours — est un empilement de frictions.</p>
    <p>La bonne nouvelle : ces frictions ne sont pas inévitables. Un workflow se change.</p>

    <div className="h-px bg-muted my-9" />

    <h2>Où passe vraiment le temps</h2>
    <div className="grid grid-cols-3 gap-3 my-7">
      {[
        { num: "~30%", label: "Travail créatif (design, rédaction, conception)" },
        { num: "~25%", label: "Mise en forme, export, préparation" },
        { num: "~45%", label: "Allers-retours, coordination, re-livraison" },
      ].map(s => (
        <div key={s.num} className="bg-card rounded-xl p-4 text-center shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
          <div className="text-2xl font-bold text-destructive">{s.num}</div>
          <div className="text-[11px] text-muted-foreground mt-1 leading-snug">{s.label}</div>
        </div>
      ))}
    </div>

    <p>La création ne représente qu'un tiers du temps total. Les deux tiers restants sont des tâches de coordination — et ce sont celles que les bons outils permettent de comprimer.</p>

    <blockquote className="border-l-[3px] border-destructive pl-5 my-7">
      <p className="text-lg font-semibold italic text-foreground !mb-0">« Le travail créatif va vite. C'est tout ce qui l'entoure qui ralentit la livraison. »</p>
    </blockquote>

    <h2>La méthode en une journée</h2>
    <p>Ce planning suppose un brief client validé et un positionnement déjà établi.</p>

    {[
      { time: "09h00 – 10h00", period: "Matin", title: "Choisir le template et initialiser", desc: "Sélectionnez le template adapté. Configurez le nom, les couleurs, invitez les co-éditeurs." },
      { time: "10h00 – 12h30", period: "Matin", title: "Remplir les sections clés", desc: "Mission, vision, valeurs, couleurs, typo, logo. Blocs de contenu en drag & drop." },
      { time: "13h30 – 15h00", period: "Après-midi", title: "Uploader et organiser les assets", desc: "Logos SVG/PNG/EPS, polices WOFF2, palettes ASE. Chaque fichier avec URL permanente." },
      { time: "15h00 – 16h00", period: "Après-midi", title: "Relire et vérifier le Brand Score", desc: "Le Brand Score calcule la complétude (0-100). Visez 75+ avant publication." },
      { time: "16h00 – 16h30", period: "Fin de journée", title: "Publier et partager le lien", desc: "Activez le lien public. Copiez l'URL. Envoyez au client. Brand book en ligne." },
    ].map((step, i) => (
      <div key={i} className="flex gap-4 mb-5 relative">
        {i < 4 && <div className="absolute left-[15px] top-[34px] bottom-0 w-px bg-muted" />}
        <div className="w-8 h-8 rounded-full bg-destructive text-white flex items-center justify-center text-xs font-bold shrink-0 z-10">
          {step.period.charAt(0)}
        </div>
        <div className="flex-1 pt-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-destructive mb-1">{step.time} · {step.period}</div>
          <h4 className="text-sm font-semibold text-foreground mb-1">{step.title}</h4>
          <p className="text-sm text-muted-foreground !mb-0">{step.desc}</p>
        </div>
      </div>
    ))}

    <div className="bg-[hsl(0_86%_96%)] rounded-xl p-5 my-7">
      <p className="text-sm text-[hsl(0_60%_25%)] !mb-0"><strong className="text-[hsl(0_63%_31%)]">Total : 6h de travail effectif</strong> pour un brand book complet, structuré, en ligne, avec assets centralisés et lien de partage permanent.</p>
    </div>

    <h2>Les 3 conditions pour que ça marche</h2>

    <h3>1. Un brief solide en entrée</h3>
    <p>La méthode en une journée ne raccourcit pas la phase stratégique — elle la suppose faite. Si le positionnement n'est pas validé, ajoutez une demi-journée de briefing.</p>

    <h3>2. Des assets préparés à l'avance</h3>
    <p>Logos en plusieurs formats, polices en fichiers libres, palette finalisée. Le gain vient de la suppression des frictions d'organisation.</p>

    <h3>3. Un template adapté au périmètre</h3>
    <p>Minimal (4 chapitres), Startup (5), Essentiel (8), Complet (12). Adaptez le scope au budget.</p>

    <div className="bg-[hsl(24_100%_95%)] rounded-xl p-5 my-7">
      <p className="text-sm text-[hsl(24_60%_25%)] !mb-0"><strong className="text-[hsl(24_100%_32%)]">Ce que ça change :</strong> livrer en une journée, c'est pouvoir accepter plus de projets. C'est aussi un argument commercial. Et c'est libérer du temps créatif pour ce qui a vraiment de la valeur.</p>
    </div>

    <h2>Conclusion</h2>
    <p>La vitesse de livraison d'un brand book n'est pas une question de talent — c'est une question d'infrastructure. Avec un template adapté, un hub d'assets intégré et un lien de partage permanent, les frictions disparaissent. Il ne reste que le travail créatif.</p>
  </>
);

export default BrandBookUneJournee;
