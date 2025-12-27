# PoolStory – Roadmap (PWA + Firebase)

## Phase 0 — Bootstrap & PWA (1-2 jours) ✅ EN COURS

- [x] Init Vite React TS + Tailwind + ESlint/Prettier.
- [x] Config Firebase SDK + env (.env).
- [x] PWA: `vite-plugin-pwa`, manifest, SW (cache-first static, network-first API).
- [x] Auto-save local (LocalStorage), restauration au démarrage.
- [ ] Déploiement Hosting + domaines autorisés Auth.
- [ ] Générer icônes PWA (192x192, 512x512).

## Phase 0.5 — Architecture & State (2-3 jours) ✅ FAIT

- [x] Stores Zustand: balls, settings (discipline, theme, guides, tv, is3D).
- [x] Hooks: `useCanvas`, `useDragBall`, `useAutoSave`.
- [x] Config Firebase (Firestore/Storage/Auth) avec typage.
- [x] Séparation `services/`, `stores/`, `hooks/`, `utils/`, `components/`.

## Phase 1 — UI/UX Mobile-first (2-3 jours)

- Refonte UI mobile (bottom sheet menu, toolbar).
- Gestes: drag bille, haptics optionnels, toggles guides/TV/3D.
- Responsif paysage/portrait, safe areas.
- Animations douces (Framer Motion).

## Phase 2 — Visual & 3D (3-5 jours)

- Améliorations 2D: textures drap, ombres, glow TV.
- Mode 3D lazy (React Three Fiber + drei), fallback WebGL.
- Thèmes multiples (Classic, TV, Neon, Wood, Minimal) + builder JSON.
- Screenshot Storage (PNG) optionnel.

## Phase 3 — Physique & Training (4-6 jours)

- Collisions billes/bandes, friction, rebonds.
- UI de coup: visée, puissance, trajectoire anticipée.
- Modes training: drills, ghost ball, indicateurs d’angle.
- Sauvegarde drills (Firestore) + stats utilisateur.

## Phase 4 — Social & Sync (3-5 jours)

- Auth: email/pwd, Google, Anonyme.
- Sauvegarde/chargement tables Firestore + screenshots Storage.
- Galerie publique (isPublic, likes/views, filtres discipline).
- Share API (lien/table state) et export/import JSON.

## Phase 4.5 — Temps réel & Leaderboard (3-5 jours)

- Sessions de jeu Firestore temps réel (player1/2, tours, positions).
- Matchmaking simple, score sync, fin de partie.
- Leaderboards par discipline (calcul via Cloud Functions).

## Phase 5 — Qualité & Perf (2-3 jours)

- Tests unitaires (Vitest), composants (RTL), E2E (Playwright).
- Bundle analyse, code splitting, lazy 3D.
- Sentry/Analytics (Firebase) pour erreurs et usage.
- Accessibilité: ARIA, focus, contrastes, reduced motion.

## Phase 6 — Lancement & Ops (1-2 jours)

- CI/CD: build + deploy Firebase Hosting.
- Backups Firestore/Storage planifiés.
- Documentation utilisateur + quickstart dev (README).
- Checklist Lighthouse (95+ perf/accessibilité).

## Invariants (toutes phases)

- Règles Firestore/Storage validées avant déploiement (`firebase firestore:rules:validate` + MCP).
- Emulateurs pour dev local (`firebase emulators:start --import=./emulator-data --export-on-exit`).
- Secrets uniquement en .env (jamais commit).
- Commit convention: `feat|fix|chore(scope): message`.
- Auto-save: local 30s + sync Firestore dès online.

## Quick wins à prioriser

- Screenshot bouton (Canvas to PNG + upload Storage).
- Undo/Redo (pile locale).
- Sauvegarde/chargement rapides (Firestore doc par user).
- Raccourcis clavier (desktop) + haptics (mobile).
