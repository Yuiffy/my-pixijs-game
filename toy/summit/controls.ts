import { clamp } from './island';
import { TrailLook } from './look';
import { Input } from './walk';
import type { Lens } from './world';

const keys: Record<string, string> = {
  KeyE: 'use',
  KeyR: 'tool',
  KeyQ: 'throw',
  KeyX: 'give',
  Space: 'jump',
  KeyF: 'full',
  KeyV: 'eye',
  KeyC: 'point',
  KeyZ: 'wave',
  KeyT: 'chat',
  Enter: 'chat',
  KeyH: 'horn',
  KeyG: 'follow',
  KeyB: 'emote',
  Tab: 'team',
  KeyM: 'menu',
  KeyP: 'photo',
  KeyJ: 'book',
  Slash: 'help',
  KeyL: 'look',
  Digit1: 'flare',
  Digit2: 'horn',
};
interface Finger {
  id: number;
  x: number;
  y: number;
}
const directions = [
  'KeyW',
  'KeyS',
  'KeyA',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
];
const capture = (el: Element, e: PointerEvent) => {
  if (el.hasPointerCapture(e.pointerId)) {
    return;
  }
  if (el.isConnected && e.isTrusted) {
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* Lost contact during a viewport change. */
    }
  }
};
// A secondary finger never produces a native click on several browsers. Treat a
// tap as one release over the pressed button and suppress the compatibility click.
function touchButtons() {
  const pending = new Map<number, { button: HTMLButtonElement; x: number; y: number }>();
  let recent: { x: number; y: number; time: number } | undefined;
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType !== 'touch' || !(e.target instanceof Element)) {
        return;
      }
      const button = e.target.closest<HTMLButtonElement>('button[data-do],button[type="submit"]');
      if (button && !button.disabled) {
        pending.set(e.pointerId, { button, x: e.clientX, y: e.clientY });
      }
    },
    true,
  );
  document.addEventListener(
    'pointermove',
    (e) => {
      const q = pending.get(e.pointerId);
      if (q && Math.hypot(q.x - e.clientX, q.y - e.clientY) > 14) {
        pending.delete(e.pointerId);
      }
    },
    true,
  );
  document.addEventListener('pointercancel', (e) => pending.delete(e.pointerId), true);
  document.addEventListener(
    'pointerup',
    (e) => {
      const q = pending.get(e.pointerId);
      if (!q) {
        return;
      }
      pending.delete(e.pointerId);
      if (!q.button.isConnected || q.button.disabled) {
        return;
      }
      const at = document.elementFromPoint(e.clientX, e.clientY);
      if (!at || !q.button.contains(at)) {
        return;
      }
      recent = { x: e.clientX, y: e.clientY, time: performance.now() };
      q.button.click();
    },
    true,
  );
  document.addEventListener(
    'click',
    (e) => {
      if (
        e.detail &&
        recent &&
        performance.now() - recent.time < 530 &&
        Math.hypot(recent.x - e.clientX, recent.y - e.clientY) < 28
      ) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    true,
  );
  window.addEventListener('blur', () => pending.clear());
}
export class Hands {
  readonly mouse: TrailLook;
  private held = new Set<string>();
  private pressed = new Set<string>();
  private look?: Finger;
  private stick?: Finger;
  private pinch?: Finger;
  private touchJump = -1;
  private touchThrow = -1;
  private jump = false;
  private strength = -1;
  private dx = 0;
  private dy = 0;
  private drag = 0;
  speed = 1;
  invert = 1;
  private handle: (name: string, amount?: number) => void;
  private pad = document.getElementById('joystick')!;
  private knob = document.getElementById('knob')!;
  private throwBtn = document.getElementById('throw')!;
  private jumpBtn = document.getElementById('jump')!;
  private active: () => boolean;
  constructor(
    lens: Lens,
    onCommand: (name: string, amount?: number) => void,
    active: () => boolean,
    unlock: () => void,
    preview: (x: number, y: number) => void,
  ) {
    touchButtons();
    this.handle = onCommand;
    this.active = active;
    const view = document.getElementById('landscape')!;
    this.mouse = new TrailLook(
      view,
      active,
      (x, y) => {
        const rate = (this.speed * 2.73) / clamp(Math.min(window.innerWidth, window.innerHeight), 340, 900);
        lens.look(x * rate, y * rate * this.invert * 0.789);
      },
      () => onCommand('menu'),
      () => this.clear(),
    );
    document.addEventListener('contextmenu', (e) => {
      if (!this.typing(e.target)) {
        e.preventDefault();
      }
    });
    document.addEventListener('pointerdown', unlock, { capture: true });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !e.isComposing) {
        e.preventDefault();
        if (!e.repeat) {
          onCommand('escape');
        }
        return;
      }
      if (this.typing(e.target) || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) {
        return;
      }
      if (!e.repeat) {
        unlock();
      }
      if (!active()) {
        if (e.code === 'KeyF' && !e.repeat) {
          onCommand('full');
        }
        return;
      }
      const { code } = e;
      const name = keys[code];
      if (!name && !directions.includes(code)) {
        return;
      }
      e.preventDefault();
      if (e.repeat) {
        return;
      }
      this.held.add(code);
      if (directions.includes(code)) {
        this.pressed.add(code);
      }
      if (name === 'jump') {
        this.jump = true;
        this.jumpBtn.classList.add('down');
      } else if (name === 'throw') {
        this.startThrow();
      } else if (name) {
        onCommand(name);
      }
    });
    window.addEventListener('keyup', (e) => {
      this.held.delete(e.code);
      if (e.code === 'Space' && this.touchJump < 0) {
        this.jumpBtn.classList.remove('down');
      }
      if (e.code === 'KeyQ' && this.touchThrow < 0) {
        this.release();
      }
    });
    window.addEventListener('blur', () => this.clear());
    document.addEventListener('visibilitychange', () => this.clear());
    window.addEventListener('resize', () => this.clear());
    view.addEventListener(
      'wheel',
      (e) => {
        if (!this.active()) {
          return;
        }
        e.preventDefault();
        lens.scroll(Math.exp(clamp(e.deltaY, -180, 180) * 0.00116));
      },
      { passive: false },
    );
    const begin = (e: PointerEvent, onPad = false) => {
      const touch = e.pointerType !== 'mouse';
      if (!touch && e.button !== 0 && e.button !== 2) {
        return;
      }
      if (!this.active() && document.body.dataset.screen !== 'title') {
        return;
      }
      if (!touch && this.active() && this.mouse.automatic && !onPad) return;
      capture(e.currentTarget as Element, e);
      const q = { id: e.pointerId, x: e.clientX, y: e.clientY };
      if (
        this.active() &&
        !this.stick &&
        (onPad || (touch && e.clientX < window.innerWidth * 0.43 && e.clientY > window.innerHeight * 0.32))
      ) {
        document.body.classList.add('touch');
        this.stick = q;
        this.pad.classList.add('engaged');
        this.pad.style.left = `${q.x}px`;
        this.pad.style.top = `${q.y}px`;
      } else if (!this.look) {
        this.look = q;
        this.drag = 0;
      } else if (touch && !this.pinch) {
        this.pinch = q;
      }
    };
    this.pad.addEventListener('pointerdown', (e) => begin(e, true));
    view.addEventListener('pointerdown', (e) => begin(e));
    document.addEventListener('pointermove', (e) => {
      const x = e.clientX;
      const y = e.clientY;
      const id = e.pointerId;
      if (id === this.stick?.id) {
        const d = Math.max(32, this.pad.offsetWidth * 0.34);
        const dx = x - this.stick.x;
        const dy = y - this.stick.y;
        const radius = Math.hypot(dx, dy);
        const k = radius < 4 ? 0 : 1 / Math.max(radius, d);
        this.dx = dx * k;
        this.dy = -dy * k;
        this.knob.style.transform = `translate(${this.dx * d}px,${-this.dy * d}px)`;
      } else if (this.pinch && this.look && (this.pinch.id === id || this.look.id === id)) {
        const f = this.pinch.id === id ? this.pinch : this.look;
        const a = () => Math.hypot(this.pinch!.x - this.look!.x, this.pinch!.y - this.look!.y);
        const size = a();
        f.x = x;
        f.y = y;
        lens.scroll(clamp(size / Math.max(2, a()), 0.78, 1.28));
      } else if (this.look?.id === id) {
        const dx = x - this.look.x;
        const dy = y - this.look.y;
        this.drag += Math.abs(dx) + Math.abs(dy);
        const touch = e.pointerType !== 'mouse';
        const speed =
          (this.speed * (touch ? 3.42 : 2.73)) / clamp(Math.min(window.innerWidth, window.innerHeight), 340, 900);
        if (this.active()) {
          // Mouse moves the gaze, touch drags the panorama.
          const sign = touch ? -1 : 1;
          lens.look(dx * speed * sign, dy * speed * this.invert * sign * 0.789);
        } else if (document.body.dataset.screen === 'title') {
          onCommand('turn', dx * 0.018);
        }
        this.look.x = x;
        this.look.y = y;
      }
    });
    for (const event of ['pointerup', 'pointercancel'] as const) {
      document.addEventListener(event, (e) => {
        if (this.look?.id === e.pointerId) {
          if (event === 'pointerup' && this.drag < 6 && document.body.dataset.screen === 'title') {
            preview(e.clientX, e.clientY);
          }
          this.look = this.pinch;
          this.pinch = undefined;
        } else if (this.pinch?.id === e.pointerId) {
          this.pinch = undefined;
        }
        if (this.stick?.id === e.pointerId) {
          this.stopStick();
        }
        if (this.touchJump === e.pointerId) {
          this.touchJump = -1;
          this.jumpBtn.classList.remove('down');
        }
        if (this.touchThrow === e.pointerId) {
          this.touchThrow = -1;
          if (event === 'pointerup') {
            this.release();
          } else {
            this.stopThrow();
          }
        }
      });
    }
    this.jumpBtn.addEventListener('pointerdown', (e) => {
      if (!this.active()) {
        return;
      }
      e.preventDefault();
      capture(this.jumpBtn, e);
      this.jumpBtn.classList.add('down');
      this.touchJump = e.pointerId;
      this.jump = true;
    });
    this.throwBtn.addEventListener('pointerdown', (e) => {
      if (!this.active()) {
        return;
      }
      e.preventDefault();
      capture(this.throwBtn, e);
      this.touchThrow = e.pointerId;
      this.startThrow();
    });
  }
  private typing(e: EventTarget | null) {
    return e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement;
  }
  private stopStick() {
    this.stick = undefined;
    this.dx = 0;
    this.dy = 0;
    this.pad.style.left = '';
    this.pad.style.top = '';
    this.pad.classList.remove('engaged');
    this.knob.style.transform = '';
  }
  private startThrow() {
    this.strength = 0;
    this.throwBtn.classList.add('down');
  }
  private stopThrow() {
    this.strength = -1;
    this.throwBtn.classList.remove('down');
    this.throwBtn.style.removeProperty('--pressure');
  }
  private release() {
    if (this.strength >= 0 && this.active()) {
      this.handle('discard', this.power);
    }
    this.stopThrow();
  }
  clear() {
    this.held.clear();
    this.pressed.clear();
    this.stopStick();
    this.stopThrow();
    this.touchJump = -1;
    this.touchThrow = -1;
    this.jumpBtn.classList.remove('down');
    this.look = undefined;
    this.pinch = undefined;
    this.jump = false;
  }
  get power() {
    return this.strength < 0.19 ? -1 : clamp((this.strength - 0.19) / 0.86, 0.015, 1);
  }
  get steering() {
    return !!this.look;
  }
  sample(yaw: number): Input {
    if (this.strength >= 0) {
      this.strength += 1 / 60;
      this.throwBtn.style.setProperty('--pressure', `${Math.max(0, this.power) * 100}%`);
    }
    const down = (key: string, alt: string) => Number(this.held.has(key) || this.held.has(alt) || this.pressed.has(key) || this.pressed.has(alt));
    const x = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
    const z = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
    const rate = (down('ShiftLeft', 'ShiftRight') ? 1 : 0.645) / Math.max(1, Math.hypot(x, z));
    const dx = this.stick ? this.dx : x * rate;
    const dz = this.stick ? this.dy : z * rate;
    this.pressed.clear();
    const hop = this.jump;
    this.jump = false;
    const hold = this.touchJump !== -1 || this.held.has('Space');
    return [Math.sin(yaw) * dz + Math.cos(yaw) * dx, Math.cos(yaw) * dz - Math.sin(yaw) * dx, hop, hold];
  }
}
