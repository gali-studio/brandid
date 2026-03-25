const ValidationClient = () => (
  <>
    <p>Vous envoyez le PDF de la charte. Le client répond 48h plus tard avec cinq lignes de commentaires mélangés : deux observations sur le logo, une remarque sur la couleur principale, une question sur la typo et — au passage — une validation de la section identité. Vous extrayez les infos. Vous corrigez. Vous renvoyez. La boucle repart.</p>
    <p>Ce n'est pas un problème de client indécis. C'est un problème de processus. Et un processus peut se structurer.</p>

    <div className="h-px bg-muted my-9" />

    <h2>Pourquoi les boucles de validation s'installent</h2>
    <p>La boucle email n'est pas une fatalité — elle est le résultat prévisible d'un workflow non structuré. Quand le canal de communication est généraliste (email, WhatsApp, appel), le feedback le devient aussi.</p>

    <h3>Le problème du feedback en vrac</h3>
    <p>Un email de retour client contient rarement des commentaires proprement scopés. Il mélange les sections, les niveaux de décision et les degrés d'urgence. Résultat : vous passez autant de temps à décrypter et trier le feedback qu'à l'implémenter.</p>

    <h3>Le problème de la validation implicite</h3>
    <p>Sans statut explicite par section — validé, en cours, à corriger — personne ne sait vraiment où en est le projet. Une section dont le client n'a pas reparlé depuis deux semaines est-elle validée ou oubliée ?</p>

    <h3>Le problème de la multiplicité des interlocuteurs</h3>
    <p>Sur un projet de branding, le client final n'est souvent pas seul. La directrice donne son avis. Le DG doit valider. Sans point d'entrée unique et structuré, les retours se contredisent.</p>

    <blockquote className="border-l-[3px] border-[#7C3AED] pl-5 my-7">
      <p className="text-lg font-semibold italic text-foreground !mb-0">« Un feedback non structuré n'est pas un retour client — c'est une conversation qu'il faut encore transformer en décision. »</p>
    </blockquote>

    <div className="grid grid-cols-3 gap-3 my-7">
      {[
        { num: "5–10", label: "jours de délai moyen de validation par email" },
        { num: "−67%", label: "de réduction avec un workflow intégré" },
        { num: "24h", label: "délai moyen avec un brand book digital" },
      ].map(s => (
        <div key={s.num} className="bg-card rounded-xl p-4 text-center shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
          <div className="text-2xl font-bold text-[#7C3AED]">{s.num}</div>
          <div className="text-[11px] text-muted-foreground mt-1 leading-snug">{s.label}</div>
        </div>
      ))}
    </div>

    <div className="h-px bg-muted my-9" />

    <h2>Les 4 principes d'un workflow de validation efficace</h2>

    <h3>1. Structurer le livrable avant de demander le feedback</h3>
    <p>Un client ne peut pas valider un document de 40 pages d'un seul bloc. Il a besoin de chapitres clairs, de sections bien délimitées, et d'un point d'entrée par sujet.</p>

    <h3>2. Définir un statut explicite pour chaque section</h3>
    <div className="flex flex-wrap gap-2 my-5">
      <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-[hsl(142_76%_93%)] text-[hsl(142_64%_24%)]">✓ Validé</span>
      <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-[hsl(45_93%_94%)] text-[hsl(30_80%_30%)]">⟳ En cours</span>
      <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-[hsl(0_86%_96%)] text-[hsl(0_63%_31%)]">✗ À corriger</span>
    </div>

    <h3>3. Centraliser les commentaires au bon endroit</h3>
    <p>Le commentaire le plus actionnable est celui qui est attaché directement à la section qu'il concerne. Un commentaire sur la couleur principale placé <em>dans</em> la section Couleurs évite toute ambiguïté.</p>

    <h3>4. Établir un historique des décisions</h3>
    <p>Chaque projet de branding produit des décisions qui seront questionnées plus tard. Un historique de validation horodaté est votre meilleure protection.</p>

    <div className="h-px bg-muted my-9" />

    <h2>Le workflow concret en 5 étapes</h2>

    {[
      { num: "1", title: "Publiez le brand book avec les sections à valider", desc: "Sélectionnez les chapitres prêts. Les sections en chantier restent en brouillon." },
      { num: "2", title: "Partagez un lien unique", desc: "Accessible sans compte, avec ou sans mot de passe." },
      { num: "3", title: "Le client commente section par section", desc: "Feedback contextualisé, horodaté, visible par les parties prenantes." },
      { num: "4", title: "Vous corrigez en temps réel", desc: "La modification est immédiatement visible sur le lien partagé." },
      { num: "5", title: "La section passe en « Validé »", desc: "Décision tracée, horodatée, avec l'historique des échanges." },
    ].map(step => (
      <div key={step.num} className="flex gap-4 mb-5">
        <div className="w-8 h-8 rounded-full bg-[#7C3AED] text-white flex items-center justify-center text-sm font-bold shrink-0">{step.num}</div>
        <div>
          <h4 className="text-sm font-semibold text-foreground mb-1">{step.title}</h4>
          <p className="text-sm text-muted-foreground !mb-0">{step.desc}</p>
        </div>
      </div>
    ))}

    <h2>Les deux scénarios terrain</h2>

    <div className="bg-card rounded-xl p-5 my-4 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-destructive mb-2">🔴 Sans workflow structuré</div>
      <p className="text-sm text-muted-foreground !mb-0">Vous envoyez le PDF le lundi. Vendredi, six commentaires mélangés. Trois semaines pour valider deux sections.</p>
    </div>
    <div className="bg-card rounded-xl p-5 my-4 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[hsl(142_71%_35%)] mb-2">🟢 Avec un brand book digital</div>
      <p className="text-sm text-muted-foreground !mb-0">Vous publiez le lundi. Le client commente mardi. Correction dans l'après-midi. Mercredi : « Validé ». Deux jours. Zéro email.</p>
    </div>

    <h2>Conclusion</h2>
    <p>Les boucles d'emails ne sont pas une fatalité du métier d'agence — elles sont le symptôme d'un workflow non structuré. Structurer la validation, c'est structurer la relation client.</p>
  </>
);

export default ValidationClient;
