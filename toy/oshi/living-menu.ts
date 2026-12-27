import type { House } from './house';
import { headshot } from './models';
import { names, type Role } from './entity';
import { programs, reactionsGuide } from './screen-programs';
import { poster } from './loft-display';
import { tastes, familiar } from './sofa-cast';
import { livingStyle } from './living-style';

const tabs = ['放映厅', '城市频道', '多人游戏', '本地影片'];
const bands = [[4, 5, 6, 7], [0, 1, 2, 3], [8, 9], [10]];
const genres = ['夜游', '街景', '冒险', '美食', '喜剧', '温情', '惊悚', '爱情', '竞速', '合作'];
const title: Record<string, [string, string]> = {
  sofa: ['窝在沙发里', '一起放松一会儿。'],
  pc: ['共用一把椅子', '一人坐在另一人膝上，轮流指挥。'],
  dance: ['镜前排练', '每个人都能找到自己的舞步。'],
  ping: ['乒乓球搭档', '先邀对手，再邀队友。双打时同侧轮流接球。'],
  pool: ['台球搭档', '找个人一起切磋。'],
  lounge: ['沙发小聚', '坐下来，一起聊聊。'],
};

export class LivingMenu {
  private n = 0;
  private tab = 0;
  private message = '';
  private chair?: string;
  private tv = this.h.games.tv;
  private screen = this.h.lounge.hasScreen;
  private date = !!this.h.together.active;
  constructor(private root: HTMLElement, private h: House, private done: () => void) {
    root.className = 'center living-menu';
    if (!document.getElementById('livingStyle')) {
      const style = document.createElement('style');
      style.id = 'livingStyle';
      style.textContent = livingStyle;
      document.head.appendChild(style);
    }
    this.n = this.tv.channel;
    // Show the feature slate first on the default city channel.
    this.tab = this.n === 0 ? 0 : bands.findIndex(ids => ids.includes(this.n));
    if (this.n === 0 && this.screen) this.n = 4;
    this.paint();
  }
  private control(i: number) {
    const p = programs[i];
    const sub = p?.subtitle || (this.tv.hasLocal ? '从刚才的位置继续播放' : '选取电脑上的 MP4 或 WebM');
    const file = `<div class="tvLocal"><svg viewBox="0 0 48 40"><rect x="4" y="6" rx="4" width="40" height="27"/><path d="M20 14L30 20L20 26Z M10 38H38"/></svg></div>`;
    return `<button data-channel="${i}" class="tvCard ${i === this.n ? 'is' : ''}" style="--tint:${p?.accent || '#89efdf'}" aria-pressed="${i === this.n}">
      ${p ? '<canvas width="400" height="225"></canvas>' : file}
      <span class="tvNo">${p ? genres[i] : '私人放映'}</span>
      ${this.tv.channel === i ? '<span class="tvStatus">当前</span>' : i === this.n ? '<span class="tvStatus">已选</span>' : ''}
      <div class="tvDetails">${p?.title || (this.tv.hasLocal ? '本地影片' : '选择影片')}<b>${!p ? '' : p.kind === 'game' ? '1–4 人' : `${p.duration} 秒`}</b></div>
      <small>${sub}</small></button>`;
  }
  private roster() {
    const { h } = this;
    const { seats } = h;
    const all = seats.all();
    const chairs = all.map((q, index) => {
      const w = seats.at(q.id);
      const selected = this.chair === q.id;
      const side = q.x === h.using?.x ? '队友' : '对手';
      const hint = seats.group === 'ping' ? side : `第 ${index + 1} 席`;
      if (q.id === h.using?.id) return '<span class="you">我</span>';
      if (w) return `<button data-guest="${w.actor.role}" title="请${names[w.actor.role]}离席"><img src="${headshot(w.actor.role)}" alt="${names[w.actor.role]}"></button>`;
      return `<button data-chair="${q.id}" aria-pressed="${selected}" title="${hint} · 指定位置">${selected ? '留座' : seats.group === 'ping' ? `＋${side}` : '＋'}</button>`;
    });
    const list = Array.from(h.staff.values());
    const count = list.filter(w => seats.invited(w)).length + 1;
    const options = list.map(w => {
      const r = w.actor.role;
      const booked = seats.invited(w);
      const why = seats.reason(w);
      const favourite = tastes[r][0];
      const message = this.screen ? `喜欢${programs[favourite].title}` : h.activity(w) || (w.job === '休息' ? '闲逛' : w.job);
      const status = booked ? w.route.length ? '在路上' : '已入座' : why || '邀请';
      const liked = this.screen && familiar(r, this.n);
      return `<button data-guest="${r}" class="${booked ? 'booked' : ''}" ${why ? 'disabled' : ''}
        title="${booked ? '请她离席' : why || (this.screen ? `${tastes[r][2]} · ${tastes[r][3]}` : '邀请')}" aria-pressed="${booked}">
        <img alt="" src="${headshot(r)}"><span>${names[r]}${liked ? ' <em>♥</em>' : ''}<small>${message}</small></span>
        <b class="${why ? 'idle' : ''}">${status}</b></button>`;
    });
    return `<aside class="tvPeople"><div><strong>邀请住客</strong><small><i>${count}</i> / ${all.length} 人</small></div>
      <div class="tvSeats">${chairs.join('')}</div>
      <div class="tvRoster">${options.join('') || '<small class="nothing">还没有住客在家。带伙伴回家，或者在排班里让隐藏的住客出来吧。</small>'}</div></aside>`;
  }
  private paint() {
    const y = this.root.querySelector('.tvRoster')?.scrollTop || 0;
    const { h, tv, screen, n, date } = this;
    const [name, line] = title[h.seats.group] || title.sofa;
    const p = programs[n];
    const local = this.tab === 3;
    const guests = Array.from(h.staff.values()).filter(w => (date ? w === h.together.active?.worker : h.seats.invited(w)) && familiar(w.actor.role, n));
    const likes = guests.map(w => names[w.actor.role]).join('、');
    const guide = local ? '仅在本机播放。看见喜欢的片段，按数字键让大家一起反应。重播时会记得这一幕，换片或离开宿舍时清除。' :
      this.tab === 2 ? '键盘一号用 ← → 和空格，二号用 J、L、I。手柄按 A 加入，其余席位由住客操作。' :
      likes ? `${likes}喜欢这档节目。` : '名字旁的 ♥ 表示她喜欢选中的节目。';
    const playing = tv.channel === n;
    const launch = !p && !tv.hasLocal ? '选取文件' : playing ? '继续' : p?.kind === 'game' ? '开始游戏' : '一起看';
    const pick = screen ? `<div class="tvCatalog">
      <nav class="tvTab">${tabs.map((t, i) => `<button class="${i === this.tab ? 'on' : ''}" data-tvtab="${i}">${t}</button>`).join('')}</nav>
      <div class="tvGrid">${bands[this.tab].map(i => this.control(i)).join('')}</div>
      <div class="tvPick"><b>${local ? '仅本次' : this.tab === 2 ? '一起玩' : '口味'}</b><span>${guide}</span></div>
      ${local ? `<div class="tvPick tvHotkeys"><b>标记</b><span>${reactionsGuide}\u30000 撤销</span></div>` : ''}
      ${local && tv.hasLocal ? `<div class="tvPick tvFileTools"><button data-tvfile>更换影片</button><button data-tvclear>移除影片</button>${tv.moments.length ? `<button data-tverase>清除标记（${tv.moments.length}）</button>` : ''}</div>` : ''}
      <input hidden type="file" accept="video/*"></div>` : '';
    this.root.innerHTML = `<div class="livingMenu ${screen ? '' : 'noTV'} ${date ? 'moviesOnly' : ''}" role="dialog" aria-label="${screen ? '客厅电视' : name}">
      <header><b class="tvPlace">1207\u3000/\u3000${screen ? '客厅' : '相聚'}</b><strong>${screen ? '今晚看什么' : name}</strong>
      <span>${screen ? `${tv.title} · 暂停中` : ''}</span><button data-tvback>返回 \u3000Esc</button></header>
      <main>${pick}${date ? '' : this.roster()}</main>
      <footer><span aria-live="polite">${this.message || (screen ? (date ? `和${names[h.together.active!.worker.actor.role]}一起` : '点空位选座，再点头像邀请。再点头像可离席。') : line)}</span>
      ${screen && playing ? '<button data-tvreset>从头开始</button>' : ''}
      <button data-tvgo>${screen ? launch + (p || tv.hasLocal ? ` · ${p?.title || '本地影片'}` : '') : '回到房间'} \u3000↗</button></footer></div>`;
    for (const el of this.root.querySelectorAll<HTMLButtonElement>('[data-channel]')) {
      const sample = poster(Number(el.dataset.channel));
      if (sample) el.querySelector('canvas')!.replaceWith(sample);
    }
    const scroller = this.root.querySelector('.tvRoster');
    if (scroller) scroller.scrollTop = y;
    const input = this.root.querySelector('input');
    if (input) input.onchange = () => {
      if (!input.files?.length || !this.root.contains(input)) return;
      tv.local(input.files[0]);
      this.done();
    };
  }
  private file() {
    this.root.querySelector('input')?.click();
  }
  private play(restart = false) {
    if (this.screen) {
      if (!programs[this.n] && !this.tv.hasLocal) return this.file();
      if (this.n !== this.tv.channel || restart) this.tv.tune(this.n);
      else if (this.tv.pause) this.tv.pause = false;
    }
    this.done();
  }
  key(k: string) {
    if (k === 'Escape' || k === 'KeyE') this.done();
    if (k === 'Enter' && !(document.activeElement instanceof HTMLButtonElement)) this.play();
    if (!this.screen || !k.startsWith('Arrow')) return;
    const ids = bands[this.tab];
    const i = ids.indexOf(this.n);
    const delta = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : k === 'ArrowUp' ? -2 : 2;
    this.n = ids[i < 0 ? 0 : (i + delta + ids.length * 2) % ids.length];
    this.paint();
    this.root.querySelector<HTMLElement>('[data-channel].is')?.scrollIntoView({ block: 'nearest' });
  }
  click(el: Element) {
    const button = el.closest('button');
    if (!button || button.disabled) return;
    const d = button.dataset;
    this.message = '';
    if ('tvback' in d) return this.done();
    if ('tvgo' in d || 'tvreset' in d) return this.play('tvreset' in d);
    if ('tvfile' in d) return this.file();
    if ('tverase' in d) { this.tv.clearMoments(); this.message = '已经清除这部影片的标记。'; }
    if ('tvclear' in d) { this.tv.clearFile(); this.n = programs.length; }
    if (d.chair) {
      this.chair = this.chair === d.chair ? undefined : d.chair;
      if (this.chair) this.message = '位置留好了，选一位室友吧。';
    }
    if (d.guest) {
      this.message = this.h.seats.invite(d.guest as Role, this.chair);
      if (this.chair && this.h.seats.at(this.chair)) this.chair = undefined;
    }
    if (d.tvtab) {
      this.tab = Number(d.tvtab);
      const items = bands[this.tab];
      if (!items.includes(this.n)) [this.n] = items;
    }
    if (d.channel) {
      if (!programs[Number(d.channel)] && !this.tv.hasLocal) return this.file();
      this.n = Number(d.channel);
    }
    this.paint();
  }
}
