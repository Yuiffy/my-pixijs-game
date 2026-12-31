import { Signals, actionPicture } from './signals';
import { foodCargo } from './supper';
import { art } from './motifs';
import { byId, esc, icon, put } from './icons';
import { wild, jobIcons, namesOfSites, isSolved } from './routebook';
import { kinds } from './range';
import { Session } from './session';
import { Profile } from './profile';
import { Lens, voyage } from './world';
import { Hiker, Notice, fmtTime, rides, walkerHat } from './walk';
import {
  drinks,
  recipient,
  actionNames,
  itemNames,
  gear,
  serving,
  namesOfSnacks,
  labelOf,
  signalOnly,
  heatLeft,
  full,
} from './things';
import { clamp, distance, region } from './island';

const cap = (key: string) => `<kbd>${key}</kbd>`;
const signs: Record<string, string> = {
  egg: 'egg',
  stone: 'stone',
  cone: 'target',
  ember: 'flare',
  pearl: 'target',
  snout: 'snout',
  chicken: 'food',
  filefish: 'food',
  broth: 'food',
  oilpot: 'food',
  fishpot: 'food',
  tarts: 'food',
  soup: 'food',
  tea: 'tea',
  juice: 'tea',
  milk: 'tea',
  radio: 'chat',
  map: 'map',
  cloud: 'cloud',
  lens: 'lens',
  flare: 'flare',
  horn: 'horn',
};
const preferences: Record<string, string> = {
  perch: 'team',
  kick: 'boot',
  cup: 'use',
  load: 'ride',
  unload: 'use',
  guest: 'tea',
  carry: 'use',
  basket: 'snout',
  socket: 'snout',
  light: 'flag',
  zip: 'ride',
  rocket: 'up',
  whale: 'cloud',
  find: 'note',
  chime: 'sound',
  table: 'food',
  plate: 'food',
  serve: 'food',
  deliver: 'food',
  bead: 'target',
};
type Nearby = NonNullable<ReturnType<Session['nearby']>>;
export function pickupAt(what?: Nearby) {
  switch (what?.kind) {
    case 'cup':
      return drinks[what.index];
    case 'serve':
      return serving[what.index];
    case 'bead':
      return 'pearl';
    case 'tool':
      return gear[what.index].item;
    case 'wild':
      return what.offered;
    default:
      return undefined;
  }
}
type Projection = ReturnType<typeof voyage>;
const element = (kind: string, cls = '') => {
  const el = document.createElement(kind);
  el.className = cls;
  return el;
};
export function toast(text: string, error = false, time = 2650, ambient = false) {
  const el = byId('toast');
  el.textContent = text;
  el.hidden = false;
  el.classList.toggle('error', error);
  el.classList.toggle('ambient', ambient);
  el.dataset.end = String(performance.now() + time);
}
export class Journal {
  private marks = new Signals();
  private badges = new Map<string, HTMLElement>();
  private bubbles = new Map<string, { text: string; end: number }>();
  private chat: { id: string; name: string; text: string; end: number }[] = [];
  private lastArea = '';
  private areaTime = 0;
  private tipTime = 0;
  private handsFullUntil = 0;
  private storyTime = 0;
  private scoreTime = 0;
  private delay = 0;
  private previous = '';
  private lastMeal = -100;
  private told = new Set<number>();
  private lastRide = -1;
  private lastRescue = -1;
  private s: Session;
  private p: Profile;
  private lens: Lens;
  constructor(s: Session, p: Profile, lens: Lens) {
    this.s = s;
    this.p = p;
    this.lens = lens;
  }
  reset() {
    this.marks.reset(this.s.t);
    this.badges.clear();
    this.bubbles.clear();
    this.chat = [];
    byId('names').replaceChildren();
    byId('toast').hidden = true;
    byId('story').hidden = true;
    byId('area').hidden = true;
    byId('film').hidden = true;
    byId('tips').hidden = true;
    byId('recent').replaceChildren();
    this.lastArea = '';
    this.handsFullUntil = 0;
    this.tipTime = this.p.tips ? this.s.t.elapsed + 12 : 0;
    this.storyTime = 0;
    this.previous = '';
    this.lastMeal = -100;
    this.told.clear();
    this.lastRescue = -1;
    this.lastRide = -1;
    this.delay = 0;
    this.scoreTime = 0;
    document.body.classList.remove('film');
  }
  private say(q: Hiker, text: string, time: number, log = false) {
    const end = this.s.t.elapsed + time;
    this.bubbles.set(q.id, { end, text });
    if (log) {
      this.chat.push({ id: q.id, name: q.name, text, end });
      this.chat = this.chat.slice(-4);
    }
  }
  handsFull() {
    if (this.p.tips) toast(full, true);
    else this.handsFullUntil = this.s.t.elapsed + 1.15;
  }
  message(n: Notice) {
    const { s } = this;
    const self = n.who === s.me.id;
    this.marks.message(n, s, this.p);
    const q = s.players.find((p) => p.id === n.who);
    const d = q ? distance(s.me.body, q.body) : 0;
    if (n.kind === 'say' && q) {
      if (this.p.chat || self || q.id === s.host) {
        this.say(q, n.text, 6.8, true);
      }
      return;
    }
    if (n.kind === 'perch') {
      if (q && d < 20) {
        this.say(q, n.text, 2.07);
      }
      return;
    }
    if (n.kind === 'oink') {
      if (q) {
        this.say(q, n.text, 1.43);
      }
      return;
    }
    if (n.kind === 'mood') {
      if (n.i === 7 && q?.hand?.item === 'map') return;
      if (s.t.trek?.day === 7 && !this.p.tips && (n.i === 1 || n.i === 4)) return;
      if (q && n.i !== -1) {
        this.say(q, n.text, 2.46);
      }
      return;
    }
    if (n.kind === 'horn' || n.kind === 'flare' || n.kind === 'kick') {
      return;
    }
    if (!this.p.tips && n.kind !== 'light' && n.kind !== 'fail') return;
    if (n.kind === 'score') {
      if (d < 44) {
        toast(n.text);
      }
      return;
    }
    if (n.kind === 'light') {
      byId('toast').hidden = true;
      this.storyTime = 0;
      if (d < 56 && !this.p.less) {
        this.lens.cinematic = s.t.elapsed;
        if (s.t.trek?.day !== 7) this.finale();
      } else if (this.p.tips) toast(n.text);
      return;
    }
    if (n.kind === 'fail') {
      if (n.text === full) return this.handsFull();
      if (!this.p.tips && n.text === '再靠近一点') return;
      toast(n.text, true);
      return;
    }
    if (n.kind === 'hint' && n.i === 1 && (self || s.players.length > 6)) {
      return;
    }
    if (n.kind === 'new' || n.kind === 'hint') {
      toast(n.text, false, 2650, n.kind === 'hint' && n.i === 1);
      return;
    }
    if (n.kind === 'prize' || n.kind === 'festival') {
      if (d < 90) {
        toast(n.text, false, 3200);
      } else if (n.name) {
        toast(`${n.name} 那边传来了一阵欢呼`);
      }
      return;
    }
    if (!self && d > 25 && n.kind !== 'send') {
      return;
    }
    if (n.kind === 'take' && self) {
      this.tipTime = 0;
      if (!s.leader && (n.text === itemNames.horn || n.text === itemNames.flare)) {
        toast(signalOnly);
      }
      if (n.text === itemNames.tarts) {
        toast('风衣里竟然藏了八个蛋挞！');
      }
      return;
    }
    if (n.kind === 'put' || n.kind === 'take') {
      return;
    }
    if (n.kind === 'send' || n.kind === 'pass') {
      if (!self && n.kind === 'pass' && d > 9) {
        return;
      }
      toast((self ? (n.kind === 'send' ? '已' : '') : `${n.name || ''} `) + n.text);
      return;
    }
    if (n.kind === 'eat') {
      if (q && !self) {
        this.say(q, n.text, 3.77);
      }
      if (self) {
        if (n.text.startsWith('分给') || (!s.me.hand && this.told.has(n.i ?? -1))) {
          toast(n.text);
        } else {
          byId('toast').hidden = true;
        }
      }
      return;
    }
    if (n.kind === 'camp' && self) {
      return;
    }
    if (n.kind === 'find') {
      if (self && this.p.tips) toast(`盖下了「${n.text}」`);
      return;
    }
    if (self && ['zip', 'rocket', 'whale'].includes(n.kind)) {
      return;
    }
    if (n.kind === 'hoist' && self && window.innerWidth < window.innerHeight) {
      toast(n.text, false, 930);
      return;
    }
    if (self) {
      toast(n.text);
    } else if (q) {
      this.say(q, n.text, 3.31);
    }
  }
  private finale() {
    const el = byId('film');
    el.innerHTML = `山顶见！<small>${this.s.present.length} 位旅人  ·  ${fmtTime(this.s.t.finish)}</small>`;
    el.hidden = false;
    this.scoreTime = this.s.t.elapsed + 10.7;
    document.body.classList.add('film');
  }
  // Pick the same visible bird for the arrow and the actual X/touch handoff.
  // In third person an adjacent bird can be visible even beside the camera.
  private passing(view: Projection) {
    const { s, lens } = this;
    const marker = byId('receiver');
    marker.hidden = true;
    const btn = byId('give');
    btn.hidden = true;
    btn.dataset.to = '';
    const { me } = s;
    if (!s.remote || !me.hand || me.body.ride || lens.portrait || lens.cinematic >= 0 || lens.scope) return;
    const buddy = recipient(me, s.players, lens.yaw, '', (q) => {
      const at = view.project(q.body, q.body.y + 1.36);
      return !!at && at.x > 0.02 && at.x < 0.98 && at.y > 0.07 && at.y < 0.96;
    });
    if (!buddy) return;
    const b = buddy.body;
    const at = view.project(b, b.y + 2.36) ?? view.project(b, b.y + 1.36);
    if (!at) return;
    const x = Math.round(clamp(at.x * window.innerWidth, 22, window.innerWidth - 22));
    const y = Math.round(clamp(at.y * window.innerHeight - 4, 65, window.innerHeight - 80));
    marker.hidden = lens.reading || !!lens.paperHost;
    put(marker, icon('swap'));
    marker.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    btn.hidden = false;
    btn.dataset.to = buddy.id;
    return buddy;
  }
  private labels(view: Projection, buddy?: Hiker) {
    const { s, p, badges, bubbles } = this;
    const time = s.t.elapsed;
    for (const [key, blip] of bubbles) {
      if (time > blip.end) {
        bubbles.delete(key);
      }
    }
    const visible = new Set<string>();
    const voices = new Set<string>();
    const { innerWidth: w, innerHeight: h } = window;
    const boxes = view.printed.map((r) => ({
      left: r.left * w - 2,
      right: r.right * w + 2,
      top: r.top * h - 3,
      bottom: r.bottom * h + 3,
    }));
    const maxWidth = Math.min(230, w * 0.53);
    const widthOf = (str: string, size: number) => Array.from(str).reduce((r, c) => r + (c.codePointAt(0)! > 255 ? size : size * 0.75), 0);
    const relevant = this.chat.filter((c) => c.end > time).slice(p.touch ? -2 : -4);
    if (relevant.length && !byId('recent').hidden && (!p.touch || (w > h && s.players.length > 6))) {
      const col = Math.min(w * 0.28, 340);
      const size = p.touch && h <= 570 ? 12 : 14;
      const height = relevant.reduce((sum, row) => {
        const span = widthOf(row.name + row.text, size) + 10;
        return sum + 17 + Math.ceil(span / Math.max(60, col - 22)) * size * 1.5;
      }, 0);
      const top = p.touch ? (h <= 570 ? 78 : 95) : h - height - 102;
      boxes.push({ left: 0, right: col + 42, top, bottom: top + height + 40 });
    }
    const msg = byId('toast');
    if (!msg.hidden) {
      const wide = widthOf(msg.textContent || '', 15) + 44;
      const line = Math.min(wide, w * 0.87, 530);
      boxes.push({
        left: (w - line) / 2,
        right: (w + line) / 2,
        top: h * 0.23 - 4,
        bottom: h * 0.23 + 29 + Math.ceil(wide / line) * 23,
      });
    }
    if (!byId('tips').hidden && p.touch && h < w && h > 570) {
      boxes.push({ left: w * 0.28, right: w * 0.72, top: 58, bottom: 119 });
    }
    // Project the most important nearby conversations first. No DOM layout reads
    // are needed in the render loop, even with 32 people around the table.
    const order = s.players
      .filter((q) => q.here)
      .map((q) => {
        const d = distance(s.me.body, q.body);
        const speech = bubbles.get(q.id);
        const lead = q.id === s.host;
        return { q, d, lead, speech, priority: d - (q === buddy ? 200 : 0) - (lead ? 70 : 0) - (speech ? 160 : 0) };
      })
      .sort((a, b) => a.priority - b.priority);
    for (const { q, d, lead, speech } of order) {
      if (visible.size >= (w < 550 ? 7 : 13)) {
        break;
      }
      const self = s.me.id === q.id;
      const b = q.body;
      const inView = !this.lens.paperHost || this.lens.paperHost === q.id;
      const tag = p.tags && !this.lens.reading && inView && !self && d < (lead ? 67 : 24);
      if (!tag && (!speech || d > 29)) {
        continue;
      }
      if (self && this.lens.eye) {
        continue;
      }
      const pile = b.ride === 4;
      const at = view.project(
        b,
        b.y + (pile ? 0.84 : b.fly && q.hat === walkerHat ? 3.36 : b.ride === 3 ? 1.94 : 2.41),
      );
      if (!at) {
        continue;
      }
      const caption = speech ? widthOf(speech.text, 15) : 0;
      const width = Math.min(
        maxWidth,
        Math.max(tag ? widthOf(q.name, 13) + 22 + (lead ? 21 : 0) : 0, speech ? caption + 29 : 0),
      );
      const height = (tag ? 28 : 0) + (speech ? 24 + Math.ceil(caption / (maxWidth - 29)) * 20 : 0);
      let desired = at.x * w;
      if (pile) {
        // Alternate sides of the tower, using its projected height to leave
        // enough space for the wings, even when the camera is zoomed in.
        const bottom = view.project(b, b.y);
        const gap = bottom ? clamp(Math.abs(at.y - bottom.y) * h * 1.54, 22, w * 0.24) : 56;
        const dx = gap + width * 0.5 + 8;
        const side = b.vehicle % 2 === 0 ? -1 : 1;
        const alternate = desired + side * dx;
        desired = alternate > width * 0.5 + 4 && alternate < w - width * 0.5 - 4 ? alternate : desired - side * dx;
        if (!speech && (desired <= width * 0.5 || desired >= w - width * 0.5)) {
          continue;
        }
      }
      const x = Math.round(clamp(desired, width / 2 + 4, w - width / 2 - 4));
      const left = x - width / 2 - 3;
      const right = x + width / 2 + 3;
      const anchor = Math.round(at.y * h + (pile ? height * 0.5 : 0) - (q === buddy ? 43 : 0));
      let y = anchor;
      for (let i = 0; i < 3; i++) {
        const bottom = y;
        const overlap = boxes.filter(
          (o) => left < o.right && right > o.left && bottom > o.top && bottom - height < o.bottom,
        );
        if (!overlap.length) {
          break;
        }
        y = speech ? Math.min(...overlap.map((o) => o.top)) - 4 : 0;
      }
      if (
        y - height < 46 ||
        anchor - y > 136 ||
        boxes.some((o) => left < o.right && right > o.left && y > o.top && y - height < o.bottom)
      ) {
        continue;
      }
      boxes.push({ left, right, top: y - height - 2, bottom: y + 2 });
      visible.add(q.id);
      if (speech) {
        voices.add(q.id);
      }
      let el = badges.get(q.id);
      if (!el) {
        el = element('div', 'who');
        badges.set(q.id, el);
        byId('names').appendChild(el);
      }
      el.hidden = false;
      put(
        el,
        (speech ? `<div>${esc(speech.text)}</div>` : '') +
          (tag ? `<span class="${lead ? 'capt' : ''}">${lead ? icon('flag') : ''}${esc(q.name)}</span>` : ''),
      );
      el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    }
    for (const [id, el] of badges) {
      if (visible.has(id)) {
        continue;
      }
      if (!s.players.some((q) => q.id === id && q.here)) {
        el.remove();
        badges.delete(id);
      } else {
        el.hidden = true;
      }
    }
    const compact = (id: string) => p.touch && voices.has(id);
    const signature = relevant.map((v) => v.name + v.end + compact(v.id)).join();
    if (this.previous !== signature) {
      this.previous = signature;
      const recent = byId('recent');
      recent.replaceChildren();
      for (const line of relevant) {
        const t = element('div');
        t.hidden = compact(line.id);
        const name = element('b');
        name.textContent = line.name;
        t.append(name, document.createTextNode(line.text));
        recent.appendChild(t);
      }
    }
  }

