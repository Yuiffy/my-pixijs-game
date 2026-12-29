import { detail } from './mobile-profile';
import * as T from 'three';
import type { House } from './house';
import { extraSeats, floorY, amenities } from './loft';
import { bounds, furnish, decor, type Furniture } from './furnish';
import { showCards } from './home-cards';
import { decorLimit, canTint, artId, swatches } from './home-catalogue';
import {
  planRoom as room,
  planCost as value,
  planKey,
  rememberSuite,
  suites,
  suiteCards,
  type Suite,
} from './home-suites';
import { clamp } from './world';

const zones = [
  { name: '单间', x: 0, w: 11, d: 10.8 },
  { name: '工坊', x: -10, w: 9, d: 10.8 },
  { name: '客厅', x: 10, w: 9, d: 10.8 },
  { name: '二楼', x: 25.5, w: 11, d: 14 },
];
const square = (n: number) => Math.round(4 * n) / 4;
const move = (model: T.Group, f: Furniture) => {
  model.position.set(f.x, 0.018 + floorY(f.x), f.z);
  model.rotation.y = (f.turn * Math.PI) / 2;
};
const clear = (g: T.Group) => {
  g.traverse((o) => {
    if (o instanceof T.InstancedMesh) o.dispose();
  });
  g.clear();
};
type Selection = { item: Furniture; moving: number; walls: number[][]; issue: string };
type Grab = { x: number; z: number; startX: number; startY: number; active: boolean };
type Edit = { before: Furniture[]; room: number };
const el = (name: string) => document.getElementById(name)!;
const button = (key: string, name: string) => `<button type="button" data-plan-action="${key}">${name}</button>`;

