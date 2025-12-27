---
trigger: model_decision
description: for safety and security
---
# PoolStory – Règles projet

## Principes généraux

- Mobile-first PWA, offline-ready.
- Firebase/Firestore/Storage/Hosting comme backend unique.
- Sécurité stricte : règles Firestore/Storage déployées avant mise en prod.
- Auto-save local + sync Firestore (quand online).
- Feature branches, PR obligatoires avant merge.

## Code & Qualité

- TypeScript strict, ESLint + Prettier.
- Zustand pour le state global.
- Séparation claire : `services` (Firebase), `stores`, `hooks` (canvas, autosave), `components` UI.
- Tests : Vitest + React Testing Library; E2E (Playwright) en option.
- PWA : `vite-plugin-pwa`, manifest complet, stratégie cache-first (static) + network-first (API).

## Firebase

- Auth activée : Email/Password, Google, Anonyme.
- Règles Firestore (voir `firestore.rules`) et Storage (voir `storage.rules`) à valider via CLI/MCP avant déploiement.
- Index Firestore définis dans `firestore.indexes.json`.
- Emulators pour développement local (auth, firestore, storage, hosting).

## Déploiement

- Build : `npm run build`.
- Déploiement ciblé : `firebase deploy --only firestore|storage|hosting` ou complet `firebase deploy`.
- Validation préalable : `firebase firestore:rules:validate`.
- Hosting cible : `dist/` via Vite build.

## MCP / CLI

- Utiliser MCP pour introspection/validation rapide : `mcp2_firebase_validate_security_rules`, `mcp2_firestore_get_documents`, etc.
- Firebase CLI pour actions scriptables : `firebase login`, `firebase init`, `firebase deploy`.

## Données & Privacy

- Pas de secrets en dur dans le repo (.env local).
- Gérer les tokens côté client via Firebase SDK.
- Limiter la taille des uploads (5MB) et aux types attendus (images, JSON thèmes).

## UX & Accessibilité

- Haptics optionnels, sons optionnels.
- Support clavier basique + ARIA pour contrôles principaux.
- Thèmes multiples, mode TV, guides activables.

## Journalisation / Monitoring

- Analytics activable via Firebase Analytics (events personnalisés : placement bille, sauvegarde table, fin de partie).
- Logs Functions si besoin (plus tard).

## Convention de commits

```text
feat(canvas): add ball collision
fix(pwa): update service worker cache
chore(ci): add deploy script
docs(readme): update installation guide
refactor(stores): simplify ball state management
perf(canvas): optimize render loop
test(hooks): add useDragBall unit tests
style(ui): format toolbar components
```

---

trigger: auto
---

