# PoolStory

Application mobile (PWA + Android) pour reconstruire des positions de billard, débriefer un match et créer des exercices.

Stack : React 19, TypeScript, Vite, Tailwind 4, Zustand, Three.js, Capacitor.

## Développement

```bash
npm ci
npm run dev        # serveur local
npm run build      # build de production dans dist/
npm run lint
```

## APK Android

L'APK de debug est compilé par GitHub Actions (`.github/workflows/android-apk.yml`) :
onglet **Actions** du dépôt, dernier run, artefact `poolstory-debug-apk`.

En local (SDK Android + JDK 21 requis) :

```bash
npm run android:sync
cd android && ./gradlew assembleDebug
# APK : android/app/build/outputs/apk/debug/app-debug.apk
```

Sur le téléphone, autoriser l'installation d'applications de sources inconnues, puis ouvrir le fichier `.apk`.

## Documentation

`ROADMAP.md`, `RULES.md`, `docs/` (règles de l'Ultimate Pool, spécifications des disciplines).
