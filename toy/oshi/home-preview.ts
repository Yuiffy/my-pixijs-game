import * as T from 'three';
import type { Save } from './game';
import type { House } from './house';
import { themes } from './furnish';
import { floorY } from './loft';
import { flooring, wallcoverings } from './home-surfaces';
import { drapes, dimmers, skies, moods, palette } from './home-atmosphere';

const fields = {
  homeFloor: flooring,
  homeWall: wallcoverings,
  homeFinish: moods,
  homeSky: skies,
  homeShades: drapes,
  homeLight: dimmers,
  style: themes,
};
type Field = keyof typeof fields;
type Design = Pick<Save, Field>;
const read = ({ homeFloor, homeWall, homeFinish, homeSky, homeShades, homeLight, style }: Save): Design => ({
  homeFloor,
  homeWall,
  homeFinish,
  homeSky,
  homeShades,
  homeLight,
  style,
});
type Shot = [string, number, number, number, number, number, number];
function angles(s: Save): Shot[] {
  const shots: Shot[] = [
    ['进门', -2.21, 1.63, 4.11, 1.3, 1.3, -4.78],
    ['窗前', 0.3, 1.54, -2.92, -7, 1, -36],
    ['床边', -0.7, 1.64, -1.29, 4.59, 0.93, 2.58],
    ['厨房', 0.66, 1.6, 0.25, -2.97, 1.29, 4.65],
  ];
  if (s.room >= 1) shots.push(['工坊', -6.84, 1.76, 2.75, -11.84, 1.28, -3.77]);
  if (s.room >= 2) shots.push(['客厅', 6.55, 1.78, 1.33, 12.77, 1.22, -0.25]);
  if (s.homeTech.loft) shots.push(['楼上', 32.4, 1.59, 1.02, 36.76, 1.11, 5.4], ['窗边', 59, 1.61, -1.05, 62, 1.29, -7]);
  if (s.homeTech.balcony) shots.push(['阳台', 34, 1.51, -5.08, 37, 0.26, -13]);
  return shots;
}
const renderRow = (title: string, k: Field, v: Design, preview?: string[][]) => {
  const buttons = fields[k]
    .map((item, index) => {
      const swatch = preview
        ? `<b>${preview[index]
            .slice(1, 5)
            .map((c) => `<i style="background:${c}"></i>`)
            .join('')}</b>`
        : '';
      return `<button type="button" aria-pressed="${v[k] === index}" data-finish="${k}" data-index="${index}">${swatch}${item}</button>`;
    })
    .join('');
  return `<div class="swatches ${k}"><label>${title}</label>${buttons}</div>`;
};

// Keep the preview isolated. A production tick can save the real game even
// while the user has a swatch selected or cancels the editor.
export class Renovation {
  readonly views: Shot[];
  readonly preview: Design;
  private cam = new T.PerspectiveCamera(56, 1, 0.03, 420);
  private active = 0;
  private elapsed = 0;
  private spin = 0;
  private tilt = 0;
  private start?: number[];
  constructor(private house: House) {
    this.views = angles(house.g.save);
    this.preview = read(house.g.save);
  }
  html() {
    const d = this.preview;
    return `<div class="decorPreview">
    <div class="homeFinder"><span>柳江 · 1207</span>
     <div><button data-angle="-1" aria-label="上一视角">‹</button><b>${this.views[this.active][0]}</b><button data-angle="1" aria-label="下一视角">›</button></div>
     <small>拖动画面转头\u3000·\u3000← → 换视角</small></div>
    <div class="finishCard">
      <header><button data-revert>复原</button><h3>我的家装</h3></header>
      ${renderRow('配色', 'homeFinish', d, palette)}
      ${renderRow('地面', 'homeFloor', d)}
      ${renderRow('墙纸', 'homeWall', d)}
      ${renderRow('窗外', 'homeSky', d)}
      ${renderRow('窗帘', 'homeShades', d)}
      ${renderRow('照明', 'homeLight', d)}
      ${renderRow('灯色', 'style', d)}
      <div class="accept"><button id="cancelDesign">取消</button><button id="applyDesign">保存并返回</button></div>
    </div></div>`;
  }
  render(dt: number) {
    const h = this.house;
    this.elapsed += dt;
    const [, x, y, z, tx, ty, tz] = this.views[this.active];
    const floor = floorY(x);
    const c = this.cam;
    c.aspect = window.innerWidth / window.innerHeight;
    c.rotation.order = 'YXZ';
    c.position.set(x, y + floor, z);
    c.lookAt(tx, ty + floor, tz);
    c.rotation.y -= this.spin;
    c.rotation.x += this.tilt;
    c.setViewOffset(
      window.innerWidth,
      window.innerHeight,
      Math.min(window.innerWidth * 0.23, 193),
      0,
      window.innerWidth,
      window.innerHeight,
    );
    c.updateProjectionMatrix();
    h.world({ ...h.g.save, ...this.preview }, h.time + this.elapsed, h.occupied, x);
    const { visible } = h.puppet.root;
    const shadow = h.puppet.shadow.visible;
    h.puppet.root.visible = false;
    h.puppet.shadow.visible = false;
    c.updateMatrixWorld();
    h.draw(c);
    h.puppet.root.visible = visible;
    h.puppet.shadow.visible = shadow;
  }
  drag(e: PointerEvent) {
    if (e.type === 'pointerdown') {
      this.start = undefined;
      if (!(e.target as HTMLElement).closest('.finishCard,button')) this.start = [e.clientX, e.clientY, this.spin, this.tilt];
    } else if (e.type === 'pointermove' && this.start && e.buttons === 1) {
      this.spin = this.start[2] + (this.start[0] - e.clientX) * 0.0045;
      this.tilt = T.MathUtils.clamp(this.start[3] + (e.clientY - this.start[1]) * 0.0045, -0.75, 0.63);
    } else this.start = undefined;
  }
  shift(dir: number) {
    this.active = (this.active + dir + this.views.length) % this.views.length;
    this.tilt = 0;
    this.spin = 0;
  }
  handle(b: HTMLButtonElement) {
    const { finish, index, angle } = b.dataset;
    if (finish && Object.prototype.hasOwnProperty.call(fields, finish) && fields[finish as Field][Number(index)]) {
      this.preview[finish as Field] = Number(index);
    } else if (angle) this.shift(Number(angle));
    else if (b.hasAttribute('data-revert')) Object.assign(this.preview, read(this.house.g.save));
    else if (b.id === 'applyDesign') {
      Object.assign(this.house.g.save, this.preview);
      this.house.g.persist();
      return 'apply';
    } else if (b.id === 'cancelDesign') return 'cancel';
    return 'update';
  }
  text() {
    return { ...this.preview, view: this.views[this.active][0] };
  }
}
