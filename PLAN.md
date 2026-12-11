# PoolStory — Plan

**Objectif :** un APK Android pour montrer des positions de billard, débriefer un match et créer des exercices.

Légende : `[ ]` à faire · `[~]` en cours · `[x]` fait. Entre parenthèses, l'agent recommandé (voir `CLAUDE.md`).
Chaque jalon se termine par : lint et build verts, APK compilé par la CI, test sur téléphone.

---

## J0 — Socle Android

- [x] Capacitor + projet `android/` (`com.poolstory.app`)
- [x] Workflow GitHub Actions qui produit l'APK de debug
- [x] Lint à 0 erreur
- [x] README et CLAUDE.md
- [x] Premier APK compilé et installé sur téléphone : l'app démarre, la table s'affiche, on place des billes
- [ ] Icône et écran de démarrage PoolStory à la place de ceux de Capacitor, avec `@capacitor/assets` depuis `public/icon.svg` (developpeur)
- [x] Supprimer le code mort : anciennes sidebars, `Toolbar`, `BallSelector`, `AdvancedTraining`, dossier `mobile/`
- [x] Bouton retour Android : ferme la feuille ou la modale ouverte avant de quitter l'app (`@capacitor/app`) (developpeur)
- [ ] Charger la vue 3D à la demande (`React.lazy`) pour alléger le démarrage (developpeur)
- [x] Installer Vitest, avec un premier test sur `useBallsStore` (undo/redo) et sur les conversions de coordonnées (developpeur)

## R — Refonte graphique

Maquettes : https://claude.ai/artifact/WuA4VSj9NLakAsuGSnyxxB

