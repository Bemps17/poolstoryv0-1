# 🎱 PoolStory – Roadmap PWA (Ultimate Pool Reconstructor Pro)

<!-- markdownlint-disable MD060 -->

## 📋 Vue d'ensemble

**Application** : Reconstructeur interactif de parties de billard (Pool US, Snooker, Carambole)  
**Type** : Progressive Web App (PWA) mobile-first  
**Stack** : React + Vite + TypeScript + TailwindCSS + Firebase  
**Méthodologie** : Agile / Itérative

---

## 🎯 Phase 0 — Bootstrap & PWA (1-2 jours) ✅ EN COURS

### 0.1 Initialisation projet

- [x] Créer projet Vite + React + TypeScript
- [x] Installer dépendances (Tailwind, Zustand, Firebase, Framer Motion, Lucide)
- [x] Configuration TailwindCSS avec thèmes custom (primary, bg, cloth, cloth-tv)
- [x] Structure projet organisée (`components/`, `hooks/`, `stores/`, `utils/`, `config/`, `types/`)

### 0.2 Configuration PWA

- [x] `vite-plugin-pwa` avec manifest complet
- [x] Service Worker Workbox (cache-first static, network-first API)
- [x] Auto-save local (LocalStorage 30s + restauration au démarrage)
- [ ] Générer icônes PWA (72, 96, 128, 144, 192, 512px)
- [ ] Screenshots pour manifest (mobile + desktop)

### 0.3 Firebase Setup

- [x] Configuration SDK Firebase (.env)
- [x] Règles Firestore (`firestore.rules`)
- [x] Règles Storage (`storage.rules`)
- [x] Index Firestore (`firestore.indexes.json`)
- [ ] Déploiement Hosting + domaines autorisés Auth

---

## 🏗️ Phase 0.5 — Architecture & State (2-3 jours) ✅ FAIT

### 0.5.1 State Management (Zustand)

- [x] `useBallsStore` : balls, history, undo/redo, CRUD
- [x] `useSettingsStore` : discipline, theme, isTV, is3D, showGuides, haptics
- [x] `useAuthStore` : user, loading state
- [x] Persistence localStorage via middleware

### 0.5.2 Hooks Custom

- [x] `useCanvas` : dimensions responsive, draw loop, metrics
- [x] `useDragBall` : pointer events, hit detection, drag & drop
- [x] `useAutoSave` : sauvegarde périodique + visibility change + beforeunload

### 0.5.3 Types TypeScript

- [x] `Ball`, `BallColor`, `DisciplineKey`, `ThemeKey`
- [x] `UserSettings`, `UserProfile`, `UserStats`
- [x] `SavedTable`, `TrainingStats`, `GameSession`
- [x] `CanvasMetrics`

---

## 🎨 Phase 1 — UI/UX Mobile-first (2-3 jours) ✅ FAIT

### 1.1 Composants UI Premium

- [x] `TabBar` : barre d'outils bas avec palette billes + contrôles (Toolbar refaite : palette, undo/redo, guides, clear)
- [x] `SidebarModern` : menu latéral restructuré avec 3 onglets clairs (Exercices | Guides | Paramètres)
- [x] `BallPalette` : sélection rapide des couleurs de billes (toolbar)
- [x] `ControlButton` : boutons avec feedback tactile et visuel (scale au touch, états désactivés)
- [x] `BillardGuideModern` : guides théoriques avec typographie moderne et structure claire

### 1.2 Interactions & Gestes

- [x] Drag & drop billes avec haptics optionnels
- [x] Long press pour menu contextuel (supprimer bille)
- [x] Pinch-to-zoom sur canvas
- [x] Double-tap pour centrer / reset zoom
- [x] Swipe gesture pour fermer la sidebar (mobile)

### 1.3 Responsive & Animations

- [x] Layout adaptatif portrait/paysage (orientation canvas)
- [x] Safe areas (notch, home indicator)
- [x] Animations Framer Motion (sidebar, transitions, micro-interactions)
- [x] Skeleton loaders pendant chargement
- [x] Touch targets minimum 44px pour mobile
- [x] Police Inter moderne avec échelle typographique cohérente

### 1.4 Thèmes & Modes

- [x] Mode TV Black (cloth sombre, glow poches)
- [x] Mode 3D (perspective CSS transform)
- [x] Thèmes : Standard, TV, Classic, Neon, Wood

### 1.5 Navigation & Structure

