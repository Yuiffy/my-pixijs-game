import { signature, availableWeapon, coats, collections, cutters, frames, shirts, suits, looks, missingGear, neon, paired, parasol } from './loadout';
import { signatureFx, stepFlashes, type Flash } from './signature-fx';
import * as T from 'three';
import { paint } from './materials';
import { actor } from './entity';
import { point } from './world';
import { Puppet } from './actors';
import { type Save, weapons, specs } from './game';
import { arts } from './arts';
import { headshot } from './models';
import { weapon } from './weapon';
import { fold } from './signature-gear';
import { fittingStyles } from './fitting-style';

const icons = [
  '<circle fill="#d38847" cx="26" cy="29" r="19"/><circle fill="#ffbf6a" cx="25" cy="27" r="18"/><path fill="#b96736" d="M9 19q13-1 4 7l-5 2zm19 20q3-12 11-5l-5 6z"/><path fill="#ffdd74" stroke="#a65d24" d="M17 13l-1-10 7 5 4-6 3 6 7-3-3 10z"/>',
  '<g fill="#87524a"><circle cx="11" cy="17" r="6"/><circle cx="41" cy="17" r="6"/></g><circle fill="#cd997a" cx="26" cy="26" r="19"/><ellipse cx="26" cy="28" rx="16" ry="14" fill="#fff4d7"/><path fill="#734837" d="M22 28q4-6 8 0l-4 3z"/><path stroke="#f8919d" stroke-width="2" d="M13 29l1 3m2-3 1 3m18-3 1 3m2-3 1 3"/>',
  '<path fill="#4ebadd" d="M18 11q7-9 15-8l-2 8q15 4 15 18t-20 15T6 29q0-14 12-18"/><path fill="#fff7d9" d="M7 31q19-11 38 0Q43 44 26 44T7 31"/><path fill="#173957" d="M16 29h20q-10 13-20 0"/><path fill="#fff" d="M18 29h16l-3 4-3-4-2 4-3-4-2 4z"/>',
];
function head(n: number) {
  const y = n === 2 ? 21 : 24;
  return `<svg viewBox="0 0 52 48" aria-hidden="true">${icons[n]}<g fill="#3a2531"><circle cx="18" cy="${y}" r="2"/><circle cx="34" cy="${y}" r="2"/>${n === 2 ? '' : '<ellipse cx="26" cy="33" rx="1.5" ry="1.9"/>'}</g></svg>`;
}
const silhouettes = [
  '<path d="M7 3h18l-1 26h-6l-2-17-2 17H8z"/><path d="M7 7h18M11 7v2m10-2v2"/>',
  '<path d="M7 3h18l4 26H17L16 12l-1 17H3z"/><path d="M7 7h18M6 12h5v7H5m21-7h-5v7h6M4 26h11m2 0h11"/>',
  '<path d="M8 3h16l6 23q-14 4-28 0z"/><path d="M7 8h18m-12 0-4 19m7-19v20m3-20 4 19M4 22q12 3 24 0"/>',
];
function layout(s: Save, stored: boolean, wardrobe: boolean) {
  const body = frames.map((name, i) => `<button data-body="${i}">${name}</button>`).join('');
  const tops = shirts.map((name, i) => `<button data-shirt="${i}">${name}</button>`).join('');
  const styles = suits.map((name, i) => `<button data-suit="${i}"><svg aria-hidden="true" viewBox="0 0 32 32">${silhouettes[i]}</svg>${name}</button>`).join('');
  const heads = looks.map((name, i) => `<button data-look="${i}">${head(i)}${name}</button>`).join('');
  const need = missingGear(s);
  const note = need.length ? `霓虹还缺\u3000${need.map((n) => weapons[n]).join('、')}` : '三件已集齐 · 霓虹已解锁';
  const colors = coats
    .map(([name, color], i) => `<button data-coat="${i}" ${i === neon ? `class="neon" title="${note}" ${need.length ? 'data-locked' : ''}` : ''}><span style="background:${color}"></span>${name}</button>`)
    .join('');
  const special = collections
    .map(
      (
        { name, role, color },
        i,
      ) => `<button data-gear="${cutters + i}" ${availableWeapon(s, cutters + i) ? '' : 'data-locked'} style="--tag:${color}">
    <img draggable="false" src="${headshot(role)}" alt=""><span>${name}${availableWeapon(s, cutters + i) ? '' : ' · 预览'}<b>${weapons[cutters + i]}</b></span></button>`,
    )
    .join('');
  const street = weapons
    .slice(0, cutters)
    .map(
      (name, i) => `<button data-gear="${i}" ${availableWeapon(s, i) ? '' : 'data-locked title="从街区带回后可装备"'}>${name}${availableWeapon(s, i) ? '' : ' <span>预览</span>'}</button>`,
    )
    .join('');
  return `<style>${fittingStyles}</style>
    <div class="fitModel">
      <div class="fitHeader"><span>五星街\u3000 /\u3000 ${wardrobe ? '宿舍衣橱' : '个人战备'}</span><strong id="fitName"></strong></div>
      <div id="fitStage" aria-label="拖动旋转模型，双击复位" role="img"></div>
      <div class="fitControls"><div class="fitDrag">↔\u3000拖动旋转\u3000·\u3000双击复位</div>
        <button data-fit="body">全身</button>${wardrobe ? '' : '<button data-fit="plain" title="隐藏武器与背包">试衣</button>'}<button data-fit="walk" title="试穿走动，拖动查看侧面">试走</button><button data-fit="face">半身</button>${wardrobe ? '' : '<button data-fit="weapon"><span>武器</span>特写</button><button data-fit="demo"><span>▷\u3000</span>战技演示</button>'}
      </div>
    </div>
    <div class="fitRail${wardrobe ? ' fitWardrobe' : ''}">
      <div class="fitTitle"><b>主角换装</b><button data-fit="back" title="取消本次修改">返回<span class="keyboardHint">\u3000Esc</span></button></div>
      <div class="fitPicker">
        <div class="fitBody"><div class="fitLabel">体型</div><div class="fitList fitFrames">${body}</div></div>
        <div class="fitLabel">头套</div><div class="fitList fitLook">${heads}</div>
        <div class="fitBody"><div class="fitLabel">上装</div><div class="fitList fitFrames">${tops}</div></div>
        <div class="fitLabel">下装</div><div class="fitList fitSuit">${styles}</div>
        <div class="fitLabel">上装配色<span id="coatStatus">${note}</span></div><div class="fitList fitCoat">${colors}</div>
        <div class="fitWeapons" ${wardrobe ? 'hidden' : ''}>
        <div class="fitLabel">角色武器<span>先预览，带回后可装备</span></div><div class="fitList fitGear">${special}</div>
        <div class="fitLabel">街区武器<span>成功带回后可装备</span></div><div class="fitList fitStreet">${street}</div>
        <div id="fitInfo" aria-live="polite"></div>
        </div>
      </div>
      <div class="fitSave"><button data-fit="apply">${stored ? '保存搭配' : '本次使用'}\u3000↗</button></div>
    </div>`;
}