  private showCrew() {
    const { s } = this;
    const { t } = s;
    const now = t.elapsed;
    const head = byId('group');
    const content = s.remote
      ? `<span>${icon('team')}${s.present.length}</span><hr><strong>${s.code}</strong>`
      : icon('tent') + (this.p.tips ? region(s.me.body.z) : '');
    const w = t.trek;
    const j = s.me.job;
    const badge = byId('myJob');
    badge.hidden = !s.remote || !wild(w) || w.day === 7 || j < 0;
    const duty = badge.hidden ? '' : String(j);
    if (badge.dataset.duty !== duty) {
      badge.dataset.duty = duty;
      if (duty && !this.p.less) badge.animate?.(
          [
            { transform: 'scale(1)', backgroundColor: '#183d35be' },
            { transform: 'scale(1.12)', backgroundColor: '#287749' },
            { transform: 'scale(1)', backgroundColor: '#183d35be' },
          ],
          { duration: 720, iterations: 3, easing: 'ease-in-out' },
        );
    }
    if (wild(w) && j >= 0 && !badge.hidden) {
      const kind = kinds[w.day][j];
      const done = j === w.tasks.length ? w.docked : isSolved(w, j);
      const title = j === w.tasks.length ? '带哨子去营地' : namesOfSites[kind];
      badge.setAttribute('aria-label', `队伍分工 · ${title}`);
      badge.title = title;
      badge.classList.toggle('ready', done);
      put(badge, art(done ? 'check' : j === w.tasks.length ? 'snout' : jobIcons[kind]));
    }
    head.hidden = w?.day === 7 && !s.remote;
    put(head, content);
    const destination = s.remote ? '队伍与邀请' : '沿途路标';
    head.setAttribute('aria-label', destination);
    head.title = `${destination}  Tab`;
    const follow = byId('follow');
    follow.hidden = s.leader || !s.remote;
    if (!follow.hidden) {
      follow.classList.toggle('on', s.following);
      follow.title = s.following ? '停止跟队' : '跟着领队';
      put(follow, `${icon(s.following ? 'stop' : 'flag')}${this.p.tips ? `<span>${follow.title}</span>` : ''}`);
    }
    const horn = byId('broadcast');
    horn.hidden = !t.horn || t.horn.end <= now;
    if (t.horn && !horn.hidden) {
      put(horn, `${icon('horn')}<span>${esc(t.horn.text)}</span>`);
    }
    const signal = byId('summons');
    signal.hidden = !t.flare || t.flare.end <= now;
    if (t.flare && !signal.hidden) {
      const text = s.leader ? '已发射' : s.me.hand ? '先腾手' : '去集合';
      put(
        signal,
        `<button data-do="warp.-2">${icon('flare')}${this.p.tips ? `${region(t.flare.z)} · ${text} ` : ''}${Math.ceil(t.flare.end - now)}s</button>`,
      );
    }
    const b = s.me.body;
    const left = [];
    if (s.status === 'offline') {
      left.push('<span class="hot">断线重连中…</span>');
    }
    if (s.following && this.p.tips) {
      left.push(`<span>${icon('walk')}跟队中</span>`);
    }
    if (b.rush > now) {
      const seconds = Math.ceil(b.rush - now);
      left.push(
        `<span class="gust" aria-label="二段跳还剩 ${seconds} 秒">${art('wing')}${this.p.tips ? '二段跳 ' : ''}${seconds}s</span>`,
      );
    }
    if (this.p.tips && b.ride) {
      left.push(`<span>${icon('ride')}${rides[b.ride]}</span>`);
    }
    put(byId('runtime'), left.join(''));
    byId('chatBtn').hidden = t.quiet && !s.leader;
    byId('scope').hidden = !this.lens.scope;
    byId('hud').classList.toggle('reading-map', this.lens.reading);
    byId('reticle').hidden = !this.lens.eye || this.lens.reading || !!this.lens.paperHost;
  }

