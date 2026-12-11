/**
 * Rules of English eight-ball, in French, as shown in Réglages › Jeu.
 * Body format: blank lines separate paragraphs, lines starting with • are list items, **x** is a small heading.
 *
 * - Ultimate Pool: translated from the official "International Eightball Rules" endorsed by Ultimate Pool
 *   (version 2d, December 2025, © Lee Kendall), the PDF at the root of the repository (UtimateRules.pdf).
 * - Blackball: the WPA Blackball rules as translated by AFEBAS (Guide sportif, version 15, August 2026), supplied by the user.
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
  subtitle: 'Règle WPA : tir libre et une visite après une faute',
  source: 'Règlement WPA Blackball, traduction de l’AFEBAS (Guide sportif, version 15, août 2026).',
  sections: [
    {
      title: 'Le jeu (art. 1 et 3)',
      body: `Le jeu s'appelle « Blackball » et se joue dans un esprit sportif. L'arbitre est seul juge de ce qui est régulier ou non.

Chaque joueur (ou équipe) empoche d'abord tout son groupe, dans n'importe quel ordre, puis empoche légalement la noire pour gagner la partie.`,
    },
    {
      title: 'Table et matériel (art. 2)',
      body: `• Table rectangulaire à six poches et six bandes.
• Spot noir : à l'intersection des diagonales qui joignent les poches du milieu aux poches de coin.
• Ligne de zone : à 1/5 de la longueur de la table, côté bande du bas. La zone est le rectangle entre cette ligne et les trois bandes.
• Une blanche, sept rouges (ou bleues), sept jaunes et la noire. Ou billes numérotées 1 à 7 et 9 à 15, plus la 8.
• Rallonge, araignée (3 positions ou croix) et queues autorisées. Tout autre équipement doit être ratifié par la WPA.`,
    },
    {
      title: 'Tirage et casse (art. 4)',
      body: `**Tirage à la bande**
Chaque joueur, bille en main derrière la ligne de zone, frappe en même temps vers la bande du haut. La bille qui revient le plus près de la bande de zone gagne, et son joueur choisit qui casse. Ensuite, la casse alterne.

Le tirage est perdu si la bille passe dans la moitié adverse, ne touche pas la bande du haut, tombe en poche, sort de la table, touche une bande latérale, ou s'arrête devant une poche au-delà du bord de la bande de zone.

**Le triangle (4a)**
• La noire sur son spot.
• La pointe vers la blanche (vers la zone), la base vers la bande du haut.
• La bille de pointe peut être rouge ou jaune.

**La casse (4b)**
• La blanche est jouée depuis la zone vers le triangle.
• Casse valable : une bille empochée, OU au moins deux billes de couleur qui franchissent complètement la ligne entre les poches du milieu.
• Casse non valable : l'adversaire a un tir libre suivi d'une visite. Il peut aussi refaire le triangle et casser lui-même.
• Noire empochée à la casse (4d) : on refait le triangle et le même joueur recasse, sans pénalité.`,
    },
    {
      title: 'Coup légal et zone (4c, 4h)',
      body: `**Coup légal**
Toucher une bille « on », PUIS empocher une ou plusieurs billes « on », OU faire toucher une bande à la blanche ou à n'importe quelle bille (sauf sortie de snook, voir 5g).

**Jouer depuis la zone**
La blanche doit être dans la zone (si son centre est sur la ligne, elle y est). Elle se déplace uniquement à la main.

**Bille en main**
On joue de n'importe où dans la zone, dans n'importe quelle direction. La blanche ne doit toucher aucune bille.`,
    },
    {
      title: 'Table libre et groupes (4e, 4f, 4g)',
      body: `• La table reste libre à la casse, après une faute, sur un tir libre, et sur une combinaison qui empoche une bille de chaque groupe.
• La noire ne peut pas servir de bille « on » pour empocher une couleur, sauf sur un tir libre.
• Le joueur qui empoche une ou plusieurs billes d'un même groupe se voit attribuer ce groupe.
• Billes empochées sur une faute en table libre : elles ne décident pas des groupes. Le joueur suivant joue table libre, avec tir libre.
• Tant que tu empoches des billes de ton groupe légalement, tu rejoues.`,
    },
    {
      title: 'Situations de jeu (4i à 4p)',
      body: `**Billes touchantes (4i)**
Une bille collée à la blanche ne doit pas bouger au départ du coup, sinon c'est une faute. Si un coup légal est impossible, la partie est nulle (pat).

**Combinaisons (4j)**
• Toucher d'abord une bille de son groupe et empocher des billes des deux groupes.
• Empocher sa dernière bille et la noire sur le même coup pour gagner.
• Jouer la noire sur une bille adverse et empocher les deux pour gagner.

**Billes sorties de la table (4k, 4l)**
• Pas de faute si la bille retombe sur la table ou en poche, et que le coup est légal.
• Faute si elle touche une personne ou un objet avant de retomber. La blanche se rejoue depuis la zone. Les autres billes vont sur le spot noir ou au plus près : la noire d'abord, puis les rouges, puis les jaunes.

**Interférences (4m)**
Pas de faute si une tierce personne ou un événement extérieur bouge les billes : l'arbitre les replace. Marquer la table pour viser est une faute.

**Bille qui tombe seule (4n)**
• Immobile depuis 5 secondes ou plus : replacée, le jeu continue.
• Tombée pendant un coup alors qu'une bille en mouvement l'aurait touchée : replacée, le joueur peut rejouer.
• Replacement impossible : on refait le triangle sans pénalité.
• Si elle oscille avant de tomber, elle compte comme empochée.

**Bille collée à une bande (4o)**
Pas de faute si une bille est empochée, si la blanche touche une bande, si la bille collée touche une autre bande, ou si une autre bille touche une bande. Sinon, faute.

**Pat (4p)**
Les billes restantes ne sont plus jouables : la partie se rejoue sans pénalité. Pat accidentel : le même joueur casse. Pat volontaire : nouveau tirage à la bande.`,
    },
    {
      title: 'Fautes (art. 5)',
      body: `• Empocher la blanche, même à la casse.
• Jouer hors de la zone quand on doit jouer dedans.
• Empocher une bille adverse sans empocher une bille de son groupe (ou la noire si elle est « on »), sauf en table libre.
• Ne pas réussir un coup légal.
• Sauter par-dessus une bille, même en partie, sans l'avoir touchée avant.
• Poussette : le procédé reste au contact de la blanche une fois qu'elle avance.
• Snook (5g) : ne pas toucher une bille « on » en sortie de snook. Le joueur snooké doit seulement toucher une bille « on », sans obligation d'empocher ni de toucher une bande. Il doit annoncer le snook avant de jouer.
• Frapper la blanche avec autre chose que le procédé.
• Jouer avant l'arrêt de toutes les billes, ou avant qu'elles soient replacées après une faute.
• Jouer quand ce n'est pas son tour.
• Double contact sur la blanche.
• Jouer sans un pied au sol (sauf handicap reconnu).
• Toucher une bille avec le corps, un vêtement, un bijou ou la queue (hors procédé sur un tir légal).
• Faire sortir une bille de la table.
• Faire bouger une bille collée à la blanche.
• Faute à la casse.`,
    },
    {
      title: 'Pénalité après une faute (art. 6)',
      body: `**Le fautif perd sa prochaine visite. L'adversaire a un tir libre suivi d'une visite.**

**Sur le tir libre (premier coup seulement)**
La table est libre et le joueur peut toucher n'importe quelle bille sans pénalité :
• toucher ou empocher une bille adverse ;
• jouer une bille adverse pour empocher les siennes, ou l'inverse ;
• jouer la noire pour empocher une bille adverse ou une des siennes ;
• jouer la noire sans l'empocher, tant qu'elle n'est pas « on ».

**Position de la blanche**
Après une faute, la blanche peut être replacée dans la zone, ou jouée là où elle s'est arrêtée.`,
    },
    {
      title: 'Perte de la partie (art. 7)',
      body: `• Commettre une faute sur le coup où la noire est empochée.
• Empocher la noire alors qu'il reste des billes de son groupe sur la table.
• Jouer volontairement une bille qui n'est pas « on ». Ne pas tenter de bonne foi un coup légal compte comme faute volontaire.
• Toucher ou prendre volontairement une bille sur la table.
• Attraper une bille ou l'empêcher de tomber en poche.
• Gêner volontairement l'adversaire par des paroles ou des gestes.
• Jouer un autre coup alors que des billes roulent encore.

La partie se termine quand la noire est empochée légalement et que toutes les billes sont arrêtées, ou sur une perte de partie.`,
    },
    {
      title: 'Tournois (art. 8)',
      body: `• Temps de jeu : 60 secondes par coup, casse et bille en main comprises, à partir de l'arrêt des billes. L'arbitre annonce « 30 secondes ». Dépassement : faute. Le temps est suspendu pour une demande de râteau, une gêne extérieure ou une décision sur des billes touchantes.
• Conduite antisportive : grossièretés, queue jetée ou dévissée comme pour abandonner, disputes, désaccord constant avec l'arbitre, gêne pendant le coup adverse, rester dans la ligne de visée. Sanction possible : la partie ou le match.
• Pas de coaching : si le résultat a été faussé, l'arbitre peut donner la partie à l'adversaire.
• Quitter l'aire de jeu : seulement avec l'accord de l'arbitre, et dans des circonstances exceptionnelles.
• L'arbitre peut expliquer les règles mais ne donne aucun avis sur le jeu. Chaque joueur doit connaître les règles.
• Jeu lent : partie à neuf billes. On forme le triangle de 15, on retire la bille de tête et les cinq du fond, puis nouveau tirage à la bande (sauf pat accidentel).
• En double : discuter avec son partenaire quand on s'approche de la table est antisportif.
• Sans arbitre : tout désaccord se signale avant que le coup soit joué. Refuser une demande de suspension fait perdre la partie ou le match.`,
    },
    {
      title: 'Différences avec l’Ultimate Pool',
      body: `• Après une faute : au blackball, tir libre + une visite, blanche dans la zone ou là où elle est ; en Ultimate Pool, une seule visite mais la blanche en main n'importe où sur la table.
• Casse valable : au blackball, une bille empochée ou deux billes passées au-delà des poches du milieu ; en Ultimate Pool, 3 points minimum.
• Noire à la casse : au blackball, on refait le triangle ; en Ultimate Pool, la noire est replacée et la partie continue.
• Bille adverse empochée seule : faute au blackball ; simple perte de tour en Ultimate Pool.
• Blanche en poche à la casse : faute au blackball ; en Ultimate Pool, perte de tour avec la blanche en main dans le baulk.
• Snook : au blackball, il suffit de toucher une bille « on » en sortie de snook ; l'Ultimate Pool n'a pas cette exception.
• Temps de jeu : 60 secondes au blackball, 45 secondes (+15 une fois par manche) en Ultimate Pool.`,
    },
  ],
};

export const RULESETS: RuleSet[] = [ULTIMATE, BLACKBALL];
