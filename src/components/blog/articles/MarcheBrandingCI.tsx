const MarcheBrandingCI = () => (
  <>
    <p>Il y a dix ans, une agence de communication créative à Abidjan était presque automatiquement visible. Le marché était restreint. En 2026, ce temps est révolu. Le secteur a explosé, porté par l'essor des PME formelles, la digitalisation accélérée, et l'émergence d'une génération d'entrepreneurs ivoiriens exigeants sur leur image.</p>
    <p>Dans ce contexte, la question n'est plus <em>« comment avoir des clients »</em> — c'est <em>« comment mériter leur confiance face à 200 autres agences ? »</em></p>

    <div className="h-px bg-muted my-9" />

    <h2>Le marché en chiffres</h2>
    <div className="grid grid-cols-3 gap-3 my-7">
      {[
        { num: "200+", label: "agences de communication actives à Abidjan en 2026" },
        { num: "×3", label: "croissance du nombre d'agences créatives en 5 ans" },
        { num: "68%", label: "des PME ivoiriennes ont investi dans leur identité de marque" },
      ].map(s => (
        <div key={s.num} className="bg-card rounded-xl p-4 text-center shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
          <div className="text-2xl font-bold text-[#D97706]">{s.num}</div>
          <div className="text-[11px] text-muted-foreground mt-1 leading-snug">{s.label}</div>
        </div>
      ))}
    </div>

    <p>Le marché ivoirien du branding est en pleine structuration. D'un côté, une demande en forte hausse. De l'autre, une offre fragmentée et hétérogène.</p>

    <h2>Ce que les clients ivoiriens attendent en 2026</h2>

    <h3>La transparence sur le processus</h3>
    <p>Le client veut comprendre ce qu'il achète, à quelle étape le projet en est. Les agences qui structurent leur processus de façon visible gagnent en crédibilité.</p>

    <h3>La qualité perçue du livrable final</h3>
    <p>Un brand book interactif accessible en ligne produit un effet bien différent d'un PDF envoyé par email. La forme du livrable est devenue partie intégrante de la valeur perçue.</p>

    <h3>La réactivité et la clarté des échanges</h3>
    <p>Les cycles de validation longs sont la principale source d'insatisfaction. La réactivité organisationnelle est devenue un critère de sélection.</p>

    <blockquote className="border-l-[3px] border-[#D97706] pl-5 my-7">
      <p className="text-lg font-semibold italic text-foreground !mb-0">« En 2026, la différence entre une bonne agence et une excellente agence se joue autant sur l'expérience client que sur la qualité créative. »</p>
    </blockquote>

    <div className="h-px bg-muted my-9" />

    <h2>Comment se différencier dans un marché saturé</h2>

    {[
      { title: "1. Professionnaliser la livraison", desc: "Livrer un brand book en ligne plutôt qu'un PDF, c'est livrer une expérience. Un lien partageable, des assets centralisés, un processus de validation intégré." },
      { title: "2. Réduire les délais de livraison", desc: "La capacité à livrer un premier jet en 48h ou un brand book complet en une semaine est un avantage concurrentiel réel." },
      { title: "3. Construire une relation sur la durée", desc: "Les agences qui créent de la valeur dans le temps construisent un revenu récurrent et une fidélité client difficile à casser." },
      { title: "4. Documenter et transmettre", desc: "Un brand book bien construit réduit la dépendance du client à l'agence — et augmente la probabilité qu'il revienne pour les projets stratégiques." },
    ].map(d => (
      <div key={d.title} className="bg-card rounded-xl p-5 my-3 shadow-[0_12px_40px_rgba(28,27,27,0.04)] border-l-[3px] border-[#D97706]">
        <h4 className="text-sm font-semibold text-foreground mb-1">{d.title}</h4>
        <p className="text-sm text-muted-foreground !mb-0">{d.desc}</p>
      </div>
    ))}

    <h2>Les segments porteurs en Côte d'Ivoire</h2>
    <ul className="space-y-2 my-5">
      <li className="flex gap-2.5 text-base text-secondary-foreground/70"><span className="text-[#D97706] font-bold shrink-0">→</span> <span><strong>Fintech et services financiers</strong> — Néobanques, paiement mobile, plateformes d'épargne</span></li>
      <li className="flex gap-2.5 text-base text-secondary-foreground/70"><span className="text-[#D97706] font-bold shrink-0">→</span> <span><strong>Agroalimentaire et FMCG</strong> — Marques locales vs imports en grande distribution</span></li>
      <li className="flex gap-2.5 text-base text-secondary-foreground/70"><span className="text-[#D97706] font-bold shrink-0">→</span> <span><strong>Immobilier et construction</strong> — Image institutionnelle haut de gamme</span></li>
      <li className="flex gap-2.5 text-base text-secondary-foreground/70"><span className="text-[#D97706] font-bold shrink-0">→</span> <span><strong>Santé et bien-être</strong> — Cliniques, labos, cosmétiques locales</span></li>
    </ul>

    <div className="bg-[hsl(45_93%_95%)] rounded-xl p-5 my-7">
      <p className="text-sm text-[hsl(30_80%_20%)] !mb-0"><strong className="text-[hsl(30_80%_30%)]">Opportunité régionale :</strong> Abidjan est la porte d'entrée de la sous-région UEMOA. Les agences structurées pour livrer en digital peuvent servir Sénégal, Mali, Burkina Faso et Bénin sans mobilité physique.</p>
    </div>

    <h2>Conclusion</h2>
    <p>Le marché du branding en Côte d'Ivoire est à un point d'inflexion. Les agences qui survivront seront celles qui auront allié excellence créative et excellence opérationnelle.</p>
    <p>Se démarquer en 2026, c'est livrer mieux, livrer plus vite et offrir une expérience client qui justifie la confiance — et le tarif.</p>
  </>
);

export default MarcheBrandingCI;
