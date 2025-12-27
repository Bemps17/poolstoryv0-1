# Spécifications des Disciplines de Billard

Ce document contient les spécifications techniques détaillées pour toutes les disciplines de billard supportées par PoolStory.

## 📐 Dimensions et Standards

### Ultimate Pool / English 8-Ball (Standards WEPF / Ultimate Pool - Table 7ft)

```typescript
ultimatePool: {
  name: 'Ultimate Pool',
  ratio: 2,
  ballDiameter: 50.8,        // mm (2 inches) - Standard Object Ball
  cueBallDiameter: 47.6,     // mm (1 7/8 inches) - "Pro Cup" size
  tableWidth: 1830,          // mm playing surface (Standard 6ft x 3ft nominal, approx 7ft table)
  tableHeight: 915,          // mm playing surface
  pocketCorner: 85,          // mm (Très serré, coupe "anglaise" arrondie)
  pocketSide: 95,            // mm
  railHeight: 35,            // mm
  holes: true,
  colors: ['white', 'red', 'yellow', 'black'],
  ballCount: { red: 7, yellow: 7, black: 1, white: 1 }
}
```

**Caractéristiques :**

- Billes rouges et jaunes (pas de numéros)
- Bille blanche Pro-Cup plus petite (47.6mm) pour faciliter la séparation
- Poches très serrées (85mm corner) - style anglais
- Table compacte 7ft

---

### Pool US (Standards WPA - Table 9ft)

```typescript
pool: { 
  name: 'Pool US', 
  ratio: 2, 
  ballDiameter: 57.15,       // mm (2 1/4 inches)
  cueBallDiameter: 57.15,
  tableWidth: 2540,          // mm (100 inches) - Official WPA 9ft specs
  tableHeight: 1270,         // mm (50 inches)
  pocketCorner: 114,         // mm (4.5 inches - "Pro Cut")
  pocketSide: 127,           // mm (5 inches)
  railHeight: 36,            // mm (Standard K66 cushion profile)
  holes: true, 
  colors: ['white', 'yellow', 'blue', 'red', 'pink', 'orange', 'green', 'brown', 'black'],
  ballCount: { solids: 7, stripes: 7, black: 1, white: 1 }
}
```

**Caractéristiques :**

- Ordre standard Aramith Tournament (TV set incluant le Rose pour la 4 et Marron pour la 7)
- Billes numérotées 1-15 + blanche
- Poches "Pro Cut" (114mm corner)
- Table standard 9ft (2540 x 1270mm)
- Bandes K66 profile

---

### Snooker (Standards WPBSA - Table 12ft)

```typescript
snooker: { 
  name: 'Snooker', 
  ratio: 2, 
  ballDiameter: 52.5,        // mm (2 1/16 inches)
  cueBallDiameter: 52.5,
  tableWidth: 3569,          // mm (11ft 8.5in)
  tableHeight: 1778,         // mm (5ft 10in)
  pocketCorner: 89,          // mm (3.5 inches - entrées courbes)
  pocketSide: 104,           // mm
  railHeight: 38,
  holes: true, 
  colors: ['white', 'red', 'yellow', 'green', 'brown', 'blue', 'pink', 'black'],
  ballCount: { red: 15, yellow: 1, green: 1, brown: 1, blue: 1, pink: 1, black: 1, white: 1 }
}
```

**Caractéristiques :**

- 15 billes rouges + 6 couleurs + blanche
- Grande table 12ft (3569 x 1778mm)
- Poches courbes serrées (89mm corner)
- Billes plus petites (52.5mm)

---

### Carambole (Table de Match)

```typescript
carom: { 
  name: 'Carambole', 
  ratio: 2, 
  ballDiameter: 61.5,        // mm (Standard Match)
  cueBallDiameter: 61.5,
  tableWidth: 2840,          // mm (Match / Grand Billard)
  tableHeight: 1420,
  pocketCorner: 0,
  pocketSide: 0,
  railHeight: 37,
  holes: false,              // PAS DE POCHES !
  colors: ['white', 'yellow', 'red'],
  ballCount: { white: 1, yellow: 1, red: 1 }
}
```

**Caractéristiques :**

- 3 billes seulement (blanche, jaune, rouge)
- Pas de poches - jeu de carambolage
- Grandes billes (61.5mm)
- Table de match (2840 x 1420mm)

