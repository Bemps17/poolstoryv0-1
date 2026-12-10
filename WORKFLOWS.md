> **Archive** : ce document décrit l'ancienne vision (Firebase, multijoueur). Le plan actuel est dans `PLAN.md`, les consignes dans `CLAUDE.md`.

# PoolStory – Workflows (Windsurf + Firebase CLI + MCP)

## 1) Setup & Tooling

- Node 18+ / npm  
- Firebase CLI (`npm install -g firebase-tools`)  
- Vite + React 18 + TypeScript + Tailwind (à installer après init)  
- MCP à utiliser en priorité pour introspection/validation Firebase  

## 2) Bootstrap projet

```bash
# Création Vite (React TS) — à lancer dans le répertoire racine
npm create vite@latest . -- --template react-ts
npm install
```

## 3) Firebase CLI (depuis terminal Windsurf)

```bash
firebase login
firebase projects:list
firebase use <PROJECT_ID>          # poolstory-app

# Init des services (FireStore, Hosting, Storage, Functions optionnel, Emulators)
firebase init
```

## 4) Déploiement ciblé

```bash
# Valider les règles
firebase firestore:rules:validate

# Déployer
firebase deploy --only firestore
firebase deploy --only storage
firebase deploy --only hosting
firebase deploy                    # tout
```

## 5) Emulateurs (dev local)

```bash
firebase emulators:start --import=./emulator-data --export-on-exit
# UI Emulators: http://localhost:4000
```

## 6) Scripts npm recommandés (à mettre dans package.json)

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "firebase:emulators": "firebase emulators:start --import=./emulator-data --export-on-exit",
    "firebase:deploy": "npm run build && firebase deploy",
    "firebase:deploy:hosting": "npm run build && firebase deploy --only hosting",
    "firebase:deploy:firestore": "firebase deploy --only firestore",
    "firebase:deploy:storage": "firebase deploy --only storage",
    "seed:firestore": "node scripts/seed-firestore.js",
    "seed:user": "node scripts/create-test-user.js",
    "validate:rules": "firebase firestore:rules:validate"
  }
}
```

## 7) MCP – commandes utiles

```bash
mcp2_firebase_get_environment
mcp2_firebase_get_project
mcp2_firebase_list_apps --platform all
mcp2_firebase_get_sdk_config --platform web
mcp2_firebase_validate_security_rules --type firestore --source_file firestore.rules
mcp2_firebase_validate_security_rules --type storage --source_file storage.rules
mcp2_firestore_list_collections
mcp2_firestore_get_documents --paths ["users/example_user"]
```

## 8) Flux de développement (branche feature)

1. Créer branche `feature/<nom>`
2. Dev + tests locaux (emulators)
3. Valider règles `npm run validate:rules`
4. `npm run build`
5. `firebase deploy --only firestore,storage` si règles changées
6. `firebase deploy --only hosting` pour publier l’app

## 9) Auto-save & Sync (à implémenter)

- LocalStorage (30s debounce) + IndexedDB
- Sync Firestore (autosave doc par user) dès que online
- Storage : upload screenshot table (PNG) si nécessaire

## 10) Tests

- Unit/Component: Vitest + React Testing Library
- E2E: Playwright (optionnel)
- Visual/Screenshots: Puppeteer MCP (optionnel)

## 11) PWA

- `vite-plugin-pwa` pour SW/manifest
- `manifest.webmanifest` complet (icônes 192/512, maskable)
- Strategie Workbox cache-first (static) + network-first (api)

## 12) Débogage / Logs

```bash
firebase functions:log           # si Functions utilisées
firebase emulators:start         # pour tester sans coût
```
