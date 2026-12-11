/** International eight-ball (Ultimate Pool) rules, in French. Lines starting with • are list items; **x** is a heading. */
export const RULES_TITLE = 'Règles internationales du billard anglais';

export const RULES_SECTIONS: { title: string; body: string }[] = [
  {
    title: "Esprit du jeu",
    body: `Le jeu est connu sous le nom de "Billard Anglais International" (International Eightball Pool) avec des règles qui doivent être appliquées de manière sportive à tout moment.`,
  },
  {
    title: "Équipement et disposition de la table",
    body: `Tout équipement généralement accepté dans l'industrie est autorisé. Le billard anglais international se joue sur une table rectangulaire à six poches avec six bandes.

Équipement autorisé :
• Une blanche appelée bille de choc (cue ball)
• Deux groupes de billes objets : sept rouges et sept jaunes
• Une bille noire (la 8)
• Repos, râteau, araignée, croix (accessoires de chevalet)
• Queues réglementaires`,
  },
  {
    title: "Objectif du jeu",
    body: `Le billard anglais international se joue avec une bille blanche et quinze billes objets (sept rouges, sept jaunes et une noire). Un joueur doit empocher toutes les billes d'un groupe, tandis que l'autre joueur doit empocher les billes de couleur alternée. Le joueur qui empoche tout son groupe PUIS empoche légalement la bille noire gagne la partie. La bille noire doit être empochée dans un coup séparé.`,
  },
  {
    title: "La casse",
    body: `• Un "Lag for Break" détermine qui casse en premier avec un format de casse alternée par la suite.
• Pour commencer une manche, le joueur qui casse doit positionner la bille blanche n'importe où dans la zone de départ (baulk).
• La casse sera considérée comme "Casse Légale" si le joueur obtient un minimum de trois points cumulatifs :
  - 1 point par bille objet empochée (bille noire incluse)
  - 1 point par bille objet ayant franchi une ligne imaginaire entre les deux poches centrales
• Si la bille noire est empochée lors de la casse, elle est toujours replacée après que toutes les billes se soient immobilisées.`,
  },
  {
    title: "Formation des billes",
    body: `Disposer comme indiqué avec la bille noire sur le point de mouche. La bille de tête sur le marqueur supérieur de la ligne de rack.`,
  },
  {
    title: "En jeu",
    body: `**Décision des groupes :**
Les groupes sont décidés lors de la première bille légalement empochée. La table est considérée comme "ouverte" tant que le choix des groupes (rouge ou jaune) n'a pas encore été déterminé.

**Continuation d'une manche :**
Si un coup légal est joué et que la/les bille(s) du groupe du joueur sont empochées, le jeu continue et le joueur a droit à un coup supplémentaire.

**Coups de combinaison :**
Les billes objets des deux groupes peuvent être empochées sans pénalité en un seul coup de "combinaison". Les coups de combinaison n'ont pas besoin d'être annoncés.

**Fautes standards :**
• Empocher la bille blanche
• Jouer de l'extérieur du baulk quand obligé de jouer depuis le baulk
• Toucher accidentellement toute bille autre que la bille blanche
• Jouer un coup avant que toutes les billes ne soient immobilisées
• Coaching pendant une manche
• Quitter la zone de jeu sans permission
• Jouer un "Push Shot"
• Double frappe de la bille blanche
• Ne pas effectuer un "Coup Légal"
• Jouer sans avoir au moins un pied touchant le sol`,
  },
  {
    title: "Fin de manche",
    body: `Une manche est terminée lorsque la bille noire est empochée lors d'un coup légal et que toutes les billes se sont immobilisées, ou dans une situation de "perte de manche".`,
  },
];