---

## 🎨 Couleurs des Billes

### English Pool (Aramith Pro-Cup)

```typescript
ENGLISH_POOL_BALLS = {
  white: {
    base: '#F0EFE9',      // Ivoire léger
    highlight: '#FFFFFF',
    shadow: '#D1CFC5',
  },
  red: {
    base: '#D61A1F',      // Rouge vif standard
    highlight: '#FF4D4D',
    shadow: '#990000',
  },
  yellow: {
    base: '#FFD700',      // Or Jaune
    highlight: '#FFF2CC',
    shadow: '#B29600',
  },
  black: {
    base: '#1A1A1A',
    highlight: '#404040',
    shadow: '#000000',
    pastille: { bg: '#F2F2F2', border: '#000000', text: '#000000' }
  }
}
```

### Pool US (Aramith Tournament TV)

```typescript
BALL_COLORS = {
  white:  ['#F0EFE9', '#D1CFC5'],
  yellow: ['#EBCB00', '#B09500'], // 1 & 9
  blue:   ['#0055A5', '#003366'], // 2 & 10
  red:    ['#CF1020', '#850000'], // 3 & 11
  pink:   ['#F070AC', '#C04080'], // 4 & 12 (TV Pink)
  orange: ['#F57F20', '#BE5500'], // 5 & 13
  green:  ['#106838', '#004020'], // 6 & 14
  brown:  ['#965A3E', '#5C3020'], // 7 & 15 (TV Tan/Brown)
  black:  ['#111111', '#000000'], // 8
}
```

**Note :** La 4 est Rose (Pink) et la 7 est Marron clair (Tan) dans les sets TV modernes Aramith Tournament.

---

## 🎯 Presets de Jeu

### Pool US

#### 8-Ball

- Triangle standard
- 8 noire au centre (rang 3)
- Coins alternés pleines/rayées

#### 9-Ball

- Configuration en Losange (Diamond Rack)
- 1 en tête, 9 au centre
- Ordre 1-9 obligatoire

#### English Pool (Blackball)

- Rouges vs Jaunes
- Noire au centre (rang 3)
- Pas de numéros sur les billes

### Snooker

#### Standard

- 15 rouges en triangle
- 6 couleurs sur leurs spots
- Yellow (D-left), Green (D-right), Brown (D-center), Blue (center), Pink (pink spot), Black (black spot)

#### 6-Red

- 6 rouges seulement
- 6 couleurs sur spots identiques

### Carambole

#### Standard / 3 Bandes

- 3 billes : blanche (joueur), jaune (adversaire), rouge (objet)
- Positions sur spots définis

---

## 🎨 Thèmes de Drap

```typescript
THEMES = {
  standard: { 
    cloth: '#008577',    // Teal classique compétition
    rail: '#c4ccd3', 
    bg: '#0f172a', 
    primary: '#00a2ff', 
    pocketGlow: false 
  },
  tv: { 
    cloth: '#144c82',    // Bleu "Tournament Blue" (Simonis 860)
    rail: '#1e293b', 
    bg: '#020617', 
    primary: '#38bdf8', 
    pocketGlow: true 
  },
  classic: {
    cloth: '#1e6836',    // Vert billard traditionnel
    rail: '#5c3d2e', 
    bg: '#1a1a1a', 
    primary: '#d4af37', 
    pocketGlow: false
  },
  neon: {
    cloth: '#0a0a1a',
    rail: '#1a0a2e',
    bg: '#050510',
    primary: '#ff00ff',
    pocketGlow: true
  },
  light: {
    cloth: '#4fb0ae',
    rail: '#e5e7eb',
    bg: '#f8fafc',
    primary: '#0284c7',
    pocketGlow: false
  }
}
```

---

## 📚 Sources et Standards

- **Ultimate Pool / WEPF** : World Eightball Pool Federation
- **Pool US / WPA** : World Pool-Billiard Association
- **Snooker / WPBSA** : World Professional Billiards and Snooker Association
- **Billes Aramith** : Standards Pro-Cup et Tournament
- **Drap Simonis** : 860 Tournament Blue (TV), 760 (Classic)

---

*Document maintenu à jour pour PoolStory v1.0*
