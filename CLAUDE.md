# PoolStory — instructions pour Claude

## Le produit

Application Android (APK) pour **montrer des positions de billard afin de débriefer un match**, et **créer des exercices** à partir de ces positions.

- Utilisateur : un joueur (et ses proches) qui installe l'APK à la main. Pas de Play Store.
- Discipline principale : **Ultimate Pool** (8-ball anglais, table Rasson Apollo). `App.tsx` force cette discipline au démarrage.
- Tout fonctionne **hors ligne, en local**. Pas de compte, pas de serveur.

**Priorité absolue : placer des billes vite, table en plein écran** (blanche, rouge, jaune, noire), en 2D ou en 3D. L'écran d'accueil `QuickScreen` ne doit pas s'alourdir : le reste (positions, dessin, débriefs, exercices) passe par son menu.

Le plan de travail est dans **`PLAN.md`**. C'est la source de vérité pour savoir quoi faire ensuite.

### Hors périmètre (ne pas développer sans demande explicite)

Firebase (auth, Firestore, Storage), multijoueur, leaderboards, Play Store, réécriture native.
`ROADMAP.md`, `RULES.md`, `WORKFLOWS.md` et `.windsurf/` décrivent l'ancienne vision centrée sur Firebase : ce sont des archives, pas des consignes. En cas de conflit, ce fichier et `PLAN.md` l'emportent.

## Stack

React 19, TypeScript strict, Vite (rolldown-vite), Tailwind 4, Zustand 5 (persisté en localStorage), Three.js (`@react-three/fiber`) pour la vue 3D, Framer Motion, Lucide.
Android : **Capacitor** (`capacitor.config.ts`, dossier `android/`, appId `com.poolstory.app`). Plugins : `@capacitor/app`, `@capacitor/share`, `@capacitor/filesystem`, et le plugin local `ApkInstaller` (`android/app/src/main/java/com/poolstory/app/`). Pas de service worker dans l'app Android (seulement dans le navigateur).

## Commandes

**Node 24 obligatoire** (exigé par le CLI Capacitor 9). Dans les sessions cloud : `export PATH=/opt/node24/bin:$PATH`.

```bash
npm ci
npm run dev            # serveur de dev
npm run lint           # doit finir à 0 erreur (des warnings existent)
npx tsc -b             # typage
npm test               # Vitest (src/__tests__)
npm run build          # tsc + vite build -> dist/
npm run android:sync   # build + copie dans android/
```

Avant tout commit : `npm run lint && npm test && npm run build` doivent passer.

### APK, versions et mises à jour

Le SDK Android **n'est pas disponible** dans les sessions cloud (`dl.google.com` bloqué). Ne pas essayer de lancer `gradlew` ici.
L'APK est compilé par GitHub Actions (`.github/workflows/android-apk.yml`) à chaque push sur `master` ou `claude/**`. Artefact : `poolstory-apk`.
Suivre un run : `gh api repos/Bemps17/poolstoryv0-1/actions/workflows/android-apk.yml/runs?per_page=1`.