  private action(power: number, project: Projection, buddy?: Hiker) {
    const { s } = this;
    const { me } = s;
    const { hand } = me;
    const what = s.nearby();
    const use = byId('use');
    this.marks.draw(s, this.p, this.lens, project, what, power);
    const offered = pickupAt(what);
    const blocked = !!hand && !!offered;
    use.hidden = this.lens.reading || !what || s.gatedLight(what) || (!!hand && hand.item === offered && offered !== 'egg');
    use.classList.toggle('occupied', blocked);
    if (what && !use.hidden) {
      use.setAttribute('aria-label', blocked ? '手里只能拿一件' : what.label);
      const visual = actionPicture(what, s.t, preferences[what.kind] || 'use', !!hand);
      put(
        use,
        !this.p.tips
          ? (blocked ? icon('cross') : cap('E')) + visual
          : blocked
            ? `${icon(signs[offered])}${itemNames[offered]} · 先腾手`
            : cap('E') + visual + esc(what.label),
      );
    }
    const carrying = byId('carrying');
    carrying.hidden = !hand;
    if (!hand) this.handsFullUntil = 0;
    carrying.classList.toggle('need-space', this.s.t.elapsed < this.handsFullUntil);
    byId('actionBar').classList.toggle('single', !hand);
    if (hand) {
      const { item } = hand;
      const name = item === 'snout' ? '猪鼻哨' : labelOf(hand);
      const action = (item === 'lens' && this.lens.scope) || (item === 'map' && this.lens.reading) ? '收起' : actionNames[item];
      const badge = item === 'radio' ? (SUMMIT_BOX ? '短句' : '打字') : action;
      const chief = !s.leader && (item === 'horn' || item === 'flare');
      const giveMeal = item === 'chicken' && what?.kind === 'deliver';
      const plate = item === 'tarts' && what?.kind === 'plate';
      const onStand = what && s.acceptsHand(what);
      const giveDrink = onStand && drinks.includes(item);
      const cup = item === 'milk' ? 'trayMilk' : item === 'tea' ? 'trayTea' : 'trayJuice';
      const label = giveMeal
        ? '上菜'
        : plate
          ? '摆两个蛋挞'
          : giveDrink
            ? what.label
            : chief
              ? '领队专用'
              : item === 'egg' && !onStand
                ? '轻放'
                : badge;
      const tool = byId('tool') as HTMLButtonElement;
      tool.disabled = (item === 'ember' || foodCargo(item)) && !onStand;
      const utensil = serving.includes(item);
      const toolArt = foodCargo(item) ? art(item === 'filefish' ? item + hand.n : item) : giveMeal
        ? art('handoff')
        : giveDrink
          ? art(what.kind === 'load' ? 'basket' : cup)
          : item === 'tarts'
            ? `<span class="held-meal">${art(plate ? 'serve' : 'tarts')}${plate ? '' : art('bird')}<b class="portion">${hand.n}</b></span>`
            : utensil
              ? `<span class="held-meal">${art(item === 'chicken' && heatLeft(s.t, hand) < 0 ? 'cold' : item)}${art('eat')}</span>`
              : item === 'pearl'
                ? art('flight')
                : item === 'egg'
                  ? art(`egg${hand.n}`)
                  : item === 'cone'
                    ? art('seedFlight')
                    : ['stone', 'snout', 'ember'].includes(item)
                      ? art(item)
                      : icon(signs[item]);
      tool.classList.toggle('feed', giveMeal || plate || !!giveDrink);

      tool.setAttribute('aria-label', `${name} ${label}`);
      put(byId('tool'), cap('R') + toolArt + (this.p.tips ? `<span>${name}<small>${label}</small></span>` : ''));
      const give = byId('give');
      if (buddy) {
        const alias = Array.from(buddy.name);
        const short =
          alias.slice(0, this.p.touch ? 3 : 7).join('') + (alias.length > (this.p.touch ? 3 : 7) ? '…' : '');
        put(give, cap('X') + icon('swap') + (this.p.tips ? `<span>递给<small>${esc(short)}</small></span>` : ''));
        give.setAttribute('aria-label', `递给 ${buddy.name}`);
        give.title = `递给 ${buddy.name}`;
      }
      put(byId('throw'), cap('Q') + icon('throw') + (!this.p.tips ? '' : power >= 0 ? '抛出' : '放下'));
    }
    const tips = byId('tips');
    const { ride } = me.body;
    const now = s.t.elapsed;
    if (ride !== this.lastRide) {
      this.lastRide = ride;
      if (ride) {
        this.tipTime = now + 3.1;
      }
    }
    tips.hidden =
      !this.p.tips ||
      now >= this.tipTime ||
      !!what ||
      (!ride && !!hand && (hand.item !== 'flare' || !s.leader)) ||
      (me.body.travel > 5 && !ride) ||
      !byId('broadcast').hidden ||
      !byId('summons').hidden;
    if (!tips.hidden) {
      put(
        tips,
        ride === 4
          ? this.p.touch
            ? '走动下来 · 跳起后按住滑翔'
            : '走动下来 · 空格弹起，长按滑翔'
          : ride
            ? this.p.touch
              ? '点跳跃离开，按住滑翔'
              : '空格离开，按住滑翔'
            : this.p.touch
              ? '左手移动 · 右手看四周 · 按住跳跃滑翔'
              : this.p.freeLook
                ? 'WASD 走路 · 移动鼠标看四周 · 按住 Alt 使用光标'
                : 'WASD 走路 · 按住鼠标拖动 · Shift 跑 · 长按空格滑翔',
      );
    }
  }

