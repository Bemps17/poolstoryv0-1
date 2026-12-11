/**
 * Rules of English eight-ball, in French, as shown in Réglages › Jeu.
 * Body format: blank lines separate paragraphs, lines starting with • are list items, **x** is a small heading.
 *
 * - Ultimate Pool: translated from the official "International Eightball Rules" endorsed by Ultimate Pool
 *   (version 2d, December 2025, © Lee Kendall), the PDF at the root of the repository (UtimateRules.pdf).
 * - Blackball: summary of the WPA / EBA blackball rules. Leagues often play local variants.
 */
export interface RuleSection {
  title: string;
  body: string;
}

export interface RuleSet {
  id: 'ultimate' | 'blackball';
  title: string;
  subtitle: string;
  source: string;
  sections: RuleSection[];
}

const ULTIMATE: RuleSet = {
  id: 'ultimate',
  title: 'Règles Ultimate Pool',
  subtitle: 'Billard anglais international : 1 visite et bille en main après une faute',
  source: 'Règles « International Eightball » reconnues par Ultimate Pool, version 2d (décembre 2025).',
  sections: [
    {
      title: 'Le jeu',
      body: `Une blanche et quinze billes : sept rouges, sept jaunes et la noire. Un joueur doit empocher tout son groupe (rouges ou jaunes), PUIS empocher la noire sur un coup légal pour gagner la manche. La noire doit être empochée sur un coup à part.

Le jeu se pratique dans un esprit sportif à tout moment.`,
    },
    {
      title: 'Table et matériel',
      body: `• Table à six poches et six bandes.
• Point de la noire : à l'intersection des diagonales qui joignent les poches du milieu aux poches de coin (aux trois quarts de la table).
• Ligne de rack : une ligne de 280 mm qui passe par le point de la noire, avec deux repères : un pour la bille de tête, un pour la noire.
• Ligne de casse (baulk) : parallèle à la bande du bas, à 1/5 de la longueur de la table.
• Accessoires permis : araignée, râteau, col de cygne, croix. Utiliser un accessoire de façon inhabituelle est une faute.`,
    },
    {
      title: 'Le triangle',
      body: `• La noire sur le point de la noire, au centre du triangle.
• La bille de tête sur le repère de tête de la ligne de rack, côté casse.
• Disposition officielle, de la bille de tête vers le fond : rouge ; jaune, rouge ; rouge, NOIRE, jaune ; jaune, rouge, jaune, rouge ; rouge, jaune, jaune, rouge, jaune.
• Aux deux coins arrière : une rouge et une jaune.`,
    },
    {
      title: 'La casse',
      body: `• Un lag désigne qui casse en premier, puis la casse alterne. Chaque joueur envoie sa bille vers la bande du haut : la plus proche de la bande du bas gagne et choisit de casser ou non.
• Le lag est perdu si la bille passe dans la moitié de l'adversaire, ne touche pas la bande du haut, tombe en poche, touche une bande latérale, sort de la table ou s'arrête dans la zone d'une poche de coin.
• La blanche se place n'importe où dans le baulk, sans dépasser la ligne de casse de plus de la moitié de son diamètre.

**Casse légale : au moins 3 points**
• 1 point par bille empochée (noire comprise).
• 1 point par bille non empochée qui a entièrement franchi la ligne imaginaire entre les deux poches du milieu.
• Casse non légale : on remet en place. L'adversaire choisit de casser ou de rendre la casse.

**Après la casse**
• Les groupes ne sont pas attribués à la casse : la table reste ouverte.
• Noire empochée à la casse : elle est toujours replacée sur son point (ou au plus près, vers la bande du haut). Si c'est la seule bille empochée, la main passe à l'adversaire ; sinon, et si la casse est légale, le casseur continue.
• Blanche en poche sur une casse légale : perte de tour, l'adversaire a une visite avec la blanche en main dans le baulk, à jouer dans n'importe quelle direction.
• Blanche hors de la table : faute standard, l'adversaire joue une visite avec la blanche placée n'importe où.`,
    },
    {
      title: 'Choisir son groupe',
      body: `• Le groupe est décidé par la première bille empochée légalement. Avant cela, la table est « ouverte ».
• Une bille de chaque groupe empochée sur le même coup : le joueur prend le groupe touché en premier par la blanche (sauf faute : la table reste ouverte).
• Quand le choix n'est pas évident (billes des deux couleurs collées, joueur caché derrière la noire…), il faut annoncer le groupe visé. Ne pas l'annoncer, ne pas toucher le groupe annoncé ou empocher l'autre groupe : perte de tour, la table reste ouverte.
• Les groupes ne sont jamais décidés sur une faute.`,
    },
    {
      title: 'Pendant la partie',
      body: `• Tant que tu empoches une bille de ton groupe sur un coup légal, tu rejoues.
• Combinaisons : des billes des deux groupes peuvent tomber sur le même coup sans pénalité, à condition de toucher d'abord une de tes billes. Pas besoin d'annoncer.

**Perte de tour (sans faute)**
Tu touches d'abord une de tes billes mais tu n'empoches qu'une bille adverse : l'adversaire reprend la main et joue la blanche là où elle est.

**Coup légal**
La blanche doit d'abord toucher une de tes billes, puis : empocher une bille (sauf la noire si ce n'est pas encore ton tour de la jouer), OU envoyer la blanche ou une bille contre une bande. Les poches comptent comme bandes.`,
    },
    {
      title: 'Fautes standards',
      body: `**Pénalité : l'adversaire joue UNE visite avec la blanche en main.** Il peut la jouer là où elle est, ou la placer n'importe où sur la table.

• Empocher la blanche (« in-off »), sauf à la casse.
• Jouer hors du baulk quand on doit jouer du baulk (la ligne de casse fait partie du baulk).
• Jouer hors de son tour, y compris juste après une faute.
• Toucher la blanche avec autre chose que le procédé, ou toucher une autre bille avec la queue.
• Jouer avant que toutes les billes soient arrêtées.
• Recevoir des conseils pendant la manche (après un avertissement).
• Quitter l'aire de jeu sans permission.
• Coup poussé (le procédé reste au contact de la blanche) ou double touche.
• Ne pas réussir un coup légal.
• Jouer sans un pied au sol.
• Ne pas jouer en s'éloignant d'une bille collée.
• Une bille qui sort de la table et y reste.
• Toucher une bille avec le corps, les vêtements ou l'équipement.
• Sauter par-dessus une bille avec la blanche.
• Marquer la table pour s'aider.
• Dépasser le temps de jeu.`,
    },
    {
      title: 'Fautes qui font perdre la manche',
      body: `• Ne pas jouer volontairement une bille de son groupe en premier.
• Comportement antisportif (deuxième grossièreté, lancer sa queue, contester sans cesse, gêner l'adversaire…).
• Commettre une faute sur le coup où la noire est empochée (sauf à la casse).
• Empocher la noire alors qu'il reste des billes de son groupe, y compris la dernière bille et la noire sur le même coup (sauf à la casse).
• Ne pas tenter volontairement de jouer son groupe.
• Toucher les billes après avoir empoché la noire, avant qu'elles soient arrêtées.
• Toucher volontairement une bille avec la queue ou la main.`,
    },
    {
      title: 'Situations particulières',
      body: `**Billes collées**
Il faut jouer en s'éloignant de TOUTES les billes collées, à 90° ou plus, et réussir un coup légal. Table ouverte : annoncer d'abord un groupe. Si la blanche touche une de tes billes, le contact compte comme touché.

**Bille collée à la bande**
Si la blanche touche d'abord une bille collée à la bande, il faut ensuite : empocher une bille, OU que la blanche touche une bande, OU que la bille collée touche une autre bande, OU qu'une autre bille touche une bande.

**Pat (stalemate)**
Si aucun coup légal n'est possible, le joueur demande le pat. S'il est confirmé, on remet le triangle et celui qui avait cassé recasse.

**Bille sortie de la table**
Faute standard. La blanche : bille en main n'importe où. Une bille objet : replacée sur le point de la noire (ou au plus près vers la bande du haut), dans l'ordre noire, rouge, jaune.

**Bille qui tombe toute seule**
Une bille qui tombe en poche sans avoir été touchée est remise à sa place.

**Temps de jeu**
45 secondes par coup, à partir de l'arrêt des billes. Une prolongation de 15 secondes par manche et par joueur.`,
    },
    {
      title: 'Fin de la manche',
      body: `La manche se termine quand la noire est empochée sur un coup légal et que toutes les billes sont arrêtées, ou sur une faute qui fait perdre la manche.`,
    },
  ],
};

