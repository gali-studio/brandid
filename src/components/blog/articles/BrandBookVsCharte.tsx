const BrandBookVsCharte = () => (
  <>
    <p>La question revient dans presque tous les briefs de branding. Le client dit « charte graphique ». L'agence pense « brand book ». Les deux termes sont utilisés de façon interchangeable — à tort. Derrière cette confusion sémantique se cache une différence structurelle qui conditionne la valeur de votre livrable.</p>
    <p>Clarifier cette distinction, c'est aussi clarifier votre offre. Et une offre claire se vend mieux.</p>

    <div className="h-px bg-muted my-9" />

    <h2>La charte graphique : le code visuel de la marque</h2>
    <p>La charte graphique est un document normatif. Son rôle est de définir les règles d'usage des éléments visuels d'une marque : logo, couleurs, typographies, iconographie.</p>
    <ul className="space-y-2 my-5">
      <li className="flex gap-2.5 text-base text-secondary-foreground/70"><span className="text-primary-container font-bold shrink-0">→</span> Quelle est la zone de protection du logo ?</li>
      <li className="flex gap-2.5 text-base text-secondary-foreground/70"><span className="text-primary-container font-bold shrink-0">→</span> Quels sont les codes HEX, RVB et CMJN de chaque couleur ?</li>
      <li className="flex gap-2.5 text-base text-secondary-foreground/70"><span className="text-primary-container font-bold shrink-0">→</span> Quelle police pour les titres, les corps de texte ?</li>
      <li className="flex gap-2.5 text-base text-secondary-foreground/70"><span className="text-primary-container font-bold shrink-0">→</span> Quels sont les usages interdits ?</li>
    </ul>
    <p>La charte est centrée sur le <strong>comment</strong> : comment utiliser les éléments visuels correctement.</p>

    <div className="h-px bg-muted my-9" />

    <h2>Le brand book : l'histoire et le système de la marque</h2>
    <p>Le brand book est un document stratégique et opérationnel. Il contient la charte graphique — mais va bien au-delà. Il contextualise l'identité visuelle dans une vision plus large.</p>
    <ul className="space-y-2 my-5">
      <li className="flex gap-2.5 text-base text-secondary-foreground/70"><span className="text-primary-container font-bold shrink-0">→</span> Quelle est la mission de la marque ? Sa vision à 5 ans ?</li>
      <li className="flex gap-2.5 text-base text-secondary-foreground/70"><span className="text-primary-container font-bold shrink-0">→</span> Quelles valeurs guident ses décisions ?</li>
      <li className="flex gap-2.5 text-base text-secondary-foreground/70"><span className="text-primary-container font-bold shrink-0">→</span> Comment parle-t-elle ? Quel ton de voix ?</li>
    </ul>

    <blockquote className="border-l-[3px] border-primary pl-5 my-7">
      <p className="text-lg font-semibold italic text-foreground !mb-0">« La charte dit comment utiliser le logo. Le brand book explique pourquoi ce logo, et ce qu'il représente. »</p>
    </blockquote>

    <h2>La comparaison structurelle</h2>
    <div className="bg-card rounded-xl overflow-hidden shadow-[0_12px_40px_rgba(28,27,27,0.04)] my-6">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="bg-muted">
            <th className="p-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Dimension</th>
            <th className="p-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Charte graphique</th>
            <th className="p-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Brand book</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["Périmètre", "Visuel uniquement", "Visuel + stratégique + éditorial"],
            ["Question centrale", "Comment utiliser ?", "Qui est la marque ?"],
            ["Destinataires", "Prestataires techniques", "Toutes les parties prenantes"],
            ["Format typique", "PDF statique, 8-40 pages", "Document interactif, chapitres navigables"],
            ["Durée d'utilité", "Jusqu'à la prochaine refonte", "Référence vivante, mise à jour continue"],
          ].map(([dim, charte, bb]) => (
            <tr key={dim} className="border-b border-muted last:border-0">
              <td className="p-3 font-semibold text-foreground">{dim}</td>
              <td className="p-3 text-muted-foreground">{charte}</td>
              <td className="p-3 text-primary font-medium">{bb}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <h2>Ce que contient un brand book complet</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-6">
      {[
        { icon: "🎯", title: "Identité & positionnement", desc: "Mission, vision, valeurs, promesse de marque." },
        { icon: "🎨", title: "Logo & identité visuelle", desc: "Variations du logo, zone de protection, usages." },
        { icon: "🎨", title: "Palette de couleurs", desc: "Couleurs primaires et secondaires avec valeurs." },
        { icon: "🔤", title: "Typographie", desc: "Polices, hiérarchie, tailles, interlignage." },
        { icon: "📸", title: "Style photographique", desc: "Direction artistique, ambiances, traitements." },
        { icon: "✍️", title: "Ton de voix", desc: "Registre, vocabulaire, exemples de formulations." },
        { icon: "📱", title: "Applications digitales", desc: "Site web, réseaux sociaux, email, apps." },
        { icon: "🖨️", title: "Applications print", desc: "Papeterie, signalétique, packaging." },
      ].map(ch => (
        <div key={ch.title} className="bg-card rounded-xl p-4 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
          <div className="text-xl mb-2">{ch.icon}</div>
          <h4 className="text-sm font-semibold text-foreground mb-1">{ch.title}</h4>
          <p className="text-xs text-muted-foreground !mb-0 leading-relaxed">{ch.desc}</p>
        </div>
      ))}
    </div>

    <h2>Conclusion</h2>
    <p>Charte graphique et brand book ne sont pas des synonymes — ils sont des niveaux différents du même système de marque. Proposer un brand book plutôt qu'une charte, c'est proposer un outil de référence au lieu d'un document d'archive.</p>
  </>
);

export default BrandBookVsCharte;
