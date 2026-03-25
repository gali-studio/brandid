const LiveCdnLinks = () => (
  <>
    <p>La scène est familière. Vous livrez un projet. Le client reçoit ses fichiers via WeTransfer. Trois mois plus tard, il cherche le logo pour son nouveau prestataire web. Le lien a expiré. Votre logo — le vrai, en SVG — se retrouve remplacé par un fichier pixelisé à 72 dpi.</p>
    <p>Ce n'est pas un problème de client inattentif. C'est un problème d'infrastructure de livraison. Et il a une solution simple : <strong>des URLs permanentes pour chaque asset</strong>.</p>

    <div className="h-px bg-muted my-9" />

    <h2>Le problème structurel de la livraison d'assets</h2>

    <h3>1. Les liens expirent</h3>
    <p>WeTransfer gratuit supprime les fichiers après 7 jours. Google Drive se révoque. La durée de vie d'un lien est incompatible avec la durée de vie d'une identité de marque.</p>

    <h3>2. Les versions se multiplient sans contrôle</h3>
    <p>Chaque renvoi crée un nouveau fichier. Le client se retrouve avec <code className="bg-muted px-1.5 py-0.5 rounded text-xs">logo_v1.svg</code>, <code className="bg-muted px-1.5 py-0.5 rounded text-xs">logo_final.svg</code>, <code className="bg-muted px-1.5 py-0.5 rounded text-xs">logo_final_CORRECT.svg</code>.</p>

    <h3>3. L'agence n'a aucune visibilité</h3>
    <p>Une fois envoyé, vous ne savez plus ce qu'il advient. Qui l'a téléchargé ? Quelle version est en production ?</p>

    <blockquote className="border-l-[3px] border-[#16A34A] pl-5 my-7">
      <p className="text-lg font-semibold italic text-foreground !mb-0">« L'URL d'un asset ne devrait jamais changer. C'est le fichier derrière qui évolue. »</p>
    </blockquote>

    <div className="h-px bg-muted my-9" />

    <h2>Ce que sont les Live CDN Links</h2>
    <p>Un <strong>Live CDN Link</strong> est une URL permanente qui pointe toujours vers la version actuelle d'un asset. Vous remplacez le fichier — l'URL reste identique.</p>

    <div className="bg-[hsl(0_0%_12%)] rounded-xl p-5 font-mono text-sm text-[#D4D4D4] overflow-x-auto my-5 leading-relaxed">
      <div>cdn.brandid.online/<span className="text-primary-container">votre-agence</span>/logo.svg</div>
      <div className="text-[#6A9955]">→ résout vers logo_orange_v3.svg (version actuelle)</div>
      <br />
      <div>cdn.brandid.online/<span className="text-primary-container">votre-agence</span>/logo-blanc.svg</div>
      <div className="text-[#6A9955]">→ résout vers logo_blanc_v2.svg</div>
    </div>

    <div className="bg-[hsl(142_76%_96%)] rounded-xl p-5 my-7">
      <p className="text-sm text-[hsl(142_60%_20%)] !mb-0"><strong className="text-[hsl(142_60%_15%)]">Ce qui change :</strong> vous remplacez le logo de votre client après une révision. Tous les endroits où ce lien CDN est utilisé affichent automatiquement le nouveau logo. Sans email. Sans friction.</p>
    </div>

    <h2>Les usages concrets en agence</h2>

    <div className="grid grid-cols-3 gap-3 my-7">
      {[
        { num: "Figma", label: "Logo toujours à jour dans tous les fichiers de design" },
        { num: "Canva", label: "Templates clients synchronisés sans re-import" },
        { num: "Web", label: "Balise img src pointant vers l'asset CDN" },
      ].map(s => (
        <div key={s.num} className="bg-card rounded-xl p-4 text-center shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
          <div className="text-lg font-bold text-[#16A34A]">{s.num}</div>
          <div className="text-[11px] text-muted-foreground mt-1 leading-snug">{s.label}</div>
        </div>
      ))}
    </div>

    <div className="h-px bg-muted my-9" />

    <h2>Avant / après : la comparaison</h2>

    <div className="bg-card rounded-xl overflow-hidden shadow-[0_12px_40px_rgba(28,27,27,0.04)] my-6">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="bg-muted">
            <th className="p-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Situation</th>
            <th className="p-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Classique</th>
            <th className="p-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Live CDN Links</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["Logo révisé", "Renvoi par email, risque de mauvaise version", "URL identique, fichier résolu automatiquement"],
            ["Prestataire web", "Téléchargement local, version figée", "URL CDN dans le src, synchronisée"],
            ["6 mois plus tard", "Lien expiré, mauvaise version", "Même URL toujours valide"],
            ["Refonte logo", "Re-livraison manuelle sur chaque support", "Remplacement dans le hub, propagation auto"],
          ].map(([situation, bad, good]) => (
            <tr key={situation} className="border-b border-muted last:border-0">
              <td className="p-3 font-semibold text-foreground">{situation}</td>
              <td className="p-3 text-destructive">{bad}</td>
              <td className="p-3 text-[hsl(142_71%_35%)]">{good}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <h2>Conclusion</h2>
    <p>Le problème de la « bonne version du logo » n'est pas un problème de communication — c'est un problème d'infrastructure. Une URL qui ne change jamais, pointant vers un fichier qui peut évoluer : c'est l'approche qui fait la différence.</p>
  </>
);

export default LiveCdnLinks;
