import type { GameState, OwnedUnit } from "./gameTypes";

type Formation = Pick<GameState, "round" | "gold" | "board" | "bench">;
type FormationStep = { before: Formation; after: Formation; label: string };

const copyUnit = (unit: OwnedUnit | null) => (unit ? { ...unit } : null);
export const captureFormation = ({ board, bench, round, gold }: GameState): Formation => ({
  board: board.map(copyUnit),
  bench: bench.map(copyUnit),
  round,
  gold,
});

function matchesFormation(a: Formation, b: Formation) {
  const equal = (left: Formation["board"], right: Formation["board"]) => (
    left.length === right.length && left.every((unit, i) => (
      unit?.uid === right[i]?.uid && unit?.id === right[i]?.id && unit?.star === right[i]?.star
    ))
  );
  return a.round === b.round && a.gold === b.gold && equal(a.board, b.board) && equal(a.bench, b.bench);
}

/** Local manual edits only. Never restore a shop, random stream or battle. */
export class FormationHistory {
  private readonly steps: FormationStep[] = [];

  public get label() {
    return this.steps.at(-1)?.label ?? null;
  }

  public clear() {
    this.steps.length = 0;
  }

  public record(before: Formation, state: GameState, label: string) {
    if (matchesFormation(before, state)) return;
    this.steps.push({ before, after: captureFormation(state), label });
    if (this.steps.length > 12) this.steps.shift();
  }

  public undo(state: GameState) {
    const step = this.steps.pop();
    if (!step || state.phase !== "preparation" || !matchesFormation(step.after, state)) {
      this.clear();
      return false;
    }
    state.board = step.before.board;
    state.bench = step.before.bench;
    state.gold = step.before.gold;
    state.selected = null;
    state.toast = { text: `已撤销${step.label}。`, tone: "info", time: 2.8 };
    return true;
  }
}