type Lens = 'plain' | 'walk' | 'body' | 'face' | 'weapon' | 'demo';
const pi = Math.PI;
const { clamp } = T.MathUtils;
const front = -0.39;

// On the turntable the figure walks in place. Sample the lowest vertices
// of each outsole once, so one shoe always touches the stand as it rolls
// from heel to toe. The cuts share the original shoes and vertex order.
function plantSoles(figure: Puppet) {
  let mesh: T.SkinnedMesh | undefined;
  figure.body.traverse((o) => {
    if (o instanceof T.SkinnedMesh && o.name !== 'Tailored') mesh = o;
  });
  const skin = mesh;
  if (!skin) return;
  const p = skin.geometry.attributes.position;
  const sole = Array<number>(20).fill(-1);
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) > 0.02) continue;
    const index = (p.getZ(i) < 0 ? 0 : 10) + clamp(Math.floor((p.getX(i) + 0.08) * 60), 0, 9);
    if (sole[index] === -1 || p.getY(i) < p.getY(sole[index])) sole[index] = i;
  }
  const v = new T.Vector3();
  return () => {
    figure.root.updateMatrixWorld(true);
    let y = Infinity;
    for (const i of sole) {
      if (i < 0) continue;
      skin.applyBoneTransform(i, v.fromBufferAttribute(p, i));
      y = Math.min(y, v.applyMatrix4(skin.matrixWorld).y);
    }
    if (Number.isFinite(y)) figure.root.position.y += 0.002 - y;
  };
}