  draw(project: Projection, power: number) {
    const { s } = this;
    const { me, t } = s;
    const time = t.elapsed;
    const buddy = this.passing(project);
    this.labels(project, buddy);
    if (this.lens.cinematic < 0 || this.scoreTime < time) {
      if (!byId('film').hidden) {
        document.body.classList.remove('film');
        byId('film').hidden = true;
      }
    }
    const a = region(me.body.z);
    if (this.p.tips && a !== this.lastArea && (time >= this.delay || !this.lastArea)) {
      const current = byId('area');
      current.textContent = a;
      current.hidden = !this.lastArea;
      if (!current.hidden && typeof current.getAnimations === 'function') {
        current.getAnimations().forEach((m) => {
          m.currentTime = 0;
        });
      }
      this.delay = time + 6;
      this.areaTime = time + 3.75;
      this.lastArea = a;
    }
    if (!this.p.tips || time > this.areaTime) {
      byId('area').hidden = true;
    }
    if (this.p.tips && this.lastRescue >= 0 && me.body.rescue > this.lastRescue) {
      toast('山风把你送回了岸上');
    }
    this.lastRescue = me.body.rescue;
    const story = byId('story');
    if (this.lastMeal !== me.biting) {
      this.lastMeal = me.biting;
      const info = namesOfSnacks[me.flavor];
      if (info && time - me.biting < 1.5 && !this.told.has(me.flavor)) {
        this.told.add(me.flavor);
        story.innerHTML = `<b>${info[0]}</b>${info[1]}`;
        this.storyTime = time + 6.2;
      }
    }
    if (me.body.run > 0.24 || me.body.air || (me.hand && me.hand.item !== 'tarts')) {
      this.storyTime = 0;
    }
    story.hidden =
      !this.p.tips ||
      time >= this.storyTime ||
      time === 0 ||
      !byId('toast').hidden ||
      !byId('broadcast').hidden ||
      !byId('summons').hidden;
    this.showCrew();
    this.action(power, project, buddy);
    byId('area').style.visibility =
      !story.hidden || !byId('toast').hidden || !byId('broadcast').hidden || !byId('summons').hidden ? 'hidden' : '';
  }
}
