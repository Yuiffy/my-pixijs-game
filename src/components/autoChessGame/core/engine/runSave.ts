import { AUGMENTS, CAMPAIGN_ROUNDS, PLAYER_LEVELS, SHOP_UNITS, STARTERS, UNIT_DEFS } from "../gameData";
import type { AutoChessEngineSnapshot } from "./AutoChessEngine";
import { BENCH_SIZE, BOARD_SIZE, SHOP_SIZE, createInitialState } from "./state";

export const RUN_SAVE_KEY = "rift-line-active-run";
export const RUN_SAVE_SCHEMA = 1;
// Bump when gameplay state or deterministic replay semantics become incompatible.
export const RUN_SAVE_RULESET = 1;
const MAX_SAVE_LENGTH = 2_000_000;

export type RunStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type RunCheckpoint = {
  savedAt: number;
  resumeBattle: boolean;
  retiredRefund?: number;
  snapshot: AutoChessEngineSnapshot;
  /** Optional, read-only starting position for the result screen's replay. */
  replayStart?: AutoChessEngineSnapshot;
};
export type RunSaveInfo = {
  round: number;
  hp: number;
  phase: "preparation" | "result" | "augment" | "battle";
  savedAt: number;
};
export type RunSaveIssue = "invalid" | "incompatible" | "unavailable" | "conflict" | null;

const isRecord = (value: unknown): value is Record<string, unknown> => (
  Boolean(value) && typeof value === "object" && !Array.isArray(value)
);
const isNumber = (value: unknown): value is number => (
  typeof value === "number" && Number.isFinite(value) && value >= 0
);
const isInteger = (value: unknown): value is number => isNumber(value) && Number.isSafeInteger(value);
// 接受旧版存档中的悠亚，再在验证通过后移出己方并按完整合成份数退款。
const unitIds = new Set<string>([...SHOP_UNITS, "yua"]);
const starterIds = new Set<string>(STARTERS.map(({ id }) => id));
const augmentIds = new Set<string>(AUGMENTS.map(({ id }) => id));

// Detect incomplete or accidentally modified payloads before restoring engine state.
const checksum = (payload: string) => {
  let value = 2166136261;
  for (let index = 0; index < payload.length; index += 1) {
    value = (value * 31 + payload.charCodeAt(index)) % 4294967296;
  }
  return value;
};

