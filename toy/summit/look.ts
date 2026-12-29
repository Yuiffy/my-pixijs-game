// eslint-disable-next-line import/no-relative-packages -- The two standalone games bundle the same in-repository mouse helper.
import { requestRelativeMouse, usableMouseMotion } from '../../src/lib/relativeMouse';

// A game action can start in the same gesture as a menu click or several
// seconds later when a room connection completes. Use relative movement when
// permitted and hover over the canvas while waiting for a new activation.
export class TrailLook {
  enabled = true;
  private mouse = window.matchMedia('(pointer:fine)').matches;
  private focused = document.hasFocus();
  private alt = new Set<string>();
  private running = false;
  private locked = false;
  private fallback = false;
  private releasing = false;
  private token = 0;
  private pending = 0;
  private view: HTMLElement;
  private active: () => boolean;
  private pause: () => void;

  constructor(
    view: HTMLElement,
    active: () => boolean,
    rotate: (dx: number, dy: number) => void,
    pause: () => void,
    clear: () => void,
  ) {
    this.view = view;
    this.active = active;
    this.pause = pause;
    document.addEventListener(
      'pointerdown',
      (e) => {
        this.mouse = e.pointerType === 'mouse';
        if (!this.mouse) {
          this.suspend();
        } else if (e.target === view && this.wanted()) {
          this.focused = true;
          this.sync(true);
        }
      },
      true,
    );
    document.addEventListener('pointerlockchange', () => this.changed());
    document.addEventListener('pointerlockerror', () => this.denied(this.pending));
    window.addEventListener('blur', () => {
      this.focused = false;
      this.alt.clear();
      this.suspend();
    });
    window.addEventListener('focus', () => {
      this.focused = true;
      this.sync();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.alt.clear();
        this.suspend();
      } else {
        this.focused = document.hasFocus();
        this.sync();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (!this.automatic || !this.active() || e.isComposing || !['AltLeft', 'AltRight'].includes(e.code)) return;
      e.preventDefault();
      if (!e.repeat) {
        this.alt.add(e.code);
        clear();
        this.suspend();
      }
    });
    window.addEventListener('keyup', (e) => {
      if (this.alt.delete(e.code)) {
        e.preventDefault();
        this.sync(true);
      }
    });
    document.addEventListener('mousemove', (e) => {
      if (!this.wanted() || !this.running || this.releasing) return;
      if (document.pointerLockElement !== view && (!this.fallback || document.pointerLockElement || e.target !== view)) return;
      if (usableMouseMotion(e.movementX, e.movementY) && (e.movementX || e.movementY)) rotate(e.movementX, e.movementY);
    });
  }
  get automatic() {
    return this.enabled && this.mouse;
  }
  get mode() {
    if (!this.automatic) return 'drag';
    if (this.alt.size) return 'alt';
    if (!this.running) return 'free';
    if (this.locked) return 'locked';
    return this.fallback ? 'hover' : 'pending';
  }
  private wanted() {
    return this.automatic && this.focused && !document.hidden && !this.alt.size && this.active();
  }
  sync(gesture = false) {
    if (!this.wanted()) {
      if (this.running || this.locked || this.pending) this.suspend();
      return;
    }
    if (this.running && !(gesture && this.fallback)) return;
    this.running = true;
    this.capture(gesture);
  }
  private capture(gesture: boolean) {
    if (this.pending || this.releasing || this.locked || document.pointerLockElement || !this.wanted()) return;
    if (!this.view.requestPointerLock || (!gesture && navigator.userActivation && !navigator.userActivation.isActive)) {
      this.fallback = true;
      return;
    }
    this.fallback = false;
    const id = ++this.token;
    this.pending = id;
    requestRelativeMouse(this.view, () => this.wanted() && this.running).catch(() => this.denied(id));
    // Older embedded browsers sometimes return void and fire neither event.
    window.setTimeout(() => {
      if (this.pending !== id) return;
      if (document.pointerLockElement === this.view) this.changed();
      else this.denied(id);
    }, 1000);
  }
  private denied(id: number) {
    if (!id || this.pending !== id) return;
    this.pending = 0;
    this.fallback = this.wanted() && this.running;
  }
  suspend() {
    this.running = false;
    this.fallback = false;
    if (document.pointerLockElement === this.view && !this.releasing) {
      this.releasing = true;
      document.exitPointerLock();
    }
  }
  private changed() {
    const previous = this.locked;
    this.pending = 0;
    this.locked = document.pointerLockElement === this.view;
    this.fallback = false;
    if (this.locked) {
      if (!this.wanted() || !this.running) this.suspend();
      return;
    }
    const deliberate = this.releasing;
    this.releasing = false;
    // Escape is normally consumed by Chrome without dispatching keydown.
    // Do not recapture until the player resumes from the menu.
    if (previous && !deliberate && this.running && this.wanted()) {
      this.running = false;
      this.pause();
    } else if (this.running && this.wanted()) this.capture(false);
  }
}