- [x] Tokens de design (couleurs, polices embarquées) dans `src/index.css`
- [x] Écran Table : table sur toute la hauteur en portrait, colonne d'outils en paysage, bac de billes avec compteurs
- [x] Bug : table invisible en paysage (la barre d'outils prenait toute la ligne)
- [x] Bug : aucun padding Tailwind ne s'appliquait (`* { padding: 0 }` hors layer)
- [x] Bibliothèque en écran d'accueil, à la place du menu latéral (avec J1)
- [~] Mode Dessin (fait avec J1), écran Débrief (avec J2), écran Exercice (avec J3), chacun d'après sa maquette
- [ ] Relecture visuelle sur téléphone (testeur-mobile)

## J1 — Positions et annotations

But : enregistrer une position de jeu et l'annoter comme on le ferait au tableau.

- [x] Concevoir le modèle de données : `Position`, `Annotation`, store `usePositionsStore` versionné (architecte)
- [x] Bibliothèque de positions : enregistrer la table courante sous un nom, la recharger, la renommer, la dupliquer, la supprimer (developpeur)
- [x] Calque d'annotations au-dessus de la table : flèche (trajectoire de la blanche ou de la bille jouée), ligne, cercle (zone de placement), bille fantôme, texte court. Coordonnées normalisées, annuler/refaire (developpeur)
- [x] Mode « dessin » ou « billes » clairement séparé sur mobile, pour qu'un geste ne déplace pas une bille par erreur (developpeur)
- [x] Note de texte libre attachée à la position (developpeur)
- [~] Relecture du jalon (relecteur), parcours mobile (testeur-mobile) : parcours Playwright fait, relecture sur téléphone à faire

Fait quand : je recrée une position vue en match en moins d'une minute, je l'annote et je la retrouve après avoir relancé l'app.

## J2 — Débrief de match

But : raconter un match comme une suite de positions.

- [ ] Modèle `Debrief` : titre, date, adversaire, résultat, liste ordonnée de positions avec une note chacune (architecte)
- [ ] Créer un débrief, y ajouter la position courante, réordonner, retirer (developpeur)
- [ ] Mode lecture plein écran : balayer d'une position à l'autre, note affichée en bas (developpeur)
- [ ] Export image d'une position (PNG avec annotations) et partage natif (`@capacitor/share`) vers WhatsApp, la galerie, etc. (developpeur)
- [ ] Export et import d'un débrief complet en fichier `.poolstory.json`, partageable entre deux téléphones qui ont l'app (developpeur)
- [ ] Relecture (relecteur), parcours mobile (testeur-mobile)

Fait quand : après un match, je saisis 5 à 10 positions clés et j'envoie le débrief à un partenaire, qui l'ouvre dans son app.

## J3 — Création d'exercices

But : transformer une position en exercice réutilisable.

- [ ] Modèle `Exercise` : titre, objectif, consignes, critère de réussite, difficulté (1 à 5), tags, position de départ et annotations. Il doit fusionner avec les exercices intégrés de `src/data/` (architecte)
- [ ] « Créer un exercice » depuis une position ou depuis un débrief (developpeur)
- [ ] Bibliothèque : exercices intégrés et exercices personnels, filtres par tag et difficulté, favoris existants réutilisés (developpeur)
- [ ] Mode exercice : la table est posée, la consigne est affichée, on note réussi ou raté. Les statistiques simples s'appuient sur le type `TrainingStats` existant (developpeur)
- [ ] Partage d'exercices, au même format `.poolstory.json` que les débriefs (developpeur)
- [ ] Relecture (relecteur), parcours mobile (testeur-mobile)

Fait quand : je crée un exercice à partir d'une position de débrief, je le retrouve dans la bibliothèque et je le partage.

## J4 — Finition

- [ ] Ouvrir un `.poolstory.json` reçu directement dans l'app (intent Android)
- [ ] Sauvegarde et restauration de toutes les données (un fichier)
- [ ] Revue d'accessibilité : contraste, tailles tactiles (relecteur)
- [~] APK de release signé, pour mettre à jour sans désinstaller. La clé est stockée en secret GitHub, jamais dans le dépôt (CI et app prêts, secrets à ajouter)
- [x] Mise à jour depuis l'app (Releases GitHub), écran Nouveautés (`CHANGELOG.md`), journal d'erreurs

---

## M — Moteur physique et tutoriels animés

But : voir le coup se jouer, en 2D ou en 3D, au ralenti ou en vitesse réelle : comment la blanche prend son effet, comment la bille part, comment chacune revient de la bande. Ensuite, jouer soi-même une « blanche virtuelle » (force, point de frappe, élévation).

### Choix techniques

- **Moteur maison en TypeScript, sans dépendance** (`src/physics/`, sans React). Les moteurs génériques (Rapier, cannon-es, Ammo) ne savent pas faire ce qui compte au billard : glisser puis rouler, effets, effet transmis, rejet, rebond sur une bande à hauteur de bille. Ils sont lourds (WASM) et difficiles à régler.
- **Modèles publiés**, ceux de pooltool (Python, licence MIT) et de Dr Dave Alciatore :
  - bille sur le tapis : glissement (μ ≈ 0,2), roulement (μ ≈ 0,01), rotation sur place, vitesse angulaire en 3D (la courbe vient d'elle-même quand la queue est levée) ;
  - frappe de queue : vitesse et effet selon le point de frappe, rejet selon la masse du bout de flèche, élévation ;
  - choc entre billes avec frottement (bille lancée, effet transmis), restitution ≈ 0,95 ;
  - bande : modèle de Han (2005), contact à hauteur de bille, restitution ≈ 0,85 ;
  - poches et mâchoires d'après `DISCIPLINES` (coin 86 mm, milieu 102 mm) ; blanche de 47,6 mm et billes de 50,8 mm.
- **Calcul d'abord, affichage ensuite** : le moteur calcule tout le coup (pas fixe de 0,5 ms, détection continue des contacts) et rend un enregistrement : positions et rotations à 120 images/s, et la liste des événements (contact, bande, poche, passage au roulement). Le lecteur rejoue cet enregistrement à n'importe quelle vitesse et peut revenir en arrière. Même coup = même résultat (déterministe, testable).
- **Validation** : tests de lois physiques (vitesse de roulement = 5/7 de la vitesse de départ pour une frappe au centre, stop à 90°, règle des 30°, rebond symétrique sans effet, énergie qui ne fait que baisser). En option, comparaison avec pooltool sur des coups de référence générés hors de l'app.
- Calcul dans un Web Worker seulement si un coup dépasse 50 ms sur téléphone.

### Étapes

- [x] M1 Noyau : une bille seule. Frappe de queue (force, point de frappe, élévation, rejet), glissement puis roulement, rétro qui s'use, effet latéral, arrêt. Tests (architecte puis developpeur)
- [x] M2 Contacts : billes entre elles (avec bille lancée), bandes (Han), poches. Tests 90°, 30°, reflet, doublé
- [x] M3 Lecteur : enregistrement, play / pause, vitesses ×0,25, ×0,5, ×1, rejouer, curseur de temps, traces des trajectoires. Rendu sur la table 2D
- [x] M4 Rendu 3D : billes qui roulent et tournent visiblement (rotation exportée par le moteur), caméra qui suit en option
- [x] M5 Tutoriels animés : chaque schéma reçoit son coup ; « Voir sur la table » ouvre la table avec le bouton lecture. Les tests vérifient que l'animation correspond au texte (stop à 90°, coulé à 30°, rebond plus long avec l'effet qui accompagne…)
- [x] M6 Blanche virtuelle : viser au doigt, curseur de force, point de frappe sur la blanche vue de face, élévation, trajectoire prévue en pointillés, puis lecture
- [ ] Relecture (relecteur), parcours mobile (testeur-mobile), réglage des coefficients sur table réelle avec l'utilisateur

Fait quand : dans le tutoriel des effets, je lance le coulé, le stop et le rétro au ralenti en 2D puis en 3D, et la blanche fait ce que dit le texte ; puis je joue moi-même un coup avec effet en haut à gauche et je vois la blanche et la bille revenir des bandes.

## N — Tab bar, simulateur de partie et réglages du moteur

Demande : « 3 onglets, exercices et tutos, table libre, simulateur, le tout dans une tab bar », et pouvoir modifier les coefficients du moteur.
Choix de l'utilisateur : tab bar pour toute l'app ; le simulateur enchaîne les coups ; réglages simples + experts.

- [x] N1 Réglages du moteur : `usePhysicsStore` (persisté `poolstory-physics`, valeurs modifiées seulement), `currentParams()` utilisé par `tableShot`. Curseurs simples (vitesse du tapis, rebond et adhérence des bandes, effet de jet, rejet de la queue), section Experts (toutes les valeurs, avec unité), « Valeurs par défaut »
- [x] N2 Tab bar : Exercices & tutos | Table libre | Simulateur, en bas en portrait, colonne à gauche en paysage, zones sûres. Écran Exercices & tutos = sélecteur Tutoriels / Exercices. Bouton retour : onglet ≠ table libre → table libre. Les écrans secondaires (éditeur, positions, réglages) restent sans tab bar
- [x] N3 Une table par onglet : `createBallsStore(name)` ; la table libre garde `poolstory-balls`, le simulateur a son plateau (`poolstory-sim-board`). Canvas, Scene3D, lecteur et blanche virtuelle lisent le plateau via un contexte
- [x] N4 Simulateur : nouvelle partie (casse officielle, ou copie de la table libre), viser / jouer avec la blanche virtuelle ; à la fin du coup, les billes restent où elles se sont arrêtées, les billes empochées sortent ; blanche empochée → replacée dans la zone D, à déplacer. « Annuler le coup », compte des billes restantes, accès aux réglages du moteur
- [x] Tests (réglages, application d'un coup), parcours mobile, changelog

Fait quand : depuis l'onglet Simulateur je casse, j'enchaîne trois coups, j'annule le dernier, je change le rebond des bandes et je vois la trajectoire prévue changer.

## Hors périmètre

Firebase, comptes, multijoueur, classements, Play Store. À rediscuter seulement si un besoin réel apparaît, par exemple synchroniser plusieurs appareils.

## Décisions

| Date | Décision |
|---|---|
| 2026-12-10 | Base : poolstoryv0-1. PoolStory et Poolposv1 deviennent des références. Les outils de dessin de Poolposv1 sont à porter en J1 |
| 2026-12-11 | Recentrage demandé par l'utilisateur : l'accueil est la table en plein écran avec 4 billes (blanche, rouge, jaune, noire) et la vue 3D. Débriefs et exercices restent secondaires, accessibles par le menu |
| 2026-12-11 | Refonte réglages et exercices : palette salle de billard (ivoire, tapis, laiton), 3 tapis au choix, l'ancien menu latéral et les anciens exercices sont supprimés, 13 exercices de billard anglais avec compteur réussi / raté |
| 2026-12-10 | Android via Capacitor, APK de debug compilé par GitHub Actions, pas de Play Store |
| 2026-12-10 | Dépôt public : aucun secret dans le code ni dans la CI |
| 2026-12-10 | Données 100 % locales (Zustand persisté), partage par fichier |
| 2026-12-10 | Refonte : fond bleu-nuit, tapis teal Rasson, accent bleu craie, Space Grotesk + Inter. La bibliothèque devient l'accueil |