// A cutaway of the real apartment, not a separate model of the walls. The
// clipping slab lies strictly between the floor and the pendant lights.
// Transactions happen in an isolated draft while workshop production runs.
export class FloorPlan {
  private location = 0;
  private previous: Edit[] = [];
  private future: Edit[] = [];
  private items: Furniture[] = [];
  private camera = new T.OrthographicCamera();
  private models = new T.Group();
  private ghost = new T.Group();
  private selection?: Selection;
  private grab?: Grab;
  private budget = 0;
  private baseCost = 0;
  private px = 1;
  private view = { x: 0, y: 0 };
  private tick = 0;
  private change = true;
  private width = 0;
  private height = 0;
  private balance = -1;
  private notice = '';
  private pendingExit = false;
  private browsing = false;
  private bookmark = false;
  private suiteKey = '';
  private list: Suite[] = [];
  private savedSuite = false;
  constructor(private h: House) {
    const { save } = h.g;
    this.location = room(h.player.x);
    if (!this.unlocked(this.location)) this.location = 0;
    this.items = save.layout.slice();
    this.baseCost = value(this.items);
    h.scene.add(this.models, this.ghost);
    this.rebuild();
  }
  private unlocked(i: number) {
    return i === 3 ? !!this.h.g.save.homeTech.loft : this.h.g.save.room >= i;
  }
  private rebuild() {
    clear(this.models);
    for (const f of this.items) {
      const o = furnish(f.kind, f.tint);
      move(o, f);
      this.models.add(o);
    }
    this.budget = value(this.items) - this.baseCost;
    this.change = true;
  }
  // View.resize() can reset the drawing buffer *after* we have already
  // measured the new CSS size. Redraw once even if the camera hasn't moved.
  private onResize = () => {
    this.change = true;
    this.render(0);
  };
  open(root: HTMLElement) {
    window.addEventListener('resize', this.onResize);
    const buttons = decor
      .map(
        (spec, i) => `<button data-plan-item="${i}"><img alt="" data-item-art="${i}"><b>${spec.name}</b><small>${
            spec.cost
          } 矿</small></button>`,
      )
      .join('');
    const tabs = zones
      .map((q, i) => (this.unlocked(i) ? `<button data-plan-room="${i}">${q.name}</button>` : ''))
      .join('');
    root.innerHTML =
      `<section><div class="floorPlan">` +
      `<div class="planTools"><div><span>1207</span><b>俯视布置</b></div><nav>${tabs}</nav>` +
      `<div class="planHistory">${button('undo', '撤销')}${button('redo', '重做')}</div></div>` +
      `<div id="drawPlan" aria-label="俯视布置区"><div id="planGrid"></div><div id="planFeet"></div><div id="planFocus"></div><div id="planMarks"></div></div>` +
      `<div class="planControls"><div id="planLine" role="status"></div><div id="planActions">${button(
        'turn',
        '旋转\u3000R',
      )}${button('remove', '收起\u3000X')}${button('back', '放回')}${button(
        'put',
        '放置\u3000E',
      )}</div></div><div class="planStore"><header><nav><button data-plan-page="items">家具</button><button data-plan-page="suites">搭配</button></nav><small id="planCount"></small></header>` +
      `<div id="planSuites" hidden></div><div id="planStock" class="planStock">${buttons}</div><div class="planAccount"><section id="planPalette" hidden></section>` +
      `<div><span>余矿</span><b id="planMoney"></b></div><div><span id="planDue"></span><b id="planSpent"></b></div></div>` +
      `<div class="planSave">${button('exit', '返回')}${button('save', '保存布置')}</div></div></div></section>`;
    showCards(this.h.view.renderer, furnish);
    this.fit();
    this.drawUi();
  }
  private fit() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    const board = el('drawPlan').getBoundingClientRect();
    const q = zones[this.location];
    this.px = Math.min(board.width / (q.w + 0.75), board.height / (q.d + 0.6));
    const x = board.left + board.width / 2;
    const y = board.top + board.height / 2;
    this.view = { x: x - q.x * this.px, y };
    const halfTop = 24;
    const cut = 2.43;
    const cam = this.camera;
    cam.left = -this.width / (2 * this.px);
    cam.right = -cam.left;
    cam.top = this.height / (2 * this.px);
    cam.bottom = -cam.top;
    cam.near = halfTop - cut;
    cam.far = halfTop + 0.51;
    cam.rotation.set(-Math.PI / 2, 0, 0);
    cam.position.set((this.width / 2 - this.view.x) / this.px, halfTop + floorY(q.x), (this.height / 2 - y) / this.px);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    const grid = el('planGrid');
    const w = q.w * this.px;
    const d = q.d * this.px;
    grid.style.cssText = `width:${w}px;height:${d}px;background-size:${this.px}px ${this.px}px`;
    this.change = true;
  }
  private guideKey = '';
  private guide() {
    const s = this.selection;
    const node = el('planGrid');
    if (!s) {
      if (this.guideKey) node.replaceChildren();
      this.guideKey = '';
      return;
    }
    const key = [s.item.kind, s.item.turn, s.moving, this.location, this.px].join('/');
    if (key === this.guideKey) return;
    this.guideKey = key;
    const q = zones[this.location];
    const cv = document.createElement('canvas');
    cv.width = Math.round(q.w * this.px * 1.25);
    cv.height = Math.round(q.d * this.px * 1.25);
    const ctx = cv.getContext('2d')!;
    ctx.scale(cv.width / q.w, cv.height / q.d);
    ctx.translate(q.w / 2, q.d / 2);
    const guide = amenities({ ...this.h.g.save, layout: this.items }).filter(
      (v) => v.id !== `extra${s.moving}` && v.id !== `extra${s.moving}r`,
    );
    const test = { items: this.items, move: s.moving, bank: this.h.g.save.bank - this.budget, walls: s.walls, guide };
    const draft = { ...s.item };
    ctx.fillStyle = '#06352961';
    for (let i = -q.w * 2; i <= q.w * 2; i++) for (let j = Math.ceil(-q.d * 2); j <= q.d * 2; j++) {
        const x = i * 0.25;
        const z = j * 0.25;
        draft.x = q.x + x;
        draft.z = z;
        if (this.h.decor.problem(this.h.player, draft, test)) continue;
        ctx.fillRect(x - 0.126, z - 0.126, 0.251, 0.251);
        ctx.fillStyle = '#a1ffe3ee';
        ctx.beginPath();
        ctx.arc(x, z, 0.034, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#06352961';
      }
    node.replaceChildren(cv);
  }
  private previewTint() {
    const item = this.selection?.item;
    const menu = el('planPalette');
    menu.hidden = !item || !canTint(item.kind);
    if (!item || menu.hidden) return;
    const tone = item.tint || 0;
    const art = String(artId(item.kind, tone));
    if (menu.dataset.art === art) return;
    menu.dataset.art = art;
    const colors = swatches
      .map(
        ([name, main, edge], i) => `<button data-plan-tint="${i}" style="--main:${main};--edge-color:${edge}" aria-label="${name}" title="${name}" aria-pressed="${i === tone}"></button>`,
      )
      .join('');
    menu.innerHTML = `<img alt="" data-item-art="${art}"><div><b>配色 · ${swatches[tone][0]}</b><div>${colors}</div></div>`;
    showCards(this.h.view.renderer, furnish);
  }
  private localItems() {
    return this.items.filter((f) => room(f.x) === this.location);
  }
  private showSuites() {
    const pane = el('planSuites');
    pane.hidden = !this.browsing;
    el('planStock').hidden = this.browsing;
    for (const tab of document.querySelectorAll<HTMLButtonElement>('[data-plan-page]')) tab.setAttribute('aria-pressed', String(this.browsing === (tab.dataset.planPage === 'suites')));
    if (!this.browsing) return;
    const items = this.localItems();
    const id = [this.location, this.bookmark, planKey(items)].join(':');
    if (id === this.suiteKey) return;
    this.suiteKey = id;
    const { list, saved } = suites(this.location);
    this.list = list;
    this.savedSuite = saved;
    pane.innerHTML = suiteCards(list, items, this.bookmark);
    showCards(this.h.view.renderer, furnish);
  }
  private remember() {
    const items = this.localItems();
    if (!items.length) return;
    if (this.savedSuite && !this.bookmark) {
      this.bookmark = true;
      this.notice = '已收藏过一套搭配 · 再次点击可替换';
    } else {
      this.bookmark = false;
      this.suiteKey = '';
      this.notice = rememberSuite(this.location, items)
        ? '已收藏在本机 · 可在搭配列表中重新试摆'
        : '本机存储空间不足，未能收藏';
    }
    this.drawUi();
  }
  private applySuite(id: number) {
    const suite = this.list[id];
    if (!suite) return;
    this.cancel();
    if (planKey(this.localItems()) === planKey(suite.items)) {
      this.notice = '本区已是这套搭配';
      this.drawUi();
      return;
    }
    const others = this.items.filter((f) => room(f.x) !== this.location);
    for (const item of suite.items) {
      const draft = { items: others, move: -1, bank: 1e6, walls: others.map(bounds) };
      const issue = this.h.decor.problem(this.h.player, item, draft);
      if (issue) {
        this.notice =
          issue === '保留活动空间' && !this.h.decor.problem({ x: 0, z: 2.28, y: 0 }, item, draft)
            ? '请先走到空处，给家具腾一点位置'
            : `暂时无法试摆 · ${issue}`;
        this.drawUi();
        return;
      }
      others.push({ ...item });
    }
    this.previous.push(this.history());
    this.future.length = 0;
    this.items = others;
    this.rebuild();
    this.notice = `${suite.name} · 已试摆，可拖动调整或撤销`;
    this.drawUi();
  }
  private drawUi() {
    this.showSuites();
    this.guide();
    this.previewTint();
    const { selection: s } = this;
    const put = (name: string) => document.querySelector<HTMLButtonElement>(`[data-plan-action="${name}"]`)!;
    const left = this.h.g.save.bank - this.budget;
    this.balance = left;
    for (const k of document.querySelectorAll<HTMLButtonElement>('[data-plan-room]')) k.setAttribute('aria-pressed', String(this.location === Number(k.dataset.planRoom)));
    const full = this.items.length >= decorLimit;
    for (const k of document.querySelectorAll<HTMLButtonElement>('[data-plan-item]')) {
      const index = Number(k.dataset.planItem);
      k.disabled = full || decor[index].cost > left;
      k.setAttribute('aria-pressed', String(s?.item.kind === index));
    }
    put('undo').disabled = !this.previous.length;
    put('redo').disabled = !this.future.length;
    put('save').disabled = !!s || left < 0 || !this.previous.length;
    put('exit').textContent = this.pendingExit ? '放弃修改' : '返回';
    el('planMoney').textContent = left < 0 ? `还差 ${Math.ceil(-left)}` : String(Math.floor(left));
    el('planMoney').classList.toggle('short', left < 0);
    el('planDue').textContent = this.budget < 0 ? '返还' : '花费';
    el('planSpent').textContent = String(Math.abs(this.budget));
    el('planCount').textContent = `${this.items.length} / ${decorLimit}`;
    el('planActions').hidden = !s;
    el('planFocus').hidden = !s;
    el('planFeet').hidden = !s;
    el('planFeet').replaceChildren();
    el('planMarks').replaceChildren();
    const dot = (target: string, c: string, x: number, z: number, html = '') => {
      const pin = document.createElement('i');
      pin.className = c;
      pin.style.left = `${this.view.x + x * this.px}px`;
      pin.style.top = `${this.view.y + z * this.px}px`;
      pin.textContent = html;
      el(target).appendChild(pin);
      return pin;
    };
    const p = this.h.player;
    if (room(p.x) === this.location) dot('planMarks', 'planHere', p.x, p.z, '我');
    this.items.forEach((f, i) => {
      if (i !== s?.moving && room(f.x) === this.location) dot('planMarks', 'planPin', f.x, f.z);
    });
    const line = el('planLine');
    line.classList.remove('warn');
    if (!s) {
      line.classList.toggle('warn', left < 0);
      line.textContent =
        left < 0 && !this.pendingExit
          ? `试摆中 · 还差 ${Math.ceil(-left)} 矿，收起部分家具即可保存`
          : this.notice ||
            (this.browsing
              ? '点选一套搭配试摆 · 可整套撤销'
              : full
                ? '已摆满，点选家具可挪动或收起'
                : '选右侧家具添加\u3000·\u3000拖动屋内家具调整位置');
      return;
    }
    const { item, moving } = s;
    const spec = decor[item.kind];
    const [x, z, w, d] = bounds(item);
    s.issue = this.h.decor.problem(p, item, { items: this.items, move: moving, bank: left, walls: s.walls });
    put('put').disabled = !!s.issue;
    put('remove').hidden = moving < 0;
    const box = el('planFocus');
    box.classList.toggle('bad', !!s.issue);
    box.style.cssText = `left:${this.view.x + x * this.px}px;top:${this.view.y + z * this.px}px;width:${
      2 * w * this.px
    }px;height:${2 * d * this.px}px`;
    box.style.setProperty('--rot', `${-item.turn * 90}deg`);
    const a = (item.turn * Math.PI) / 2;
    dot(
      'planFeet',
      s.issue ? 'arrow bad' : 'arrow',
      x + Math.sin(a) * (spec.d / 2 + 0.077),
      z + Math.cos(a) * (spec.d / 2 + 0.077),
      '▼',
    ).style.setProperty('--rot', `${-item.turn * 90}deg`);
    for (const r of extraSeats(item, 'plan')) dot('planFeet', s.issue ? 'planSeat bad' : 'planSeat', r.x, r.z);
    move(this.ghost, item);
    line.classList.toggle('warn', !!s.issue);
    line.textContent = `${spec.name}\u3000${
      s.issue || (moving < 0 ? `点绿点放置 · ${spec.cost} 矿` : `拖放可挪动\u3000·\u3000收起返还 ${spec.cost} 矿`)
    }`;
  }
  private select(kind: number, moving = -1) {
    this.cancel();
    const src = this.items[moving];
    const item = src ? { ...src } : { x: zones[this.location].x, z: 0, kind, turn: 0 };
    const walls = this.items.filter((_, i) => i !== moving).map(bounds);
    this.guideKey = '';
    this.selection = { item, walls, moving, issue: '' };
    if (!src) this.suggest();
    else this.models.children[moving].visible = false;
    this.ghost.add(furnish(kind, item.tint));
    this.drawUi();
    this.change = true;
  }
  private suggest() {
    const s = this.selection;
    if (!s) return;
    const { item } = s;
    const q = zones[this.location];
    const order = [0, 1, -1, 2, -2, 3, -3, 4, -4];
    const data = { items: this.items, move: s.moving, bank: this.h.g.save.bank - this.budget, walls: s.walls };
    for (const z of [-2.5, 1.75, 0, -3.75, 3.5, 2.5, -4.5, 4.5]) for (const dx of order) {
        item.x = q.x + dx;
        item.z = z;
        if (!this.h.decor.problem(this.h.player, item, data)) return;
      }
    item.x = q.x;
    item.z = 0;
  }
  private cancel() {
    this.bookmark = false;
    if (this.selection && this.selection.moving >= 0) this.models.children[this.selection.moving].visible = true;
    clear(this.ghost);
    this.selection = undefined;
    this.grab = undefined;
    this.change = true;
    this.notice = '';
    this.pendingExit = false;
  }
  private history() {
    return { before: this.items.slice(), room: this.location };
  }
  private travel(i: number) {
    this.bookmark = false;
    this.notice = '';
    el('planSuites').scrollTop = 0;
    this.location = i;
    this.fit();
    this.pendingExit = false;
    this.suggest();
    this.drawUi();
  }
  private back(redo: boolean) {
    const from = redo ? this.future : this.previous;
    const to = redo ? this.previous : this.future;
    if (!from.length) return;
    this.cancel();
    to.push(this.history());
    const entry = from.pop()!;
    this.items = entry.before;
    this.rebuild();
    this.travel(entry.room);
  }
  private put(remove = false) {
    const s = this.selection;
    if (!s || (remove ? s.moving < 0 : !!s.issue)) return;
    this.previous.push(this.history());
    this.future.length = 0;
    const { item, moving } = s;
    if (remove) this.items.splice(moving, 1);
    else if (moving < 0) this.items.push(item);
    else this.items[moving] = item;
    this.cancel();
    this.notice = decor[item.kind].name + (remove ? ' 已收起' : ' 已放置');
    this.rebuild();
    this.drawUi();
  }
  private save() {
    const { h } = this;
    const s = h.g.save;
    if (this.selection || s.bank < this.budget || !this.previous.length) return false;
    // Deduct a difference. Production accrued while editing is not lost.
    h.together.reset();
    h.social.reset();
    h.using = undefined;
    h.decor.pick = -1;
    s.layout = this.items.slice();
    s.bank -= this.budget;
    h.decor.rebuild();
    h.g.persist();
    h.say('新布置已保存');
    return true;
  }
  action(k: string) {
    const s = this.selection;
    if (k === 'save' && this.save()) return 'apply';
    if (k === 'exit' || k === 'escape') {
      if (k === 'escape' && s) {
        this.cancel();
        this.drawUi();
        return;
      }
      if (this.previous.length && !this.pendingExit) {
        this.cancel();
        this.pendingExit = true;
        this.notice = '尚未保存 · 再按返回放弃修改，或保存布置';
        this.drawUi();
        return;
      }
      return 'exit';
    }
    this.pendingExit = false;
    if (k === 'back') this.cancel();
    if (k === 'turn' && s) s.item.turn = (s.item.turn + 1) % 4;
    if (k === 'put' || k === 'remove') this.put(k === 'remove');
    if (k === 'undo' || k === 'redo') this.back(k === 'redo');
    this.change = true;
    this.drawUi();
  }
  handle(b: HTMLButtonElement) {
    const { planAction, planItem, planRoom, planTint, planPage, planSuite, planBookmark } = b.dataset;
    if (planPage !== undefined) {
      this.cancel();
      this.browsing = planPage === 'suites';
      this.drawUi();
      return;
    }
    if (planSuite !== undefined && this.browsing) return this.applySuite(Number(planSuite));
    if (planBookmark !== undefined && this.browsing) return this.remember();
    if (planTint !== undefined && this.selection) {
      const { item } = this.selection;
      const tone = Number(planTint);
      if (!swatches[tone] || !canTint(item.kind)) return;
      if (tone) item.tint = tone;
      else delete item.tint;
      clear(this.ghost);
      this.ghost.add(furnish(item.kind, item.tint));
      this.change = true;
      this.drawUi();
      return;
    }
    if (planRoom !== undefined) this.travel(Number(planRoom));
    if (planItem !== undefined) this.select(Number(planItem));
    if (planAction) return this.action(planAction);
  }
  pointer(e: PointerEvent) {
    const area = (e.target as Element).closest('#drawPlan');
    if (e.type === 'pointercancel') {
      this.grab = undefined;
      return;
    }
    if (!area || !e.isPrimary || e.button > 0) return;
    if (e.type === 'pointermove' && !this.grab) return;
    const x = (e.clientX - this.view.x) / this.px;
    const z = (e.clientY - this.view.y) / this.px;
    if (e.type === 'pointerdown') {
      let ax = 0;
      let az = 0;
      let active = true;
      if (!this.selection) {
        const id = this.items.findIndex((f) => {
          const [u, v, w, d] = bounds(f);
          return room(f.x) === this.location && Math.abs(u - x) < w + 0.056 && Math.abs(z - v) < d + 0.056;
        });
        if (id < 0) return;
        this.select(this.items[id].kind, id);
        ax = this.items[id].x - x;
        az = this.items[id].z - z;
        active = false;
      }
      this.grab = { x: ax, z: az, startX: e.clientX, startY: e.clientY, active };
      area.setPointerCapture(e.pointerId);
    }
    const drag = this.grab;
    const s = this.selection;
    if (!drag || !s) return;
    if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 3.6) drag.active = true;
    if (drag.active) {
      const q = zones[this.location];
      s.item.x = square(q.x + clamp(x + drag.x - q.x, -q.w * 0.5, q.w * 0.5));
      s.item.z = square(clamp(z + drag.z, -q.d * 0.5, q.d * 0.5));
      this.change = true;
      this.drawUi();
    }
    if (e.type === 'pointerup') {
      this.grab = undefined;
      if (drag.active && !s.issue) this.put();
    }
  }
  key(e: KeyboardEvent) {
    const actions: Record<string, string> = {
      KeyB: 'escape',
      Escape: 'escape',
      KeyR: 'turn',
      KeyX: 'remove',
      KeyE: 'put',
      Enter: 'put',
    };
    const a = (e.ctrlKey || e.metaKey) && e.code === 'KeyZ' ? (e.shiftKey ? 'redo' : 'undo') : actions[e.code];
    if (a) {
      e.preventDefault();
      if (!e.repeat) return this.action(a);
    }
  }
  render(dt: number) {
    if (this.width !== window.innerWidth || this.height !== window.innerHeight) {
      this.fit();
      this.drawUi();
    }
    const { h } = this;
    if (this.balance !== h.g.save.bank - this.budget) this.drawUi();
    this.tick += dt;
    if (!this.change) return;
    this.change = false;
    h.world(h.g.save, h.time + this.tick, h.occupied, zones[this.location].x);
    const hidden: T.Object3D[] = [];
    const hide = (o: T.Object3D) => {
      if (o.visible) {
        o.visible = false;
        hidden.push(o);
      }
    };
    hide(h.decor.content);
    hide(h.decor.ghost);
    hide(h.puppet.root);
    hide(h.puppet.shadow);
    hide(h.landingRing);
    for (const o of h.scene.children) if (o.userData.residentProp) hide(o);
    for (const w of h.staff.values()) {
      hide(w.puppet.root);
      hide(w.puppet.shadow);
    }
    const { renderer } = h.view;
    const { enabled } = renderer.shadowMap;
    renderer.shadowMap.enabled = !!detail(h.g.save.quality);
    try {
      renderer.render(h.scene, this.camera);
    } finally {
      for (const o of hidden) o.visible = true;
      renderer.shadowMap.enabled = enabled;
    }
  }
  text() {
    return {
      items: this.items,
      delta: this.budget,
      zone: this.location,
      suites: this.browsing,
      scale: this.px,
      origin: this.view,
      selected: this.selection?.item,
      issue: this.selection?.issue,
      undo: this.previous.length,
      redo: this.future.length,
    };
  }
  close() {
    window.removeEventListener('resize', this.onResize);
    clear(this.models);
    clear(this.ghost);
    this.models.removeFromParent();
    this.ghost.removeFromParent();
  }
}