const BLACKBALL: RuleSet = {
  id: 'blackball',
  title: 'Règles du blackball',
  subtitle: 'Règles WPA : coup libre et visite supplémentaire après une faute',
  source: 'Résumé des règles blackball de la WPA et de l’EBA. Beaucoup de ligues jouent des variantes : vérifie le règlement local.',
  sections: [
    {
      title: 'Le jeu',
      body: `Même matériel que l'Ultimate Pool : une blanche, sept rouges, sept jaunes et la noire. Il faut empocher tout son groupe puis la noire pour gagner la manche.

Ce qui change surtout, c'est la pénalité après une faute : pas de bille en main n'importe où, mais un coup libre et une visite supplémentaire.`,
    },
    {
      title: 'Le triangle',
      body: `• La noire sur le point de la noire, au centre du triangle.
• Rouges et jaunes réparties dans le triangle, avec une rouge et une jaune aux deux coins arrière.`,
    },
    {
      title: 'La casse',
      body: `• La blanche se place n'importe où derrière la ligne de baulk.
• Casse légale : au moins une bille empochée, OU au moins deux billes différentes qui franchissent entièrement la ligne entre les poches du milieu.
• Casse non légale : c'est une faute. L'adversaire a un coup libre et une visite, ou peut demander qu'on remette le triangle.
• Noire empochée à la casse : on remet le triangle et le même joueur recasse.
• La table reste ouverte après la casse.`,
    },
    {
      title: 'Pendant la partie',
      body: `• Le groupe est attribué par la première bille empochée légalement.
• Tant que tu empoches une bille de ton groupe, tu rejoues.
• Il faut toujours toucher d'abord une bille de son groupe, sauf pendant un coup libre.
• Empocher une bille adverse hors coup libre est une faute.`,
    },
    {
      title: 'Fautes et pénalité',
      body: `**Pénalité : l'adversaire gagne un coup libre ET une visite.**
• Pendant le coup libre, il peut toucher n'importe quelle bille en premier et empocher n'importe quelle bille sans faute.
• Il joue la blanche là où elle est. Si elle est tombée en poche ou sortie de la table, il la place dans le baulk.
• Les visites ne s'accumulent pas : une nouvelle faute ne donne pas plus de deux visites.

**Fautes courantes**
• Blanche en poche ou hors de la table.
• Ne pas toucher d'abord une bille de son groupe (hors coup libre).
• Empocher une bille adverse (hors coup libre).
• Ne toucher aucune bille, ou ne réussir ni empochage ni contact avec une bande.
• Coup poussé, double touche, saut par-dessus une bille.
• Jouer avant l'arrêt des billes, jouer sans un pied au sol.
• Toucher une bille avec le corps, les vêtements ou la queue.`,
    },
    {
      title: 'Perdre la manche',
      body: `• Empocher la noire alors qu'il reste des billes de son groupe.
• Commettre une faute sur le coup où la noire est empochée.
• Empocher la noire sur un coup libre alors qu'on n'était pas sur la noire.
• Comportement antisportif.`,
    },
    {
      title: 'Différences avec l’Ultimate Pool',
      body: `• Faute : au blackball, coup libre + visite supplémentaire ; en Ultimate Pool, une seule visite mais la blanche en main n'importe où sur la table.
• Casse légale : au blackball, une bille empochée ou deux billes passées au-delà des poches du milieu ; en Ultimate Pool, 3 points minimum.
• Noire à la casse : au blackball, on remet le triangle ; en Ultimate Pool, la noire est replacée et la partie continue.
• Bille adverse empochée : faute au blackball ; simple perte de tour en Ultimate Pool.`,
    },
  ],
};

export const RULESETS: RuleSet[] = [ULTIMATE, BLACKBALL];
