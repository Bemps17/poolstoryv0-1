# 🎱 Ultimate Pool - Spécifications Techniques

## 📐 Table Rasson Apollo (Official Ultimate Pool)

### Dimensions de la table

| Élément | Dimension | Notes |
|---------|-----------|-------|
| **Surface de jeu (L x l)** | 1830mm x 910mm (6ft) | 72" x 36" |
| **Ratio longueur/largeur** | 2:1 | Standard billard anglais |
| **Hauteur du sol au tapis** | ~820mm | Standard professionnel |
| **Hauteur des bandes** | 35mm | Spécifique Apollo (plus bas que standard) |
| **Épaisseur de l'ardoise** | 19mm | Ardoise de précision (< 0.1mm tolérance) |

### Dimensions des poches

| Type de poche | Ouverture | Position |
|---------------|-----------|----------|
| **Poches de coin** | ~86mm (3.4") | 4 coins de la table |
| **Poches centrales** | ~102mm (4") | Milieu des grands côtés |

**Note** : Les poches du billard anglais sont plus petites que celles du pool américain, rendant le jeu plus technique.

---

## 🔴🟡 Billes Ultimate Pool (Aramith Pro-Cup)

### Dimensions des billes

| Élément | Dimension | Notes |
|---------|-----------|-------|
| **Diamètre billes couleur** | 50.8mm (2") | Standard anglais |
| **Diamètre bille blanche** | 47.6mm (1⅞") | Plus petite pour séparateur |
| **Tolérance** | ±0.05mm | Calibration professionnelle |

### Couleurs des billes (Aramith Pro-Cup TV)

#### Billes ROUGES (7 billes)
```
Couleur principale : Rouge vif #DC2626
Bande blanche     : Blanc pur #FFFFFF
Largeur bande     : ~8mm (environ 15% du diamètre)
Position bande    : Équateur de la bille (centre)
Finition          : Brillante, polie
```

**Code couleur précis :**
- Rouge : `#DC2626` (Tailwind red-600) ou `#EF4444` (red-500 pour plus vif)
- Bande : `#FFFFFF` avec léger reflet

#### Billes JAUNES (7 billes)
```
Couleur principale : Jaune vif #FACC15
Bande blanche     : Blanc pur #FFFFFF
Largeur bande     : ~8mm (environ 15% du diamètre)
Position bande    : Équateur de la bille (centre)
Finition          : Brillante, polie
```

**Code couleur précis :**
- Jaune : `#FACC15` (Tailwind yellow-400) ou `#EAB308` (yellow-500)
- Bande : `#FFFFFF`

#### Bille NOIRE (1 bille - 8-ball)
```
Couleur principale : Noir profond #1E1E1E
Bande blanche     : Blanc pur #FFFFFF
Numéro "8"        : Blanc dans un cercle blanc
Finition          : Brillante, polie
```

**Code couleur précis :**
- Noir : `#1E1E1E` ou `#0F0F0F` (quasi-noir avec léger reflet)
- Cercle 8 : `#FFFFFF`

#### Bille BLANCHE (cue ball)
```
Couleur           : Blanc pur #FFFFFF
Finition          : Brillante, polie
Particularité     : Légèrement plus petite (47.6mm vs 50.8mm)
                    pour fonctionner avec le séparateur
```

---

## 📊 Ratios Importants pour le Rendu

### Ratio Bille / Surface de jeu

```
Surface de jeu    : 1830mm x 910mm
Diamètre bille    : 50.8mm

Ratio largeur table / diamètre bille = 910 / 50.8 ≈ 17.9
Ratio longueur table / diamètre bille = 1830 / 50.8 ≈ 36

➡️ Environ 18 billes peuvent tenir sur la largeur
➡️ Environ 36 billes peuvent tenir sur la longueur
```

### Ratio Poche / Bille

```
Poche coin     : 86mm
Poche centrale : 102mm
Bille          : 50.8mm

Ratio poche coin / bille = 86 / 50.8 ≈ 1.69
Ratio poche centrale / bille = 102 / 50.8 ≈ 2.01

➡️ Une poche de coin fait ~1.7x le diamètre d'une bille
➡️ Une poche centrale fait ~2x le diamètre d'une bille
```

### Ratio pour Canvas (recommandé)

Pour un rendu réaliste sur canvas :

```javascript
// Constantes recommandées
const TABLE_WIDTH_MM = 1830;  // Surface de jeu
const TABLE_HEIGHT_MM = 910;
const BALL_DIAMETER_MM = 50.8;
const POCKET_CORNER_MM = 86;
const POCKET_SIDE_MM = 102;

// Pour un canvas de 800px de large
const SCALE = canvasWidth / TABLE_WIDTH_MM;

const ballRadius = (BALL_DIAMETER_MM / 2) * SCALE;
const pocketCornerRadius = (POCKET_CORNER_MM / 2) * SCALE;
const pocketSideRadius = (POCKET_SIDE_MM / 2) * SCALE;

// Exemple pour canvas 800px :
// ballRadius ≈ 11.1px (diamètre 22.2px)
// pocketCornerRadius ≈ 18.8px
// pocketSideRadius ≈ 22.3px
```

---

## 📍 Positions des Poches

```
Coordonnées relatives (0,0 = coin haut-gauche de la surface de jeu)

┌─────────────────────────────────────────────────────────┐
│ (0,0)              (915,0)              (1830,0)        │
│   ●                   ●                    ●            │
│   COIN               CENTRE               COIN          │
│                                                         │
│                                                         │
│                                                         │
│                                                         │
│   ●                   ●                    ●            │
│   COIN               CENTRE               COIN          │
│ (0,910)            (915,910)           (1830,910)       │
└─────────────────────────────────────────────────────────┘

Poches (centre en mm depuis coin haut-gauche) :
- Coin haut-gauche    : (0, 0)
- Centre haut         : (915, 0)
- Coin haut-droite    : (1830, 0)
- Coin bas-gauche     : (0, 910)
- Centre bas          : (915, 910)
- Coin bas-droite     : (1830, 910)
```

---

## 🎯 Schéma ASCII - Rack 8-Ball Ultimate Pool

```
                    BAULK END (Cue ball side)
    ┌─────────────────────────────────────────────────────┐
    │ ●                                                 ● │
    │                                                     │
    │                                                     │
    │         ○                                           │
    │        CUE                                          │
    │                                                     │
    │   ─────────────────────────────────────────────     │
    │        BAULK LINE (1/5 from this end)               │
    │                                                     │
    │                                                     │
    │                                                     │
    │ ●                                                 ● │
    │                                                     │
    │                                                     │
    │                                                     │
    │                                                     │
    │                           ●                         │
    │                          / \                        │
    │                         ● ● ●                       │
    │                        / \ / \                      │
    │                       ● ● ⑧ ● ●                     │
    │                      / \ / \ / \                    │
    │                     ● ● ● ● ● ● ●                   │
    │                    / \ / \ / \ / \                  │
    │                   ● ● ● ● ● ● ● ● ●                 │
    │                                                     │
    │ ●                                                 ● │
    └─────────────────────────────────────────────────────┘
                    RACK END (Triangle side)

LÉGENDE :
● = Poche
○ = Bille blanche (cue ball)
⑧ = Bille noire (8-ball) - TOUJOURS au centre du triangle
● = Billes rouges et jaunes alternées sur les bords
```

### Règles de placement du triangle

1. **Bille 8 (noire)** : Toujours au centre exact du triangle (3ème rangée, position centrale)
2. **Bille apex** : N'importe quelle couleur (rouge ou jaune)
3. **Coins arrière** : Une rouge ET une jaune (pas deux de la même couleur)
4. **Autres billes** : Placement aléatoire

```
Triangle détaillé (R=Rouge, Y=Jaune, 8=Noire) :

         R ou Y        ← Apex (bille de tête)
        /     \
       Y       R       ← 2ème rangée
      / \     / \
     R   8   Y   R     ← 3ème rangée (8 au centre)
    / \ / \ / \ / \
   Y   R   Y   R   Y   ← 4ème rangée
  / \ / \ / \ / \ / \
 R   Y   R   Y   R   Y ← 5ème rangée (coins = 1R + 1Y)
```

---

## 🎨 Palette de Couleurs pour l'Application

```javascript
// Couleurs des billes Ultimate Pool
export const ULTIMATE_POOL_COLORS = {
  // Billes rouges
  red: {
    main: '#DC2626',      // Rouge principal
    dark: '#991B1B',      // Ombre
    light: '#FCA5A5',     // Reflet
    stripe: '#FFFFFF'     // Bande blanche
  },
  
  // Billes jaunes
  yellow: {
    main: '#FACC15',      // Jaune principal
    dark: '#A16207',      // Ombre
    light: '#FEF08A',     // Reflet
    stripe: '#FFFFFF'     // Bande blanche
  },
  
  // Bille noire (8)
  black: {
    main: '#1E1E1E',      // Noir principal
    dark: '#0A0A0A',      // Ombre
    light: '#4B5563',     // Reflet (gris)
    stripe: '#FFFFFF',    // Cercle du 8
    number: '#FFFFFF'     // Numéro 8
  },
  
  // Bille blanche (cue)
  white: {
    main: '#FFFFFF',      // Blanc principal
    dark: '#E5E7EB',      // Ombre légère
    light: '#FFFFFF',     // Reflet
  },
  
  // Tapis (cloth)
  cloth: {
    standard: '#4FA8BD',  // Bleu-vert standard
    tv: '#1C1F24'         // Noir TV broadcast
  },
  
  // Bandes (rails)
  rail: {
    wood: '#5C3D2E',      // Bois traditionnel
    dark: '#1E293B'       // Moderne sombre
  }
};
```

---

## 📏 Constantes TypeScript pour l'Application

```typescript
// src/config/ultimatePool.ts

export const ULTIMATE_POOL = {
  // Table Rasson Apollo
  table: {
    playingSurfaceWidth: 1830,   // mm
    playingSurfaceHeight: 910,   // mm
    ratio: 2,                     // 2:1
    railHeight: 35,               // mm (cushion height)
    slateThickness: 19,           // mm
  },
  
  // Billes
  balls: {
    diameter: 50.8,               // mm (2 inches)
    cueBallDiameter: 47.6,        // mm (1 7/8 inches)
    stripeWidth: 8,               // mm (largeur bande blanche)
    count: {
      red: 7,
      yellow: 7,
      black: 1,
      white: 1,
      total: 16
    }
  },
  
  // Poches
  pockets: {
    corner: {
      diameter: 86,               // mm
      positions: [
        { x: 0, y: 0 },           // Haut-gauche
        { x: 1830, y: 0 },        // Haut-droite
        { x: 0, y: 910 },         // Bas-gauche
        { x: 1830, y: 910 }       // Bas-droite
      ]
    },
    side: {
      diameter: 102,              // mm
      positions: [
        { x: 915, y: 0 },         // Centre haut
        { x: 915, y: 910 }        // Centre bas
      ]
    }
  },
  
  // Ratios calculés
  ratios: {
    tableWidthToBall: 17.9,       // 910 / 50.8
    tableLengthToBall: 36,        // 1830 / 50.8
    cornerPocketToBall: 1.69,     // 86 / 50.8
    sidePocketToBall: 2.01        // 102 / 50.8
  },
  
  // Lignes de jeu
  lines: {
    baulkLineRatio: 0.2,          // 1/5 depuis le baulk end
    spotPosition: { x: 1372.5, y: 455 }  // 3/4 de la longueur, centre
  }
} as const;
```

---

## 🔧 Correction du Problème "Billes Trop Petites"

Le problème vient probablement d'un mauvais ratio dans le calcul. Voici la formule correcte :

```typescript
// Dans useCanvas.ts ou canvas.ts

function getMetrics(canvas: HTMLCanvasElement): CanvasMetrics {
  const TABLE_WIDTH_MM = 1830;
  const TABLE_HEIGHT_MM = 910;
  const BALL_DIAMETER_MM = 50.8;
  const POCKET_CORNER_MM = 86;
  const POCKET_SIDE_MM = 102;
  const RAIL_WIDTH_RATIO = 0.05; // 5% de la largeur pour les bandes
  
  const w = canvas.width;
  const h = canvas.height;
  
  // Calcul du scale basé sur la surface de jeu
  const railWidth = w * RAIL_WIDTH_RATIO;
  const playingWidth = w - (railWidth * 2);
  const playingHeight = h - (railWidth * 2);
  
  // Scale = pixels par mm
  const scale = playingWidth / TABLE_WIDTH_MM;
  
  // Rayon des billes en pixels
  const ballRadius = (BALL_DIAMETER_MM / 2) * scale;
  
  // Rayon des poches en pixels
  const pocketCornerRadius = (POCKET_CORNER_MM / 2) * scale;
  const pocketSideRadius = (POCKET_SIDE_MM / 2) * scale;
  
  return {
    w,
    h,
    scale,
    railWidth,
    ballRadius,
    pocketCornerRadius,
    pocketSideRadius,
    playingArea: {
      x: railWidth,
      y: railWidth,
      width: playingWidth,
      height: playingHeight
    }
  };
}

// Exemple pour un canvas de 800x400 :
// playingWidth = 800 - (40*2) = 720px
// scale = 720 / 1830 ≈ 0.393
// ballRadius = 25.4 * 0.393 ≈ 10px (diamètre 20px)
// 
// Pour des billes plus visibles, augmenter la taille du canvas
// ou réduire la largeur des bandes
```

---

## ✅ Checklist Rendu Fidèle

- [ ] Ratio table 2:1 respecté
- [ ] Billes avec bande blanche à l'équateur
- [ ] Bille blanche légèrement plus petite
- [ ] 6 poches (4 coins + 2 centrales)
- [ ] Poches centrales plus grandes que coins
- [ ] Bille 8 au centre du triangle
- [ ] Coins du triangle = 1 rouge + 1 jaune
- [ ] Couleurs vives (rouge #DC2626, jaune #FACC15)
- [ ] Reflets et ombres sur les billes