- [x] 3 onglets équilibrés avec responsabilité unique
- [x] Onglet Exercices par défaut (logique pour app d'entraînement)
- [x] Séparation claire entre pratique (Exercices) et théorie (Guides)
- [x] Actions rapides centralisées dans Paramètres
- [x] Installation PWA accessible depuis Paramètres
- [x] Discipline en header pour accès rapide

---

## 🌟 Prochaines améliorations suggérées

### Mode Sombre/Clair (1-2 jours)

- [ ] Toggle dark/light mode dans Paramètres
- [ ] Thème sombre optimisé pour utilisation nocturne
- [ ] Détection automatique `prefers-color-scheme`
- [ ] Transitions fluides entre thèmes

### Système de Favoris (2-3 jours)

- [ ] Marquer des exercices comme favoris
- [ ] Accès rapide aux favoris dans sidebar
- [ ] Sync des favoris avec Firebase
- [ ] Catégories de favoris (à travailler, maîtrisés)

### Améliorations UX (1-2 jours)

- [ ] Mode plein écran
- [ ] Raccourcis personnalisables
- [ ] Historique récent (derniers exercices chargés)
- [ ] Indicateurs de progression

---

## 🖼️ Phase 2 — Visual & 3D (3-5 jours) ✅ FAIT

### 2.1 Améliorations Canvas 2D

- [x] Texture drap (noise pattern subtil)
- [x] Ombres portées réalistes sur billes
- [x] Reflets sur billes (highlight dynamique)
- [x] Glow effect poches (mode TV)
- [x] Anti-aliasing optimisé
- [x] Rails métal style Rasson Apollo

### 2.2 Mode 3D (React Three Fiber)

- [x] Lazy loading R3F + drei
- [x] Modèle 3D table (géométrie simple)
- [x] Billes 3D avec matériaux PBR
- [x] Éclairage réaliste (spot + ambient)
- [x] OrbitControls pour rotation vue
- [x] Fallback si WebGL non supporté

### 2.3 Export & Capture

- [x] Export PNG HD (2x scale)
- [x] Screenshot bouton avec upload Storage optionnel
- [x] Partage via Web Share API

---

## ⚡ Phase 3 — Features Avancées (4-6 jours) ✅ EN PARTIE

### 3.1 Presets & Structures

- [x] Triangle américain (8-ball, 9-ball)
- [x] Pool anglais (reds vs yellows)
- [x] Snooker (15 rouges + couleurs, 6-red)
- [x] Carambole (3 billes)
- [ ] Import/Export JSON des configurations

### 3.2 Raccourcis & Productivité

- [x] Raccourcis clavier (Ctrl+K clear, Ctrl+Z undo, Ctrl+3 toggle 3D, Ctrl+T TV, Ctrl+G guides, Ctrl+D dupliquer)
- [x] Undo/Redo (pile 50 états)
- [x] Duplication rapide de bille
- [x] Alignement magnétique (snap to grid optionnel)

### 3.3 Physique & Training (optionnel)

- [ ] Collisions billes/bandes basiques
- [x] Trajectoire anticipée (ligne pointillée)
- [x] Ghost ball visualization
- [x] Indicateurs d'angle
- [x] **Modes de guides avancés** :
  - [x] Mode Grille (actuel)
  - [x] Mode Angles (visualiser angles de tir)
  - [x] Mode Trajectoire (ligne pointillée dynamique)
  - [x] Mode Ghost Ball (bille fantôme au point d'impact)
  - [x] Mode Système (coordonnées X/Y sur la table)
  - [x] Mode Mesure (distance entre billes)

---

## 🔥 Phase 4 — Social & Firebase Sync (3-5 jours)

### 4.1 Authentication

- [ ] Email/Password signup/login
- [ ] Google Sign-In
- [ ] Anonymous auth (mode invité)
- [ ] Profil utilisateur Firestore

### 4.2 Cloud Save

- [ ] Sauvegarde tables Firestore
- [ ] Screenshots Storage (PNG)
- [ ] Sync automatique online/offline
- [ ] Historique des sauvegardes

### 4.3 Galerie & Partage

- [ ] Tables publiques (isPublic)
- [ ] Likes/Views tracking
- [ ] Filtres par discipline
- [ ] Lien de partage direct

---

## 🎮 Phase 4.5 — Temps réel & Multiplayer (3-5 jours)

- [ ] Sessions de jeu Firestore real-time
- [ ] Matchmaking simple
- [ ] Sync positions billes
- [ ] Score et tours
- [ ] Leaderboards par discipline (Cloud Functions)

---

## 🧪 Phase 5 — Qualité & Performance (2-3 jours)

### 5.1 Tests

- [ ] Tests unitaires Vitest (stores, utils)
- [ ] Tests composants React Testing Library
- [ ] Tests E2E Playwright (flows critiques)
- [ ] Coverage > 80%

### 5.2 Performance

- [ ] Bundle analysis (vite-bundle-visualizer)
- [ ] Code splitting (lazy 3D, routes)
- [ ] Tree shaking optimisé
- [ ] Bundle size < 200KB gzipped

### 5.3 Monitoring

- [ ] Firebase Analytics (events custom)
- [ ] Sentry error tracking
- [ ] Performance monitoring

---

## ♿ Phase 5.5 — Accessibilité & i18n (2-3 jours)

### 5.5.1 Accessibilité

- [ ] Contraste WCAG AA minimum
- [ ] Navigation clavier complète
- [ ] ARIA labels sur tous les boutons
- [ ] Focus visible sur éléments interactifs
- [ ] Support `prefers-reduced-motion`

### 5.5.2 Internationalisation

- [ ] i18next setup
- [ ] Français (défaut), English
- [ ] Détection langue navigateur

---

## 🚀 Phase 6 — Lancement & Ops (1-2 jours)

### 6.1 Déploiement

- [ ] Build production optimisé
- [ ] Firebase Hosting deploy
- [ ] CI/CD GitHub Actions
- [ ] Domaine custom (optionnel)

### 6.2 Documentation

- [ ] README complet
- [ ] Guide utilisateur
- [ ] Contributing guidelines
- [ ] Changelog

### 6.3 Checklist Lighthouse

- [ ] Performance > 90
- [ ] Accessibility > 90
- [ ] Best Practices > 90
- [ ] SEO > 90
- [ ] PWA installable ✓

---

## 📊 Checklist Finale

### Performance

- [ ] Lighthouse Score > 90 (toutes catégories)
- [ ] Temps de chargement < 2s
- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3s
- [ ] Bundle size < 200KB (gzipped)

### PWA

- [ ] Installable sur mobile/desktop
- [ ] Fonctionne offline
- [ ] Service Worker actif
- [ ] Manifest valide
- [ ] Icons toutes tailles présentes

### Compatibilité

- [ ] Chrome/Edge (dernières versions)
- [ ] Firefox (dernière version)
- [ ] Safari iOS 15+
- [ ] Android Chrome

---

## 🔧 Invariants (toutes phases)

- Règles Firestore/Storage validées avant déploiement (`firebase firestore:rules:validate` + MCP)
- Emulateurs pour dev local (`firebase emulators:start --import=./emulator-data --export-on-exit`)
- Secrets uniquement en `.env` (jamais commit)
- Commit convention : `feat|fix|chore(scope): message`
- Auto-save : local 30s + sync Firestore dès online
- Tests avant merge sur main

---

## ⚡ Quick Wins à Prioriser

| Feature | Effort | Impact | Statut |
|---|---|---|---|
| Export PNG HD | 2h | ⭐⭐⭐ | ✅ Fait |
| Undo/Redo | 1h | ⭐⭐⭐ | ✅ Fait |
| Raccourcis clavier | 2h | ⭐⭐ | ✅ Fait |
| Icônes PWA | 1h | ⭐⭐⭐ | ✅ Fait |
| Presets (triangles) | 3h | ⭐⭐⭐ | ✅ Fait |
| Mode TV toggle | 30min | ⭐⭐ | ✅ Fait |
| Sidebar moderne | 4h | ⭐⭐⭐ | ✅ Fait |
| PWA Install | 2h | ⭐⭐⭐ | ✅ Fait |
| Mode Plein Écran | 3h | ⭐⭐ | ✅ Fait |
| Règles dans Guides | 1h | ⭐⭐ | ✅ Fait |
| TabBar Responsive | 3h | ⭐⭐⭐ | ✅ Fait |
| Bouton Retour Android | 2h | ⭐⭐ | ✅ Fait |
| Page d'accueil avec Loader | 2h | ⭐⭐⭐ | ✅ Fait |
| Harmonisation couleurs tapis | 1h | ⭐⭐ | ✅ Fait |
| Amélioration Table 3D | 2h | ⭐⭐ | ✅ Fait |
| Correction Canvas | 2h | ⭐⭐⭐ | ✅ Fait |

---

## 🎯 Prochaines fonctionnalités (Jeu Mobile)

| Feature | Effort | Impact | Priorité |
|---|---|---|---|
| Mode Challenge : "Bille à empocher" | 4h | ⭐⭐⭐ | 🔴 Haute |
| Score & Points | 3h | ⭐⭐⭐ | � Haute |
| Niveaux de difficulté | 3h | ⭐⭐ | � Moyenne |
| Sons & vibrations | 2h | ⭐⭐ | 🟡 Moyenne |
| Partage score | 2h | ⭐ | 🟢 Basse |

---

## 🎮 Idées de Gameplay (Jeu Mobile)

### Mode Challenge

- **Objectif** : Empocher les billes cibles avec un nombre limité de coups
- **Mécanique** : Glisser-déposer pour viser et tirer
- **Progression** : Niveaux de plus en plus difficiles
- **Spécial** : Billes bonus, obstacles, zones multiplicatrices

### Scénarios possibles

1. **Mode Classique** : Empocher toutes les billes rouges puis la noire
2. **Contre la montre** : Empocher un maximum de billes en 60s
3. **Précision** : Frapper des zones spécifiques pour des points
4. **Énigmes** : Résoudre des configurations complexes

### Monétisation (future)

- **Free-to-play** avec pub entre les niveaux
- **Achats** : Pack de niveaux bonus, skins de billes
- **Récompenses** : Vidéos pour des vies supplémentaires