const validCheckpoint = (value: unknown): value is RunCheckpoint => {
  if (!isRecord(value) || !isNumber(value.savedAt) || typeof value.resumeBattle !== "boolean") return false;
  const { snapshot } = value;
  if (!isRecord(snapshot) || !isRecord(snapshot.state)) return false;
  const { state } = snapshot;
  if (!["preparation", "result", "augment"].includes(String(state.phase))) return false;
  if (value.resumeBattle && state.phase !== "preparation") return false;
  if (!Object.entries(createInitialState(1, 0)).every(([key, initial]) => {
    if (!(key in state)) return false;
    if (typeof initial === "number") return isNumber(state[key]);
    if (typeof initial === "boolean") return typeof state[key] === "boolean";
    if (Array.isArray(initial)) return Array.isArray(state[key]);
    return true;
  })) return false;
  if (!isInteger(state.round) || state.round < 1 || state.maxRounds !== CAMPAIGN_ROUNDS) return false;
  if (state.round > CAMPAIGN_ROUNDS && !state.endlessUnlocked) return false;
  if (!PLAYER_LEVELS.includes(state.playerLevel as (typeof PLAYER_LEVELS)[number])) return false;
  if (typeof state.starter !== "string" || !starterIds.has(state.starter)) return false;
  if (!isInteger(snapshot.uid) || !isInteger(snapshot.randomState) || !isInteger(snapshot.shopRandomState)) return false;
  if (snapshot.randomState > 0xffffffff || snapshot.shopRandomState > 0xffffffff) return false;
  const cursors = snapshot.shopSequenceCounts;
  if (!isRecord(cursors) || !PLAYER_LEVELS.every(level => isInteger(cursors[level]))) return false;
  const uids = new Set<number>();
  const validSlots = (slots: unknown, size: number) => Array.isArray(slots) && slots.length === size && slots.every(unit => {
    if (unit === null) return true;
    if (!isRecord(unit) || typeof unit.id !== "string" || !unitIds.has(unit.id)) return false;
    if (!isInteger(unit.star) || ![1, 2, 3].includes(unit.star) || !isInteger(unit.uid) || unit.uid < 1 || unit.uid >= Number(snapshot.uid) || uids.has(unit.uid)) return false;
    uids.add(unit.uid);
    return true;
  });
  if (!validSlots(state.board, BOARD_SIZE) || !validSlots(state.bench, BENCH_SIZE)) return false;
  if (!Array.isArray(state.shop) || state.shop.length !== SHOP_SIZE || !state.shop.every(id => id === null || (typeof id === "string" && unitIds.has(id)))) return false;
  if (![state.augments, state.augmentChoices].every(ids => Array.isArray(ids) && ids.every(id => augmentIds.has(id)))) return false;
  if (!Array.isArray(state.augmentHistory) || !state.augmentHistory.every(entry => isRecord(entry) && isInteger(entry.round) && augmentIds.has(String(entry.id)))) return false;
  if (!Array.isArray(state.starterHistory) || !state.starterHistory.every(entry => isRecord(entry) && starterIds.has(String(entry.id)))) return false;
  if (!isRecord(state.runStats) || !Object.entries(state.runStats).every(([id, stats]) => (
    id in UNIT_DEFS && isRecord(stats) && stats.unitId === id
    && ["maxStar", "battles", "damageDealt", "healingDone", "shieldingDone", "damageTaken"].every(key => isNumber(stats[key]))
  ))) return false;
  if (state.phase === "augment" && ((state.augmentChoices as unknown[]).length < 1 || (state.augmentChoices as unknown[]).length > 3)) return false;
  if (state.phase !== "result") return state.battle === null && state.result === null && Number(state.hp) > 0;
  const { result, battle } = state;
  return isRecord(result) && typeof result.won === "boolean"
    && ["income", "bounty", "defeatedEnemies", "upgradeDiscount", "damage"].every(key => isNumber(result[key]))
    && typeof result.headline === "string" && typeof result.detail === "string"
    && isRecord(result.defeatedByStar)
    && isRecord(battle) && isNumber(battle.elapsed) && isNumber(battle.limit)
    && ["damage", "support", "taken"].includes(String(battle.rankingMetric))
    && [battle.player, battle.enemy].every(fighters => Array.isArray(fighters) && fighters.every(fighter => (
      isRecord(fighter) && typeof fighter.unitId === "string" && fighter.unitId in UNIT_DEFS
      && typeof fighter.fid === "string" && typeof fighter.alive === "boolean"
      && ["hp", "maxHp", "damageDealt", "damageTaken", "healingDone", "shieldingDone"].every(key => isNumber(fighter[key]))
    )));
};

export const createRunCheckpoint = (
  snapshot: AutoChessEngineSnapshot,
  resumeBattle = false,
): RunCheckpoint => {
  const saved = structuredClone(snapshot);
  saved.state.selected = null;
  saved.state.toast = null;
  if (saved.state.battle) {
    // Preserve early defeat markers for the scrubber without storing the full combat trace.
    const log = saved.state.battle.eventLog;
    saved.state.battle.eventLog = [
      ...log.slice(0, -256).filter(event => event.type === "defeat").slice(-96),
      ...log.slice(-256),
    ];
    saved.state.battle.effects = [];
    saved.state.battle.projectiles = [];
    saved.state.battle.projectileVolley = [];
    saved.state.battle.pets = [];
    saved.state.battle.corpses = [];
    saved.state.battle.chronospheres = [];
    saved.state.battle.healingZones = [];
    saved.state.battle.controlZones = [];
  }
  return { savedAt: Date.now(), resumeBattle, snapshot: saved };
};

export const runSaveInfo = (save: RunCheckpoint | null): RunSaveInfo | null => save && ({
  round: save.snapshot.state.round,
  hp: save.snapshot.state.hp,
  phase: save.resumeBattle ? "battle" : save.snapshot.state.phase as RunSaveInfo["phase"],
  savedAt: save.savedAt,
});

export class RunSaveStore {
  public issue: RunSaveIssue = null;
  private lastSeen: string | null | undefined;

  constructor(private readonly storage: RunStorage) {}

  // Also check immediately before writes. The storage event can arrive late
  // when a background tab wakes up or a battle ends during a tab switch.
  public isCurrent() {
    if (this.issue === "conflict") return false;
    try {
      const current = this.storage.getItem(RUN_SAVE_KEY);
      if (this.lastSeen !== undefined && current !== this.lastSeen) {
        this.issue = "conflict";
        return false;
      }
      return true;
    } catch {
      this.issue = "unavailable";
      return false;
    }
  }

