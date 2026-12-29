import { requestRelativeMouse, usableMouseMotion } from '../../src/lib/relativeMouse';
import type { Game } from './game';

// A pending request, an intentional release and a denied request behave differently.
// In particular, Chrome can restore the cursor before it dispatches pointerlockchange.
export class Look {
  locked = false;
  private alt = new Set<string>();
  private focused = true;
  private serial = 0;
  private pending = 0;
  private releasing = false;
  private reacquire = false;
  private fallback = false;
  private dropped = 0;

  constructor(
    private g: Game,
    private canvas: () => HTMLElement,
    private pause: () => void,
  ) {
    document.addEventListener('pointerlockchange', () => this.change());
    document.addEventListener('pointerlockerror', () => this.denied(this.pending));
    window.addEventListener('blur', () => {
      this.focused = false;
      this.suspend();
    });
    window.addEventListener('focus', () => {
      this.focused = true;
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.suspend();
    });
  }

  get altHeld() {
    return this.alt.size > 0;
  }

  status() {
    return {
      locked: this.locked,
      altHeld: this.altHeld,
      pending: !!this.pending,
      releasing: this.releasing,
      fallback: this.fallback,
      dropped: this.dropped,
      sensitivity: this.g.save.sensitivity,
    };
  }

  private playing() {
    return this.g.mode === 'raid' || this.g.mode === 'house';
  }

  private wanted() {
    return this.playing() && !this.altHeld && this.focused && !document.hidden;
  }

  private suspend() {
    this.resetAlt();
    if (this.playing()) this.pause();
  }

  resetAlt() {
    this.alt.clear();
    this.reacquire = false;
  }

  key(e: KeyboardEvent) {
    if (e.code !== 'AltLeft' && e.code !== 'AltRight') return false;
    if (e.type === 'keydown') {
      e.preventDefault();
      this.alt.add(e.code);
      this.g.clearCombatInput();
      this.release();
    } else if (this.alt.delete(e.code)) {
      e.preventDefault();
      if (!this.altHeld) this.capture();
    }
    return true;
  }

  private denied(id: number) {
    if (!id || id !== this.pending) return;
    this.pending = 0;
    this.fallback = this.wanted() && !document.pointerLockElement;
  }

  capture() {
    if (!this.wanted()) return;
    if (this.releasing) {
      this.reacquire = true;
      return;
    }
    if (this.pending || this.locked || document.pointerLockElement) return;
    const canvas = this.canvas();
    if (typeof canvas.requestPointerLock !== 'function') {
      this.fallback = true;
      return;
    }
    this.fallback = false;
    this.serial++;
    const id = this.serial;
    this.pending = id;
    requestRelativeMouse(canvas, () => this.wanted()).catch(() => this.denied(id));
    // Some embedded browsers expose the old void API but send neither event.
    // A late grant will still follow the normal pointerlockchange path.
    if (this.pending === id) window.setTimeout(() => {
      if (this.pending !== id) return;
      if (document.pointerLockElement === canvas) this.change();
      else this.denied(id);
    }, 1500);
  }

  release() {
    this.reacquire = false;
    this.fallback = false;
    if (this.releasing) return;
    if (document.pointerLockElement === this.canvas()) {
      this.releasing = true;
      document.exitPointerLock();
    } else if (this.locked) this.releasing = true;
  }

  private change() {
    const previous = this.locked;
    this.locked = document.pointerLockElement === this.canvas();
    this.pending = 0;
    this.fallback = false;
    if (this.locked) {
      if (!this.wanted()) this.release();
      return;
    }
    const intentional = this.releasing;
    const retry = this.reacquire;
    this.releasing = false;
    this.reacquire = false;
    if (previous && !intentional && this.playing() && !this.altHeld) this.pause();
    else if (retry) this.capture();
  }

  move(e: MouseEvent) {
    if (!this.wanted() || this.pending || this.releasing) return;
    const owner = document.pointerLockElement;
    if (this.locked ? owner !== this.canvas() : !this.fallback || owner) return;
    const { movementX: x, movementY: y } = e;
    if (!usableMouseMotion(x, y)) {
      this.dropped++;
      return;
    }
    this.turn(x, y);
  }

  turn(x: number, y: number) {
    const { g } = this;
    const speed = g.save.sensitivity;
    if (g.lock < 0) g.yaw += x * 0.0026 * speed;
    // Match House.render's limits so reversing at the ceiling responds immediately.
    const house = g.mode === 'house';
    const low = house ? -0.23 : g.dream ? -0.91 : -0.48;
    g.pitch = Math.min(house ? 0.86 : 1.03, Math.max(low, g.pitch + y * 0.0023 * speed));
  }
}
