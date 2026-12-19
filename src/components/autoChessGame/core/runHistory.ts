import { AUGMENTS, SHOP_UNITS, STARTERS, type AugmentId, type ShopUnitId, type StarterId } from "./gameData";
import type { GameState } from "./gameTypes";
import { AUTOCHESS_VERSION } from "../version";
import { BOARD_SIZE } from "./engine/state";

export const HISTORY_KEY = "rift-line.history.v1";
export const HISTORY_LIMIT = 12;

export interface RunRecord {
  time: number;
  version: string;
  seed: number;
  enemySeed: number;
  round: number;
  victories: number;
  score: number;
  cleared: boolean;
  starter: StarterId;
  augments: AugmentId[];
  board: Array<{ id: ShopUnitId; star: number } | null>;
}

const shopIds = new Set<string>(SHOP_UNITS);
const validNumber = (value: unknown) => typeof value === "number" && Number.isSafeInteger(value) && value >= 0;

function isRunRecord(value: unknown): value is RunRecord {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<RunRecord>;
  return [entry.time, entry.seed, entry.enemySeed, entry.round, entry.victories, entry.score].every(validNumber)
    && Number.isFinite(new Date(entry.time!).getTime())
    && entry.round! > 0 && entry.victories! <= entry.round!
    && typeof entry.cleared === "boolean" && typeof entry.version === "string" && entry.version.length < 30
    && STARTERS.some(({ id }) => id === entry.starter)
    && Array.isArray(entry.augments) && entry.augments.every(key => AUGMENTS.some(({ id }) => id === key))
    && Array.isArray(entry.board) && entry.board.length === BOARD_SIZE
    && entry.board.every(unit => unit === null || (unit && shopIds.has(unit.id) && [1, 2, 3].includes(unit.star)));
}

export function readHistory(): RunRecord[] {
  try {
    const records: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(records) ? records.filter(isRunRecord).slice(0, HISTORY_LIMIT) : [];
  } catch {
    return [];
  }
}

export function recordRun(state: GameState) {
  if (state.phase !== "gameover" || !state.starter) return false;
  const record = {
    time: Date.now(),
    version: AUTOCHESS_VERSION,
    seed: state.seed,
    enemySeed: state.enemySeed,
    round: state.round,
    victories: state.victories,
    score: state.score,
    cleared: state.finalWon || state.endlessUnlocked,
    starter: state.starter,
    augments: state.augments,
    board: state.board.map(unit => unit && ({ id: unit.id, star: unit.star })),
  };
  try {
    if (!isRunRecord(record)) return false;
    localStorage.setItem(HISTORY_KEY, JSON.stringify([record, ...readHistory()].slice(0, HISTORY_LIMIT)));
    return true;
  } catch {
    return false;
  }
}
