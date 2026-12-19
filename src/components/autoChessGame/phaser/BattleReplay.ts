import type { AutoChessEngineSnapshot } from "../core/engine/AutoChessEngine";
import type { BattleState } from "../core/gameTypes";
import { EngineBridge } from "./EngineBridge";

/** Independent combat simulation. It never attaches storage, emits audio or advances a run. */
export class BattleReplay {
  public readonly bridge: EngineBridge;

  public readonly duration: number;

  public readonly defeats: Array<{ time: number; side: "player" | "enemy"; name: string }>;

  public playing = true;

  public speed: 0.5 | 1 | 2 = 1;

  public onChange: (() => void) | null = null;

  /** Rewinding replaces the fighters. The scene drops old pointer handlers and textures on this change. */
  public generation = 0;

  private frame = 0;

  private remainder = 0;

  private readonly frames: number;

  constructor(private readonly start: AutoChessEngineSnapshot, battle: BattleState) {
    this.bridge = new EngineBridge(start.state.seed);
    this.frames = Math.max(1, Math.round(battle.elapsed * 60));
    this.duration = this.frames / 60;
    this.defeats = battle.eventLog.flatMap(event => (
      event.type === "defeat" && event.target ? [{
        time: Math.min(this.duration, Math.round(event.time * 60) / 60),
        side: event.target.team,
        name: event.target.name,
      }] : []
    ));
    this.reset();
  }

  public get time() {
    return this.frame / 60;
  }

  public get ended() {
    return this.frame >= this.frames || this.bridge.engine.state.phase !== "battle";
  }

  private reset() {
    const { engine } = this.bridge;
    engine.restoreSimulationSnapshot(this.start);
    engine.startBattle();
    this.bridge.inspectedFighterId = null;
    this.frame = 0;
    this.remainder = 0;
    this.generation++;
  }

  private advanceTo(frame: number) {
    const target = Math.max(0, Math.min(this.frames, frame));
    if (target < this.frame) this.reset();
    while (this.frame < target && !this.ended) {
      this.bridge.engine.update(1 / 60);
      this.frame++;
    }
    if (this.ended) this.playing = false;
  }

  public seek(seconds: number) {
    if (!Number.isFinite(seconds)) return;
    this.playing = false;
    this.remainder = 0;
    this.advanceTo(Math.round(seconds * 60));
    this.onChange?.();
  }

  public toggle() {
    if (this.ended) this.reset();
    this.playing = !this.playing;
    this.onChange?.();
  }

  public cycleSpeed() {
    this.speed = this.speed === 1 ? 2 : this.speed === 2 ? 0.5 : 1;
    this.onChange?.();
  }

  public tick(delta: number) {
    if (!this.playing || !Number.isFinite(delta) || delta <= 0) return;
    const previous = this.frame;
    this.remainder += Math.min(delta, 0.1) * this.speed * 60;
    const steps = Math.floor(this.remainder + 1e-9);
    this.remainder -= steps;
    this.advanceTo(this.frame + steps);
    // Only the lightweight transport needs React updates. Phaser still draws each frame.
    if (this.ended || Math.floor(this.frame / 4) !== Math.floor(previous / 4)) this.onChange?.();
  }

  public summary() {
    const { battle } = this.bridge.engine.state;
    return {
      time: this.time,
      duration: this.duration,
      playing: this.playing,
      speed: this.speed,
      ended: this.ended,
      playerAlive: battle?.player.filter(unit => unit.alive).length,
      enemyAlive: battle?.enemy.filter(unit => unit.alive).length,
    };
  }
}