// Use a separate actor rather than mutating the one currently paused at home.
export class FittingRoom {
  private scene = new T.Scene();
  private actor = actor('cookie', point(0, 0), 0);
  private figure: Puppet;
  private ground?: () => void;
  private camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 24);
  private stand = new T.Group();
  private item = new T.Group();
  private rim = new T.DirectionalLight(0xb3e9ff, 3.6);
  private accent = new T.MeshBasicMaterial({ color: 0x89ffdd });
  private backdrop = galleryWall();
  private viewport: HTMLElement;
  private show: Lens = 'body';
  private time = 0;
  private flashes: Flash[] = [];
  private elapsed = 0;
  private angle = front;
  private adjusted = false;
  private pitch = 0.1;
  private open = 1;
  private target = 1;
  private radius = 1;
  private look: number;
  private body: number;
  private shirt: number;
  private suit: number;
  private coat: number;
  private wearable: number;
  private equip: number;
  private sizes = [0, 0, 0, 0];
  private zoom = 1;
  private drag?: { id: number; x: number; y: number };

  constructor(
    private host: HTMLElement,
    private renderer: T.WebGLRenderer,
    private save: Save,
    stored: boolean,
    private wardrobe = false,
  ) {
    host.className = 'outfits';
    host.innerHTML = layout(save, stored, wardrobe);
    this.viewport = host.querySelector('#fitStage')!;
    this.look = save.guise;
    this.body = save.body;
    this.suit = save.suit;
    this.shirt = save.shirt;
    this.coat = save.jacket;
    this.wearable = save.jacket;
    this.actor.weapon = save.gear;
    this.equip = save.gear;
    this.figure = new Puppet(this.scene, 'cookie', false, save.painter);
    this.figure.bag!.visible = !wardrobe && save.showPack;
    this.figure.indoor = wardrobe;
    this.figure.star!.visible = !!save.dreams;
    const key = new T.DirectionalLight(0xfff0e2, 2.32);
    key.position.set(-2, 4, 4);
    this.rim.position.set(2, 3, -3);
    this.scene.add(this.camera, key, this.rim, new T.HemisphereLight(0xfffaff, 0xd7dbe7, 1.76), this.item, this.stand);
    this.scene.background = new T.Color('#0a1621');
    this.backdrop.position.z = -10;
    this.camera.add(this.backdrop);
    const base = new T.Mesh(
      new T.CylinderGeometry(0.844, 0.795, 0.081, 112),
      new T.MeshStandardMaterial({ color: 0x253b49, metalness: 0.37, roughness: 0.61 }),
    );
    base.position.y = -0.044;
    this.stand.add(base);
    for (const [r, y, thickness] of [
      [0.842, -0.022, 0.007],
      [0.75, 0, 0.0018],
      [0.65, 0, 0.002],
    ]) {
      const ring = new T.Mesh(new T.TorusGeometry(r, thickness, 6, 112), this.accent);
      ring.position.y = y;
      ring.rotation.x = pi / 2;
      this.stand.add(ring);
    }
    this.viewport.onpointerdown = (e) => {
      if (this.drag || e.button !== 0) return;
      this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      this.viewport.setPointerCapture(e.pointerId);
    };
    this.viewport.onpointermove = (e) => {
      const d = this.drag;
      if (d?.id !== e.pointerId) return;
      this.pitch = clamp(this.pitch + (e.clientY - d.y) * 0.006, -0.25, 0.42);
      this.turn((e.clientX - d.x) * 0.011);
      d.x = e.clientX;
      d.y = e.clientY;
    };
    this.viewport.onlostpointercapture = () => {
      this.drag = undefined;
    };
    this.viewport.ondblclick = () => {
      this.reset();
      this.refresh();
    };
    this.viewport.onwheel = (e) => {
      e.preventDefault();
      this.adjusted = true;
      this.zoom = clamp(this.zoom * Math.exp(-0.001 * e.deltaY), 0.74, 1.85);
      this.render(0);
    };
    this.reset();
    this.refresh();
  }
  turn(delta: number) {
    this.adjusted = true;
    this.angle += delta;
    this.render(0);
  }
  private reset() {
    this.adjusted = false;
    this.flashes = stepFlashes(this.flashes, Infinity);
    this.angle =
      this.show === 'weapon' ? (this.actor.weapon === parasol ? 0.54 : 0.27) : this.show === 'face' ? -0.13 : front;
    if (this.show === 'body' && this.actor.weapon !== cutters && !paired(this.actor.weapon)) this.angle = -0.07;
    if (this.show === 'walk') this.angle = -1.08;
    this.pitch = this.show === 'body' ? 0.113 : 0.051;
    this.open = 1;
    this.target = 1;
    this.zoom = 1;
    this.elapsed = 0;
    this.sizes[0] = 0;
  }
  private displayGear() {
    this.item.clear();
    const n = this.actor.weapon;
    for (const side of paired(n) ? [-1, 1] : [0]) {
      const shape = weapon(n);
      if (n === parasol) fold(shape, 1);
      const box = new T.Box3().setFromObject(shape);
      const center = box.getCenter(new T.Vector3());
      this.radius = box.getSize(new T.Vector3()).length() * 0.57;
      const grip = new T.Group();
      shape.position.copy(center).negate();
      grip.add(shape);
      grip.rotation.set(0, pi / 2, n === parasol ? 0.59 : 0.35, 'ZYX');
      grip.position.set(side * -0.11, side * 0.168, side * -0.063);
      this.item.add(grip);
    }
  }
  action(el: HTMLElement) {
    const b = el.closest<HTMLButtonElement>('button');
    if (!b || b.disabled) return;
    const { look, coat, gear, fit, body, suit, shirt } = b.dataset;
    if (fit === 'back') return 'exit';
    if (fit === 'apply') {
      Object.assign(this.save, { guise: this.look, body: this.body, suit: this.suit, shirt: this.shirt, jacket: this.wearable });
      if (!this.wardrobe) this.save.gear = this.equip;
      return 'apply';
    }
    if (this.wardrobe && (gear !== undefined || fit === 'weapon' || fit === 'demo')) return;
    const changedBody = body !== undefined || suit !== undefined || shirt !== undefined;
    if (look !== undefined || coat !== undefined || changedBody) {
      if (body !== undefined) this.body = Number(body);
      if (suit !== undefined) this.suit = Number(suit);
      if (shirt !== undefined) this.shirt = Number(shirt);
      if (look !== undefined) this.look = Number(look);
      if (coat !== undefined) {
        this.coat = Number(coat);
        if (this.coat !== neon || !missingGear(this.save).length) this.wearable = this.coat;
      }
      if ((changedBody && this.show !== 'walk') || this.show === 'weapon' || this.show === 'demo') {
        // Keep the comparison angle and zoom while swapping pieces in the same view.
        const view = changedBody && !this.wardrobe ? 'plain' : 'body';
        if (this.show !== view) {
          const keepPose = this.show === 'body' && view === 'plain' && this.adjusted;
          this.show = view;
          if (!keepPose) this.reset();
        }
      }
    } else if (gear !== undefined) {
      this.actor.weapon = Number(gear);
      if (availableWeapon(this.save, this.actor.weapon)) this.equip = this.actor.weapon;
      if (this.show === 'face' || this.show === 'plain' || this.show === 'walk') this.show = 'body';
      this.reset();
    } else if (fit === 'fold') {
      this.target = 1 - this.target;
    } else if (fit === 'plain' || fit === 'walk' || fit === 'body' || fit === 'face' || fit === 'weapon' || fit === 'demo') {
      this.show = fit;
      this.reset();
    } else return;
    this.refresh();
  }
  private refresh() {
    const n = this.actor.weapon;
    const art = arts[n];
    const lock = this.equip !== n;
    const collection = collections[n - cutters];
    this.figure.dress?.(this.look, this.coat, this.body, this.suit, this.shirt);
    const title = this.show === 'weapon' ? weapons[n] : this.show === 'demo' ? art.name : looks[this.look];
    this.host.querySelector('#fitName')!.textContent = title;
    this.host.style.setProperty('--fit', art.color);
    this.accent.color.set(art.color);
    this.rim.color.set(art.color).lerp(new T.Color(0xffffff), 0.52);
    const set = (key: string, value: string | number) => {
      this.host.querySelectorAll<HTMLButtonElement>(`[data-${key}]`).forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset[key] === String(value)));
      });
    };
    set('gear', n);
    set('look', this.look);
    set('coat', this.coat);
    set('body', this.body);
    set('suit', this.suit);
    set('shirt', this.shirt);
    set('fit', this.show);
    const info = this.host.querySelector('#fitInfo')!;
    const verb =
      n === parasol && this.show === 'weapon'
        ? `<button data-fit="fold">${this.target ? '收伞' : '撑伞'}</button>`
        : '';
    info.innerHTML = `<div>${verb}<b><kbd>C</kbd>\u3000${art.name}</b><span>${collection?.detail ?? weapons[n]}\u3000·\u3000轻击 ${specs[n][0]}</span></div>${art.tip}`;
    const lockedCoat = this.coat !== this.wearable;
    this.host.querySelector('#coatStatus')!.classList.toggle('trying', lockedCoat);
    const bar = this.host.querySelector('.fitSave')!;
    bar.querySelector('span')?.remove();
    if (this.wardrobe) {
      bar.insertAdjacentHTML('afterbegin', `<span>${lockedCoat ? '霓虹仅供预览' : frames[this.body]}<b>${suits[this.suit]} · ${coats[this.wearable][0]}</b></span>`);
    } else bar.insertAdjacentHTML(
      'afterbegin',
      `<span>${lock || lockedCoat ? '仅预览 · 仍装备' : '出击装备'} <b>${lockedCoat ? `${coats[this.wearable][0]} / ` : ''}${weapons[this.equip]}</b></span>`,
    );
    if (this.show === 'weapon' && this.item.userData.weapon !== n) {
      this.displayGear();
      this.item.userData.weapon = n;
    }
    this.render(0);
  }

  render(dt: number) {
    const { camera: cam, figure: f, actor: a, show } = this;
    this.time += dt;
    this.elapsed += dt;
    const gear = show === 'weapon';
    const demo = show === 'demo';
    const face = show === 'face';
    const walk = show === 'walk';
    const plain = show === 'plain' || walk || this.wardrobe;
    f.bag!.visible = !plain && this.save.showPack;
    f.indoor = plain;
    if (this.sizes[0] !== window.innerWidth || this.sizes[1] !== window.innerHeight) {
      const box = this.viewport.getBoundingClientRect();
      if (!box.width || !box.height) return;
      this.sizes = [
        window.innerWidth,
        window.innerHeight,
        box.width,
        box.height,
        box.left + box.width / 2,
        box.top + box.height / 2,
      ];
    }
    const [w, h, ww, hh, x, y] = this.sizes;
    const long = !plain && !paired(a.weapon) && a.weapon !== 0 && a.weapon !== 2;
    let width = face ? 1.19 : demo ? 3.92 : long ? 2.88 : 2.35;
    let height = face ? 0.754 : demo ? 2.5 : long ? 2.12 : 1.99;
    let center = face ? 1.31 : demo ? 0.92 : 0.8;
    this.item.visible = gear;
    this.stand.visible = !gear && !face;
    if (gear) {
      f.root.visible = false;
      f.shadow.visible = false;
      const r = a.weapon === parasol ? 1.186 : this.radius;
      width = 2.39 * r;
      height = (a.weapon === parasol ? 1.96 : paired(a.weapon) ? 1.91 : 1.68) * r;
      center = 0;
      this.item.rotation.y = this.angle;
      if (a.weapon === parasol) {
        this.open = T.MathUtils.lerp(this.open, this.target, 1 - Math.exp(-dt * 11));
        fold(this.item.children[0].children[0] as T.Group, this.open);
      }
    } else {
      const skill = arts[a.weapon];
      const phase = (this.elapsed * 0.66) % (skill.duration + 0.63);
      const playing = demo && phase < skill.duration;
      const previous = a.contact;
      a.act = playing ? 'art' : 'idle';
      a.elapsed = playing ? phase : 0;
      a.duration = playing ? skill.duration : 0;
      a.contact = playing ? skill.times.filter((t) => t <= phase).length : 0;
      a.landed = a.contact === skill.times.length;
      a.pace = walk ? 3.35 : 0;
      a.walk = walk ? 1.02 + 6.6 * this.elapsed : 0;
      a.yaw = pi - this.angle;
      f.yaw = a.yaw;
      f.update(a, this.time, dt);
      if (walk) {
        this.ground ??= plantSoles(f);
        this.ground?.();
      }
      this.flashes = stepFlashes(this.flashes, dt * 0.66);
      if (playing && signature(a.weapon) && a.contact > previous) {
        signatureFx(this.scene, this.flashes, a.weapon, a.contact - 1, a, a.yaw, true);
        this.flashes = stepFlashes(this.flashes, 0);
      }
      if (face || plain) {
        f.arm.visible = false;
        f.offhand.visible = false;
      }
    }
    const scale = Math.max(width / ww, height / hh) / this.zoom;
    cam.left = -x * scale;
    cam.right = (w - x) * scale;
    cam.top = y * scale;
    cam.bottom = (y - h) * scale;
    cam.updateProjectionMatrix();
    const size = Math.max(ww * 1.6, hh * 1.7) * scale;
    this.backdrop.scale.set(size, size, 1);
    cam.position.set(0, center + 5 * Math.sin(this.pitch), 5 * Math.cos(this.pitch));
    cam.lookAt(0, center, 0);
    this.renderer.render(this.scene, cam);
  }
  text() {
    return {
      look: this.look,
      body: this.body,
      suit: this.suit,
      shirt: this.shirt,
      wardrobe: this.wardrobe,
      coat: this.coat,
      wearable: this.wearable,
      weapon: this.actor.weapon,
      equipped: this.equip,
      view: this.show,
      stride: this.actor.walk,
      yaw: this.angle,
      act: this.actor.act,
      open: this.open,
      zoom: this.zoom,
    };
  }
  dispose() {
    this.flashes = stepFlashes(this.flashes, Infinity);
    this.figure.dispose();
    this.item.clear();
    this.stand.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        if (o.material !== this.accent) o.material.dispose();
      }
    });
    this.accent.dispose();
    this.backdrop.material.map?.dispose();
    this.backdrop.material.dispose();
    this.backdrop.geometry.dispose();
    this.scene.clear();
  }
}

function galleryWall() {
  const texture = paint(1024, 1024, (c, w, h) => {
    const x = w / 2;
    const y = h / 2;
    const light = c.createRadialGradient(x, y, 0, x, y, h * 0.5);
    light.addColorStop(0, '#415c6a');
    light.addColorStop(0.47, '#233c50');
    light.addColorStop(0.92, '#0a1621');
    c.fillStyle = light;
    c.fillRect(0, 0, w, h);
    c.translate(x, y);
    for (const r of [225, 238, 314]) {
      c.beginPath();
      c.arc(0, 0, r, 0, 2 * pi);
      c.strokeStyle = r === 225 ? '#add8ed32' : '#add8ed1a';
      c.stroke();
    }
    for (let i = 0; i < 120; i++) {
      c.rotate(pi / 60);
      c.fillStyle = i % 10 === 0 ? '#ffdb8c8a' : '#b1d9ee49';
      c.fillRect(-0.5, 227, 1, i % 10 === 0 ? 9 : 4);
    }
    c.fillStyle = '#c2ecf326';
    for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) if (i * i + j * j > 49) c.fillRect(i * 35, j * 35, 1.5, 1.5);
  });
  return new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: texture, depthWrite: false }));
}
