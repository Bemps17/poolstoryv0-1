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