- **Signature** : la clé de release est dans les secrets GitHub (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`), jamais dans le dépôt. Avec la clé, le CI produit un APK signé et publie une **Release** `build-<n>` ; sans clé, un APK debug et pas de Release.
- **Versions** : `versionCode` = numéro du run GitHub (toujours croissant), `versionName` = `version` de `package.json`.
- **Mise à jour dans l'app** : `src/services/updater.ts` lit la dernière Release, télécharge l'APK et l'ouvre avec le plugin natif `ApkInstallerPlugin.java`.
- **Changelog** : toute modification visible par le joueur ajoute une puce en français dans `CHANGELOG.md` (section la plus haute). Nouvelle version : nouvelle section `## x.y.z — date` **et** même numéro dans `package.json` (un test le vérifie). Cette section devient les notes de la Release et l'écran « Nouveautés ».
- **Page de téléchargement** : `site/` (HTML statique, sans build) publiée sur Vercel, projet `poolstory-android` → https://poolstory-android.vercel.app. Le bouton pointe vers l'APK de la dernière Release GitHub ; tant qu'aucune Release n'existe, il affiche « Bientôt disponible ». Le projet Vercel est relié au dépôt : un push sur `master` redéploie la page. Une section renvoie vers Pool AppLab.
- **Pool AppLab** : vitrine de toutes les applis de billard de l'utilisateur (PoolStory, Pool Master One, H8timer), dans un dépôt à part, `Bemps17/scoreur` (page statique, sans build). Projet Vercel `pool-applab` → https://pool-applab.vercel.app.
- **Logo** : sources dans `public/icon.svg` (aussi `site/assets/icon.svg`). Icônes Android (`mipmap-*`, icône adaptative avec fond `ic_launcher_background` et premier plan), `splash_icon` (Android 12+) et `splash.png` sont générés à partir de ce dessin.
- **Journal d'erreurs** : `src/services/errorReporting.ts` enregistre erreurs, promesses rejetées, `console.error` et plantages React (`ErrorBoundary`) dans `useErrorLogStore`. Pour diagnostiquer un bug signalé, demander à l'utilisateur de partager le journal (Réglages › Journal d'erreurs).

## Architecture

```
src/
  App.tsx              # choisit l'écran (useNavStore : onglets train, quick, sim avec la TabBar ; écrans secondaires table, library, settings), bouton retour Android
  components/table/    # QuickScreen = écran d'accueil (table plein écran, 4 billes, 3D) ; TableScreen = éditeur complet (dessin)
  components/library/  # « Mes positions » : LibraryScreen, MiniTable, feuilles de position
  components/exercises/ # écran Exercices et fiche d'exercice (réussi / raté)
  components/learn/    # onglet Tutos & exos (TrainScreen), écran Tutoriels (physique, effets, rejet, bandes), schéma du point de frappe
  components/sim/      # onglet Simulateur (partie coup après coup) et réglages du moteur
  components/nav/      # TabBar
  components/settings/ # écran Réglages (tapis, 3D, règles, données)
  components/ui/       # Sheet (feuille du bas, Échap et bouton retour), ScreenHeader
  components/          # Canvas.tsx = table 2D, Scene3D/ = table 3D
  config/constants.ts  # DISCIPLINES (dimensions réelles en mm), THEMES (tapis : Apollo, Bleu tournoi, Vert club)
  data/                # exercises.ts (exercices de billard anglais, testés), tutorials.ts (tutoriels, schémas testés), rules.ts (règles en français)
  hooks/               # useCanvas, useDragBall, useAnnotationInput, useBackHandler…
  physics/             # moteur physique (frappe, tapis, chocs, bandes, poches), testé ; tableShot = coup dans le repère de la table
  rules/               # règles et rack de l'Ultimate Pool
  stores/              # Zustand : useBallsStore (billes + annotations, undo/redo), usePositionsStore (bibliothèque),
                       #   useNavStore (écran courant), useEditorStore (mode Billes/Dessin, outil), useSettingsStore,
                       #   usePracticeStore (exercice en cours, réussites), useSimBallsStore (plateau du simulateur),
                       #   useAimStore (blanche virtuelle), useReplayStore (lecture d'un coup), usePhysicsStore (coefficients modifiés)
                       #   tableContext : quel plateau les composants de table affichent
  services/            # appInfo (version), updater (mises à jour), changelog, errorReporting
  types/index.ts       # types partagés (Ball, SavedTable…)
  utils/               # canvas.ts (dessin), physics.ts, helpers.ts
```

### Invariants

- **Repère de la table** (`src/utils/coords.ts`) : toute position stockée (billes, annotations) est en coordonnées de table normalisées 0–1, **x le long de la table** (0 = côté baulk), y dans la largeur, indépendamment de l'écran. En portrait, la table est dessinée tournée de 90°. Toujours passer par `tableToCanvas` / `canvasToTable`, jamais `x * fieldW` à la main. Une position doit s'afficher pareil en portrait, en paysage et sur un autre téléphone.
- Les dimensions physiques viennent de `DISCIPLINES` dans `config/constants.ts` : ne pas les dupliquer.
- Tout état durable passe par un store Zustand avec `persist`, avec un `name` unique préfixé `poolstory-`. Si un format persisté change, ajouter `version` + `migrate` : les données des utilisateurs ne doivent jamais être perdues.
- Mobile d'abord : cibles tactiles ≥ 44px, `100dvh`, zones sûres (`env(safe-area-inset-*)`), pas de hover obligatoire.
- Le contexte canvas est mutable par nature : la règle `react-hooks/immutability` est désactivée ligne par ligne dans `TrainingGuides.tsx`, avec justification. Ne pas généraliser la désactivation.
- Pas de secrets dans le dépôt : **le dépôt est public**.

### Design

Maquettes de référence : https://claude.ai/artifact/WuA4VSj9NLakAsuGSnyxxB (6 écrans : table billes, table dessin, bibliothèque, débrief, exercice, paysage).

- Couleurs et polices : tokens Tailwind dans `src/index.css` (`@theme`), palette « salle de billard » : fond presque noir, texte ivoire (`ink`), accent couleur tapis (`accent`), laiton (`brass`) pour les détails, `danger` pour les suppressions. Utiliser `bg-ground`, `bg-surface`, `border-line`, `text-ink`, `text-muted`, `bg-accent`/`text-accent-ink`, `font-display`… Pas de couleur `slate-*` en dur.
- Polices embarquées via `@fontsource-variable` (l'app doit marcher hors ligne) : pas de Google Fonts.
- Portrait et paysage avec les variantes Tailwind `portrait:` / `landscape:`, pas avec les breakpoints `sm:` (un téléphone en paysage dépasse 640 px).
- Ne jamais redéclarer `* { margin: 0; padding: 0 }` hors d'un `@layer` : la règle écrase toutes les classes `p-*` de Tailwind 4.
- Un exercice ajouté dans `data/exercises.ts` est vérifié par `src/__tests__/exercises.test.ts` (billes sur le tapis, pas de chevauchement). Positions décrites avec les repères de la table (poches, ligne de départ x = 0,2, point de la noire x = 0,75).
- Bouton retour Android : tout ce qui s'ouvre (feuille, menu, écran) s'enregistre avec `useBackHandler` ; `App.tsx` relie le bouton natif à `handleBack()`.

## Conventions

- Textes de l'interface en **français** ; code, noms de variables et commits en anglais.
- Commits : Conventional Commits avec portée (`feat(debrief): …`, `fix(canvas): …`, `chore(android): …`).
- Branche de travail : `claude/charming-maxwell-asw39x` (ou celle indiquée par la session). Pas de push sur `master` sans accord.
- Un jalon = une suite de petits commits qui compilent chacun.

## Organisation des modèles et des agents

La session principale **orchestre** : elle lit `PLAN.md`, découpe, délègue, intègre et parle à l'utilisateur. Les agents sont dans `.claude/agents/`.

| Agent | Modèle | Rôle | Quand l'appeler |
|---|---|---|---|
| `architecte` | opus | Conçoit un jalon : modèle de données, fichiers touchés, découpage en tâches. Lecture seule. | Au début de chaque jalon, ou avant une décision structurante. |
| `developpeur` | sonnet | Implémente **une** tâche bien définie, lint et build compris. | Pour chaque tâche du plan. Plusieurs en parallèle si les fichiers ne se chevauchent pas. |
| `verificateur` | haiku | Lance lint, typage, build, `cap sync`, et résume les erreurs. Ne corrige rien. | Après chaque implémentation, et avant chaque commit. |
| `relecteur` | opus | Relit le diff : bugs, coordonnées, persistance, régressions mobiles. Lecture seule. | Avant de clore une tâche non triviale ou un jalon. |
| `testeur-mobile` | sonnet | Lance l'app dans Playwright en viewport téléphone, exécute les parcours, capture des écrans. | À la fin d'un jalon qui touche l'interface. |

Principes :
- **Opus pour décider et relire, Sonnet pour produire, Haiku pour exécuter et résumer.** On ne paie pas Opus pour lancer `npm run build`.
- Chaque délégation précise : la tâche du plan, les fichiers concernés, le critère de fin. Un agent ne reçoit jamais « continue le plan ».
- Les agents ne committent pas, ne poussent pas : c'est la session principale qui intègre.
- Ne lancer des agents que si la tâche le justifie ; une modification de quelques lignes se fait directement.