  public load(): RunCheckpoint | null {
    let serialized: string | null;
    try {
      serialized = this.storage.getItem(RUN_SAVE_KEY);
      this.lastSeen = serialized;
      this.issue = null;
    } catch {
      this.issue = "unavailable";
      return null;
    }
    try {
      if (!serialized) return null;
      if (serialized.length > MAX_SAVE_LENGTH) throw new Error("Save too large");
      const envelope = JSON.parse(serialized);
      if (envelope?.schema !== RUN_SAVE_SCHEMA || envelope.rules !== RUN_SAVE_RULESET) {
        this.issue = "incompatible";
        return null;
      }
      if (typeof envelope.payload !== "string" || checksum(envelope.payload) !== envelope.checksum) throw new Error("Invalid checksum");
      // Older builds counted a low-cap shield applied over a stronger one
      // as negative support. Recover only that statistic after checksum verification.
      const save: unknown = envelope.payload.includes('"shieldingDone":-')
        ? JSON.parse(envelope.payload, (key, value: unknown) => (key === "shieldingDone" && typeof value === "number" && Number.isFinite(value) && value < 0 ? 0 : value))
        : JSON.parse(envelope.payload);
      if (!validCheckpoint(save)) throw new Error("Invalid checkpoint");
      const { state } = save.snapshot;
      // A missing or damaged replay must never make the actual run unplayable.
      if (save.replayStart && !(
        state.phase === "result"
        && validCheckpoint({ savedAt: save.savedAt, resumeBattle: true, snapshot: save.replayStart })
        && save.replayStart.state.seed === state.seed
        && save.replayStart.state.enemySeed === state.enemySeed
        && save.replayStart.state.round === state.round
        && save.replayStart.state.board.some(Boolean)
      )) delete save.replayStart;
      let refund = 0;
      const retireYua = (slots: typeof state.board) => slots.map((unit) => {
        if (unit?.id !== "yua") return unit;
        refund += UNIT_DEFS.yua.cost * [0, 1, 3, 9][unit.star];
        return null;
      });
      state.board = retireYua(state.board);
      state.bench = retireYua(state.bench);
      state.shop = state.shop.map((id) => (id === "yua" ? null : id));
      state.gold += refund;
      if (refund > 0) {
        save.retiredRefund = refund;
        delete save.replayStart;
      }
      if (state.battle) {
        // Events are display metadata. Old or partial logs must not break
        // restoring the real result, archiving the trace or rendering the slider.
        state.battle.eventLog = Array.isArray(state.battle.eventLog)
          ? state.battle.eventLog.filter(event => (
            isRecord(event) && isInteger(event.id) && isNumber(event.time)
            && typeof event.type === "string" && typeof event.message === "string"
            && (event.type !== "defeat" || (event.target && typeof event.target.name === "string"
              && (event.target.team === "player" || event.target.team === "enemy")))
          )) : [];
        state.battle.player = state.battle.player.filter((fighter) => fighter.unitId !== "yua");
        [...state.battle.player, ...state.battle.enemy].forEach((fighter) => {
          fighter.mindControlTime ??= 0;
          fighter.mindControlSourceFid ??= null;
        });
      }
      this.issue = null;
      return save;
    } catch {
      this.issue = "invalid";
      return null;
    }
  }

  public write(save: RunCheckpoint): boolean {
    try {
      const payload = JSON.stringify(save);
      const serialized = JSON.stringify({ schema: RUN_SAVE_SCHEMA, rules: RUN_SAVE_RULESET, payload, checksum: checksum(payload) });
      if (serialized.length > MAX_SAVE_LENGTH && save.replayStart) {
        return this.write({ ...save, replayStart: undefined });
      }
      if (serialized.length > MAX_SAVE_LENGTH) throw new Error("Save too large");
      if (!this.isCurrent()) return false;
      this.storage.setItem(RUN_SAVE_KEY, serialized);
      this.lastSeen = serialized;
      this.issue = null;
      return true;
    } catch {
      if (save.replayStart) return this.write({ ...save, replayStart: undefined });
      this.issue = "unavailable";
      return false;
    }
  }

  public clear() {
    if (!this.isCurrent()) return;
    try {
      this.storage.removeItem(RUN_SAVE_KEY);
      this.lastSeen = null;
      this.issue = null;
    } catch {
      this.issue = "unavailable";
    }
  }
}
