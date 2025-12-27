/* =========================================================
   ULTIMATE POOL – INTERNATIONAL EIGHTBALL RULES
   ========================================================= */

/* -----------------------------
   TYPES DE BASE
------------------------------ */

export type BallGroup = "RED" | "YELLOW" | "BLACK";

export type PlayerId = string;

export const ShotResult = {
  LEGAL: "LEGAL",
  FOUL: "FOUL",
  LOSS_OF_TURN: "LOSS_OF_TURN",
  LOSS_OF_FRAME: "LOSS_OF_FRAME",
  WIN: "WIN"
} as const;

export type ShotResult = typeof ShotResult[keyof typeof ShotResult];

export const FoulType = {
  STANDARD: "STANDARD",
  LOSS_OF_FRAME: "LOSS_OF_FRAME",
  TIME_FOUL: "TIME_FOUL",
  UNSPORTING: "UNSPORTING"
} as const;

export type FoulType = typeof FoulType[keyof typeof FoulType];

/* -----------------------------
   CONFIGURATION TOURNOI
------------------------------ */

export interface UltimateTournamentOptions {
  alternateBreak: boolean;
  shotClockSeconds: number; // 45
  shotClockExtensionSeconds: number; // 15
  allowExtensionPerFrame: number; // 1
}

/* -----------------------------
   ÉTAT DE JEU
------------------------------ */

export interface UltimateGameState {
  currentPlayer: PlayerId;
  openTable: boolean;
  playerGroups: Record<PlayerId, BallGroup | null>;
  ballsOnTable: {
    red: number;
    yellow: number;
    black: boolean;
  };
  breakShot: boolean;
  shotClockRunning: boolean;
}

/* -----------------------------
   CONTEXTE DU COUP
------------------------------ */

export interface UltimateShotContext {
  firstBallHit?: BallGroup;
  pocketed: BallGroup[];
  cueBallPotted: boolean;
  ballOffTable: boolean;
  bandContact: boolean;
  doubleHit: boolean;
  pushShot: boolean;
  footOnFloor: boolean;
  timeExceeded: boolean;
  deliberateFoul: boolean;
}

/* =========================================================
   RÈGLES PRINCIPALES
========================================================= */

export const UltimateEightBallRules = {
  goal:
    "Empocher toutes les billes de son groupe puis la noire sur un coup séparé",

  isLegalShot(
    shot: UltimateShotContext,
    state: UltimateGameState
  ): boolean {
    if (shot.timeExceeded) return false;
    if (!shot.footOnFloor) return false;
    if (shot.doubleHit || shot.pushShot) return false;

    if (state.openTable) {
      return (
        shot.pocketed.length > 0 || shot.bandContact
      );
    }

    const group = state.playerGroups[state.currentPlayer];
    if (!group) return false;

    return (
      shot.firstBallHit === group &&
      (shot.pocketed.length > 0 || shot.bandContact)
    );
  },

  isWin(
    shot: UltimateShotContext,
    state: UltimateGameState
  ): boolean {
    const group = state.playerGroups[state.currentPlayer];
    if (!group) return false;

    return (
      group !== "BLACK" &&
      state.ballsOnTable[group.toLowerCase() as "red" | "yellow"] === 0 &&
      shot.pocketed.includes("BLACK")
    );
  }
};

/* =========================================================
   DÉTECTION DES FAUTES
========================================================= */

export function detectUltimateFoul(
  shot: UltimateShotContext,
  state: UltimateGameState
): FoulType | null {
  if (shot.timeExceeded) return FoulType.TIME_FOUL;

  if (
    shot.deliberateFoul ||
    (!state.openTable &&
      shot.firstBallHit !==
        state.playerGroups[state.currentPlayer])
  ) {
    return FoulType.LOSS_OF_FRAME;
  }

  if (
    shot.cueBallPotted ||
    shot.ballOffTable ||
    shot.doubleHit ||
    shot.pushShot ||
    !shot.footOnFloor
  ) {
    return FoulType.STANDARD;
  }

  return null;
}

/* =========================================================
   ATTRIBUTION DES GROUPES
========================================================= */

export function assignGroupIfOpen(
  shot: UltimateShotContext,
  state: UltimateGameState,
  player: PlayerId
): void {
  if (!state.openTable) return;

  if (shot.pocketed.includes("RED")) {
    state.playerGroups[player] = "RED";
    state.playerGroups[
      getOpponent(player, state)
    ] = "YELLOW";
    state.openTable = false;
  }

  if (shot.pocketed.includes("YELLOW")) {
    state.playerGroups[player] = "YELLOW";
    state.playerGroups[
      getOpponent(player, state)
    ] = "RED";
    state.openTable = false;
  }
}

/* =========================================================
   PERTE DE FRAME – NOIRE
========================================================= */

export function isBlackLossOfFrame(
  shot: UltimateShotContext,
  state: UltimateGameState
): boolean {
  const group = state.playerGroups[state.currentPlayer];
  if (!group) return false;

  const remaining =
    state.ballsOnTable[group.toLowerCase() as "red" | "yellow"];

  return (
    shot.pocketed.includes("BLACK") &&
    remaining > 0
  );
}

/* =========================================================
   UTILITAIRES
========================================================= */

function getOpponent(
  player: PlayerId,
  state: UltimateGameState
): PlayerId {
  return Object.keys(state.playerGroups).find(
    p => p !== player
  )!;
}
