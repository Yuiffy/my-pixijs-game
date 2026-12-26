import * as T from 'three';
import type { House } from './house';
import { floorY } from './loft';
import { names } from './entity';
import { clamp } from './world';
import { addPrint } from './home-album';
import { stories } from './home-stories';
import { exportPrint } from './home-keepsake';

const sizes = [
  [1920, 1080],
  [1440, 1440],
  [1280, 1600],
];
const film = [
  ['原色', 'none'],
  ['暖糖', 'sepia(.23) saturate(1.17) brightness(1.08) contrast(.97)'],
  ['晴川', 'hue-rotate(7deg) saturate(.88) brightness(1.14) contrast(.94)'],
  ['银盐', 'grayscale(1) contrast(1.18) brightness(1.08)'],
];
const $ = (id: string) => document.getElementById(id)!;
const option = (key: string, label: string) => `<button data-shot="${key}">${label}</button>`;
const modes = (key: string, labels: string[]) => labels.map((x, i) => option(key + i, x)).join('');
type Drag = { id: number; pan: boolean; x: number; y: number; left: number; top: number };

// The live scene supplies a single frozen frame. Move a clone of its actual
// lens, preserving the character camera and the timing of the interaction.
export class HomeStudio {
  private camera: T.PerspectiveCamera;
  private center = new T.Vector3();
  private radius: number;
  private azimuth: number;
  private tilt: number;
  private turn = 0;
  private pitch = 0;
  private shift = 0;
  private lift = 0;
  private zoom = 1;
  private crop = 0;
  private look = 0;
  private grid = false;
  private clean = false;
  private card = false;
  private title: string;
  private stamp: string;
  private drag?: Drag;
  private dirty = true;
  private width = 0;
  private height = 0;
  private pending = false;
  private signed = 0;
  private output = document.createElement('canvas');
  private preview = document.createElement('canvas');
  constructor(private h: House) {
    const date = h.together.active;
    const p = date && !date.onFoot ? date.plan.center : h.player;
    const companion = date?.worker || h.companion;
    const when = new Date();
    this.stamp = [
      when.getFullYear(),
      String(when.getMonth() + 1).padStart(2, '0'),
      String(when.getDate()).padStart(2, '0'),
    ].join(' . ');
    const who = companion ? names[companion.actor.role] : '';
    const activity = date && !date.onFoot ? stories[date.plan.key][0] : h.zone();
    this.title = who ? `${who} · ${activity}` : activity;
    this.camera = h.camera.clone();
    const cam = this.camera;
    const axis = cam.getWorldDirection(new T.Vector3());
    const subject = new T.Vector3(p.x, floorY(p.x) + 1.184, p.z);
    this.radius = clamp(subject.sub(cam.position).dot(axis), 0.857, 4.714);
    this.center.copy(cam.position).addScaledVector(axis, this.radius);
    this.azimuth = Math.atan2(-axis.x, -axis.z);
    this.tilt = Math.asin(-axis.y);
  }
  open(root: HTMLElement) {
    root.innerHTML = `<div class="homeStudio">
     <header><div><small>1207</small><b>宅家相机</b><span>${this.title}</span></div><div>${option('reset', '重置镜头')}${option('exit', '返回\u3000Esc')}</div></header>
     <div class="photoStage"><div id="finder"><div id="gLines"></div></div></div>
     <aside><div id="shotInfo" role="status" aria-live="polite"></div><span>左键环绕\u3000右键平移\u3000滚轮调焦</span></aside>
     <footer><div><div>${modes('crop', ['16 ∶ 9', '1 ∶ 1', '4 ∶ 5'])}</div><div>${modes(
       'film',
       film.map((f) => f[0]),
     )}</div></div>
     <div><div>${option('grid', '网格')}${option('clean', '隐去旁人')}${option('card', '纪念卡')}</div></div>
     <div>${option('keep', '存相簿')}${option('take', '<i></i>拍照下载\u3000P')}</div></footer>
     </div>`;
    this.preview.id = 'shotPreview';
    $('finder').prepend(this.preview);
    this.refresh();
    this.render();
  }
  private refresh() {
    for (const el of document.querySelectorAll<HTMLElement>('[data-shot]')) {
      const key = el.dataset.shot!;
      const current =
        key === 'grid'
          ? this.grid
          : key === 'clean'
            ? this.clean
            : key === 'card'
              ? this.card
              : key === `film${this.look}` || key === `crop${this.crop}`;
      el.setAttribute('aria-pressed', String(current));
    }
    $('gLines').hidden = !this.grid;
    this.dirty = true;
  }
  private message(line: string) {
    this.signed = performance.now();
    $('shotInfo').textContent = line;
  }
  action(k: string) {
    if (k === 'exit') return 'exit';
    if (k === 'take' || k === 'keep') {
      this.capture(k === 'take');
      return;
    }
    if (k === 'reset') {
      this.turn = 0;
      this.pitch = 0;
      this.shift = 0;
      this.lift = 0;
      this.zoom = 1;
    }
    if (k === 'grid') this.grid = !this.grid;
    if (k === 'clean') this.clean = !this.clean;
    if (k === 'card') this.card = !this.card;
    if (/^crop[012]$/.test(k)) this.crop = Number(k.slice(4));
    if (/^film[0-3]$/.test(k)) this.look = Number(k.slice(4));
    this.refresh();
  }
  wheel(delta: number) {
    this.zoom = clamp(this.zoom * Math.exp(-clamp(delta, -260, 260) * 0.00154), 0.806, 2.891);
    this.dirty = true;
  }
  pointer(e: PointerEvent) {
    if (e.type === 'pointerdown') {
      if (!(e.target as HTMLElement).closest('#finder') || e.button === 1) return;
      const pan = e.button === 2 || e.shiftKey;
      this.drag = {
        id: e.pointerId,
        pan,
        x: e.clientX,
        y: e.clientY,
        left: pan ? this.shift : this.turn,
        top: pan ? this.lift : this.pitch,
      };
      $('finder').setPointerCapture(e.pointerId);
      return;
    }
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    if (e.type !== 'pointermove') {
      this.drag = undefined;
      return;
    }
    const dx = (e.clientX - d.x) / this.preview.clientWidth;
    const dy = (e.clientY - d.y) / this.preview.clientHeight;
    if (d.pan) {
      this.shift = clamp(d.left - dx, -0.48, 0.48);
      this.lift = clamp(d.top - dy, -0.44, 0.44);
    } else {
      this.turn = d.left + (dx * 4.62) / this.zoom;
      this.pitch = clamp(d.top - (dy * 2.17) / this.zoom, -0.319 - this.tilt, 1.024 - this.tilt);
    }
    this.dirty = true;
  }
  private aim(width: number, height: number, w: number, h: number) {
    const a = this.azimuth + this.turn;
    const t = this.tilt + this.pitch;
    const ray = new T.Vector3(Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t));
    const cam = this.camera;
    const c = this.center;
    let reach = this.radius;
    if (this.turn || this.pitch) {
      const point = new T.Vector3();
      for (let r = 0.682; r <= this.radius + 0.072; r += 0.072) {
        point.copy(c).addScaledVector(ray, Math.min(r, this.radius));
        const { x, z } = point;
        const y = point.y - floorY(x);
        if (y < 0.19 || y > 3.58 || !this.h.free(x, z, y, 0.134)) {
          reach = Math.min(this.radius, Math.max(0.58, r - 0.083));
          break;
        }
      }
    }
    cam.position.copy(c).addScaledVector(ray, reach);
    cam.lookAt(c);
    cam.zoom = this.zoom * (h / height);
    cam.setViewOffset(width, height, this.shift * w, this.lift * h, width, height);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
  private expose(canvas: HTMLCanvasElement, full: boolean) {
    const { h } = this;
    const { renderer } = h.view;
    const [w, d] = sizes[this.crop];
    const target = w / d;
    const chip = renderer.domElement;
    const start = renderer.getSize(new T.Vector2());
    const pixel = renderer.getPixelRatio();
    const concealed: T.Object3D[] = [];
    const hide = (o: T.Object3D) => {
      if (o.visible) {
        o.visible = false;
        concealed.push(o);
      }
    };
    try {
      if (full) renderer.setSize((w + 0.01) / pixel, (d + 0.01) / pixel, false);
      const { width } = chip;
        const { height } = chip;
      const ch = Math.min(height, width / target);
        const cw = ch * target;
      this.aim(width, height, cw, ch);
      hide(h.landingRing);
      if (this.clean) for (const actor of h.staff.values()) {
          if (actor === h.together.active?.worker || actor === h.companion) continue;
          hide(actor.puppet.root);
          hide(actor.puppet.shadow);
        }
      h.draw(this.camera, true);
      const widthOut = full ? w : Math.round(cw);
      const heightOut = full ? d : Math.round(ch);
      if (canvas.width !== widthOut) canvas.width = widthOut;
      if (canvas.height !== heightOut) canvas.height = heightOut;
      const ctx = canvas.getContext('2d')!;
      const [, filter] = film[this.look];
      ctx.filter = filter;
      ctx.drawImage(chip, (width - cw) / 2, (height - ch) / 2, cw, ch, 0, 0, widthOut, heightOut);
      ctx.filter = 'none';
      if (this.card) {
        ctx.save();
        const unit = Math.min(widthOut, heightOut) / 100;
        const x = widthOut / unit;
        const y = heightOut / unit;
        ctx.scale(unit, unit);
        ctx.fillStyle = '#fff5df';
        ctx.fillRect(0, y - 7.3, x, 7.3);
        ctx.strokeStyle = '#fff5df';
        ctx.lineWidth = 3.5;
        ctx.strokeRect(0, 0, x, y);
        ctx.fillStyle = '#12463f';
        ctx.font = 'bold 2.9px Georgia,serif';
        ctx.fillText('1207', 3.3, y - 2.53);
        ctx.fillStyle = '#c87844';
        ctx.beginPath();
        ctx.arc(12.5, y - 3.59, 0.47, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#413a32';
        ctx.font = '600 2.48px "Microsoft YaHei", sans-serif';
        ctx.fillText(this.title, 15, y - 2.72, x - 48);
        ctx.textAlign = 'right';
        ctx.font = 'italic 2.42px Georgia,serif';
        ctx.fillText(`Liuzhou   /   ${this.stamp}`, x - 3.3, y - 2.72, 29);
        ctx.restore();
      }
    } finally {
      for (const obj of concealed) obj.visible = true;
      if (full) renderer.setSize(start.x, start.y, false);
    }
  }
  private capture(download: boolean) {
    if (this.pending) return;
    try {
      this.expose(this.output, true);
      const saved = addPrint(this.output, this.title);
      if (!download) {
        this.message(saved ? '已收入宅家相簿' : '本机保存失败');
        return;
      }
      this.pending = true;
      exportPrint(this.output, this.title, (ok) => {
        this.pending = false;
        if (this.preview.isConnected) this.message(saved ? (ok ? '已存相簿并下载原图' : '已存相簿') : ok ? '已下载原图' : '照片保存失败');
      });
    } catch {
      this.pending = false;
      this.message('暂时无法保存照片');
    }
  }
  render() {
    const current = this.preview.parentElement!;
    const area = current.parentElement!;
    if (this.dirty || area.clientWidth !== this.width || area.clientHeight !== this.height) {
      this.width = area.clientWidth;
      this.height = area.clientHeight;
      const [w, d] = sizes[this.crop];
      const scale = Math.min(this.width / w, this.height / d);
      current.style.width = `${Math.floor(w * scale)}px`;
      current.style.height = `${Math.floor(d * scale)}px`;
      this.expose(this.preview, false);
      this.dirty = false;
    }
    if (!this.signed || performance.now() - this.signed > 2700) {
      const [w, h] = sizes[this.crop];
      const info = `${w} × ${h}\u3000/\u3000${this.zoom.toFixed(2)} ×`;
      if ($('shotInfo').textContent !== info) $('shotInfo').textContent = info;
    }
  }
  text() {
    return {
      title: this.title,
      turn: this.turn,
      pitch: this.pitch,
      pan: [this.shift, this.lift],
      zoom: this.zoom,
      film: this.look,
      dimensions: sizes[this.crop],
      card: this.card,
      clean: this.clean,
    };
  }
}
