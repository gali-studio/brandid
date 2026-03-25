const ChartePdfObsolete = () => (
  <>
    <p>Il y a quelque chose de rassurant dans un PDF bien mis en page. On a passé deux jours à le finaliser. Le client a dit « c'est exactement ce qu'il me fallait ». Satisfaction du travail accompli.</p>
    <p>Six mois plus tard, le même client envoie un visuel pour validation. Mauvaise couleur de fond. Mauvaise graisse typographique. Et le logo — celui relivré en décembre après révision — n'est pas celui utilisé. Ce n'est pas la faute du client. <strong>C'est la faute du format.</strong></p>

    <div className="h-px bg-muted my-9" />

    <h2>Le PDF a été conçu pour l'impression, pas pour la collaboration</h2>
    <p>Adobe a créé le PDF en 1992 pour une raison précise : permettre à n'importe qui d'imprimer un document identique, quel que soit l'ordinateur. C'est un format figé, pensé pour l'immobilité.</p>
    <p>Or, une <strong>identité de marque</strong> vit et évolue. Les équipes changent. Les supports se multiplient. Le client recrute un community manager qui n'était pas là au débrief. Un freelance est missionné six mois après la livraison.</p>

    <div className="bg-[hsl(24_100%_95%)] rounded-xl p-5 my-7">
      <p className="text-sm text-[hsl(24_60%_25%)] !mb-0"><strong className="text-[hsl(24_100%_32%)]">À retenir :</strong> Une charte graphique n'est pas un livrable ponctuel — c'est un outil de référence vivant. Le PDF, lui, est mort à l'instant où vous avez cliqué sur « Exporter ».</p>
    </div>

    <h2>Les 4 problèmes concrets que le PDF crée chaque semaine</h2>

    <h3>1. La version qui circule n'est jamais la bonne</h3>
    <p>Sans contrôle de version, chaque envoi email crée une version fantôme. Les équipes internes, les sous-traitants, l'agence RP et le prestataire web travaillent souvent sur des versions différentes de la même charte graphique.</p>

    <h3>2. Les assets sources sont introuvables</h3>
    <p>Le PDF documente les règles. Mais les fichiers sources — SVG, WOFF, .ai, palettes ASE — vivent dans un Google Drive dont le lien a expiré ou un WeTransfer que personne n'a téléchargé à temps.</p>

    <h3>3. La validation est un calvaire organisationnel</h3>
    <p>Demander à un client de valider une charte via PDF, c'est lui demander d'annoter un document figé avec des outils inadaptés, puis de retourner ses commentaires par email ou WhatsApp.</p>

    <h3>4. Le client ne s'en empare pas</h3>
    <p>Un PDF de 40 pages est intimidant. Peu de clients le lisent intégralement. La charte conçue avec rigueur devient un document de référence que personne ne consulte.</p>

    <blockquote className="border-l-[3px] border-primary-container pl-5 my-7">
      <p className="text-lg font-semibold italic text-foreground !mb-0">« Une charte que personne ne consulte n'est pas une charte — c'est une archive. »</p>
    </blockquote>

    <div className="grid grid-cols-3 gap-3 my-7">
      {[
        { num: "67%", label: "des allers-retours agence ↔ client concernent des erreurs d'assets" },
        { num: "3,4", label: "versions d'une même charte en circulation après 6 mois" },
        { num: "×4", label: "le temps passé à retrouver des assets vs. un hub centralisé" },
      ].map(s => (
        <div key={s.num} className="bg-card rounded-xl p-4 text-center shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
          <div className="text-2xl font-bold text-primary-container">{s.num}</div>
          <div className="text-[11px] text-muted-foreground mt-1 leading-snug">{s.label}</div>
        </div>
      ))}
    </div>

    <div className="h-px bg-muted my-9" />

    <h2>Charte PDF vs. Brand book digital : la comparaison</h2>

    <div className="bg-card rounded-xl overflow-hidden shadow-[0_12px_40px_rgba(28,27,27,0.04)] my-6">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="bg-muted">
            <th className="p-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Critère</th>
            <th className="p-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Charte PDF</th>
            <th className="p-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Brand book digital</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["Mise à jour", "Nouvelle version à renvoyer manuellement", "Modification en temps réel, lien identique"],
            ["Accès aux assets", "Fichiers séparés, souvent introuvables", "Hub centralisé, téléchargement direct"],
            ["Validation client", "Email, annotations manuelles", "Commentaires par section, statuts intégrés"],
            ["Partage", "Fichier lourd, lien qui expire", "URL permanente, accessible sans compte"],
            ["Adoption client", "Faible — document rarement consulté", "Forte — navigation fluide, intuitive"],
          ].map(([criteria, bad, good]) => (
            <tr key={criteria} className="border-b border-muted last:border-0">
              <td className="p-3 font-semibold text-foreground">{criteria}</td>
              <td className="p-3 text-destructive">{bad}</td>
              <td className="p-3 text-[hsl(142_71%_35%)]">{good}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <h2>Ce que ça coûte vraiment</h2>
    <p>Pour une agence gérant 10 clients actifs, chaque aller-retour lié à une erreur d'asset représente en moyenne 45 minutes de travail non facturé. Sur un an, c'est plusieurs semaines entières absorbées dans des corrections qui n'auraient jamais dû exister.</p>

    <h2>Comment faire la transition</h2>
    <ol className="list-decimal pl-5 space-y-2 text-base text-secondary-foreground/70">
      <li><strong>Concevez comme avant</strong> — Figma, Illustrator, InDesign. Votre process créatif ne change pas.</li>
      <li><strong>Structurez en chapitres</strong> — Identité, Logo, Couleurs, Typographie, Ton de voix.</li>
      <li><strong>Centralisez vos assets</strong> — Tous les fichiers sources dans un hub avec URL permanente.</li>
      <li><strong>Publiez en un lien</strong> — Votre client accède sans créer de compte.</li>
      <li><strong>Mettez à jour sans re-livrer</strong> — Le lien reste le même, le contenu évolue.</li>
    </ol>

    <h2>Conclusion</h2>
    <p>Le PDF n'est pas mauvais — il est insuffisant pour livrer une <strong>identité de marque</strong> en 2026. Les agences qui livrent des brand books digitaux ne vendent pas juste une charte graphique : elles livrent un système de marque vivant, maintenable et évolutif.</p>
    <p>La question n'est plus <em>« est-ce que je dois passer au brand book digital ? »</em> — c'est <em>« combien de temps encore vais-je perdre avec le PDF ? »</em></p>
  </>
);

export default ChartePdfObsolete;
