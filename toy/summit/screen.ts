import * as T from 'three';
import { byId } from './icons';
import { Profile, cheap } from './profile';
import { region, clamp } from './island';
import { Session } from './session';
import { meadow } from './meadow';
import { Lens, voyage } from './world';

type Field = ReturnType<typeof voyage>;
export class Display {
  private gl: T.WebGLRenderer;
  private legacy = false;
  private instancing = true;
  private front = meadow();
  private field?: Field;
  private p: Profile;
  quality = 1;
  fps = 0;
  titleTime = 0;
  private drop = 0;
  private frames = 0;
  private period = 0;
  private stable = 0;

  private lastMode = false;
  private w = 0;
  private h = 0;
  constructor(p: Profile) {
    this.p = p;
    this.quality = p.quality ? p.quality - 1 : cheap() ? 1 : 2;
    const canvas = byId('landscape') as HTMLCanvasElement;
    this.gl = new T.WebGLRenderer({
      canvas,
      antialias: !cheap() || p.quality === 3,
      alpha: false,
      stencil: false,
      powerPreference: 'default',
    });
    this.gl.setPixelRatio(1);
    this.legacy = !this.gl.capabilities.isWebGL2;
    this.instancing = !this.legacy || !!this.gl.getContext().getExtension('ANGLE_instanced_arrays');
    if (!p.quality && this.legacy) {
      this.quality = 0;
    }
    this.gl.setClearColor(0x79c4df);
    this.size();
  }
  get info() {
    return {
      webgl: this.legacy ? 1 : 2,
      instancing: this.instancing,
      quality: this.quality,
      fps: this.fps,
      width: this.w,
      height: this.h,
      triangles: this.gl.info.render.triangles,
      calls: this.gl.info.render.calls,
      geometries: this.gl.info.memory.geometries,
      textures: this.gl.info.memory.textures,
    };
  }
  prepare() {
    if (!this.field) {
      this.field = voyage(((this.legacy || cheap()) && this.p.quality !== 3) || this.p.quality === 1, this.instancing);
    }
  }
  size() {
    const { innerWidth: w, innerHeight: h, devicePixelRatio: d } = window;
    const cap = [458000, 1016000, 2214000][this.quality];
    const ratio = Math.min(d || 1, [1, 1.46, 2][this.quality], Math.sqrt(cap / Math.max(1, w * h)));
    const rw = Math.max(1, Math.round(w * ratio));
    const rh = Math.max(1, Math.round(h * ratio));
    if (this.w !== rw || this.h !== rh) {
      this.w = rw;
      this.h = rh;
      this.gl.setSize(rw, rh, false);
    }
  }
  preset() {
    this.quality = this.p.quality ? this.p.quality - 1 : this.legacy ? 0 : cheap() ? 1 : 2;
    this.stable = 0;
    this.drop = 0;
    this.size();
  }
  performance(dt: number, play: boolean) {
    if (this.lastMode !== play) {
      this.drop = 0;
      this.lastMode = play;
      this.period = 0;
      this.frames = 0;
    }
    this.period += dt;
    this.frames++;
    if (this.period < 1.31) {
      return;
    }
    this.fps = Math.round(this.frames / this.period);
    this.period = 0;
    this.frames = 0;
    if (this.p.quality) {
      return;
    }
    if (this.fps > 49) {
      this.drop = 0;
      this.stable++;
      if (this.stable >= 8 && this.quality < (this.legacy || cheap() ? 1 : 2)) {
        this.quality++;
        this.stable = 0;
        this.size();
      }
    } else if (this.fps < 27) {
      this.stable = 0;
      this.drop++;
      if (this.drop >= 2 && this.quality > 0) {
        this.drop = 0;
        this.quality--;
        this.size();
      }
    } else {
      this.stable = 0;
      this.drop = 0;
    }
  }
  overBird(x: number, y: number) {
    return this.front.overBird(x, y);
  }
  pose() {
    this.front.preview(this.titleTime);
  }
  turn(dx: number) {
    this.front.turn(dx);
  }
  menu(dt: number, editing: boolean) {
    this.titleTime += dt * (this.p.less ? 0.23 : 1);
    this.front.draw(this.titleTime, dt, this.w / this.h, this.p, editing);
    this.gl.render(this.front.scene, this.front.camera);
  }
  world(s: Session, lens: Lens, dt: number, power: number) {
    this.prepare();
    const v = this.field!;
    v.draw(s, lens, dt, this.w / this.h, this.quality, this.p.less, power, this.p.tips);
    this.gl.render(v.scene, v.camera);
    return v;
  }
  snap(s: Session, lens: Lens, portrait: boolean, seaside = false) {
    const shot = portrait ? Object.assign(new Lens(), { yaw: seaside ? Math.PI : lens.yaw, portrait: true, seaside }) : lens;
    this.world(s, shot, 0, -1);
    const { w } = this;
    const { h } = this;
    const paper = document.createElement('canvas');
    const size = Math.min(w, h);
    const gap = Math.max(10, Math.round(size * 0.032));
    paper.width = w + 2 * gap;
    paper.height = h + gap * 5;
    const ctx = paper.getContext('2d')!;
    ctx.fillStyle = '#fff8df';
    ctx.fillRect(0, 0, paper.width, paper.height);
    ctx.drawImage(this.gl.domElement, gap, gap);
    ctx.fillStyle = '#295047';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(gap * 1.733)}px "PingFang SC","Microsoft YaHei",sans-serif`;
    ctx.fillText('山顶见！', gap * 1.31, h + 3.05 * gap);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#69795c';
    ctx.font = `700 ${Math.round(gap * 1.167)}px "PingFang SC","Microsoft YaHei",sans-serif`;
    ctx.fillText(
      seaside ? `${s.t.lit ? '山顶见过，海边又见' : '下山去海边开饭'}  ·  ${s.present.length} 人同行` :
        `${region(s.me.body.z)}  ·  ${s.present.length} 人同行  ·  ${Math.round(s.me.body.travel)} m`,
      w + gap * 0.8,
      h + 3.05 * gap,
    );
    return paper.toDataURL('image/jpeg', 0.955);
  }
}
interface Area {
  safeArea?: { top: number; left: number; right: number; bottom: number };
}
type Toy = { getContainerState: () => Promise<Area>; onContainerChange: (f: (a: Area) => void) => void };
export function safeArea() {
  if (!SUMMIT_BOX) {
    return;
  }
  const query = new URLSearchParams(window.location.search);
  const mock = query.get('preview') === '1' && query.get('mobile') === '1';
  const apply = ({ safeArea: s }: Area) => {
    document.documentElement.classList.add('box');
    const css = document.documentElement.style;
    const inset = (k: string, n: number) => css.setProperty(`--${k}`, `calc(var(--gap) + ${clamp(n, 0, 200)}px)`);
    const top = Math.max(mock ? 94 : 0, s?.top || 0);
    document.documentElement.classList.toggle('tallBar', top > 40);
    inset('up', top);
    inset('left', s?.left || 0);
    inset('right', s?.right || 0);
    inset('bottom', Math.max(mock ? 68 : 0, s?.bottom || 0));
  };
  // The web SDK exposes both methods, but may throw synchronously for a
  // mobile-only capability. Keep the WebGL startup independent of both.
  let registered: Toy | undefined;
  let revision = 0;
  const refresh = () => {
    const sdk = (window as Window & { toy?: Toy }).toy;
    if (!sdk) return;
    // A slow read during rotation must not overwrite a newer inset event.
    const requested = ++revision;
    Promise.resolve()
      .then(() => sdk.getContainerState())
      .then((state) => {
        if (requested === revision) apply(state);
      })
      .catch(() => {});
    if (registered !== sdk) {
      registered = sdk;
      Promise.resolve()
        .then(() => sdk.onContainerChange?.((state) => {
          revision++;
          apply(state);
        }))
        .catch(() => {});
    }
  };
  apply({});
  byId('bridge')?.addEventListener('load', refresh, { once: true });
  window.addEventListener('resize', refresh);
  refresh();
}
