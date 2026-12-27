import { pantryStyle } from './pantry-style';
import { headshot } from './models';
import { dishes, favourites, reheat, specialty, validMeal } from './provisions';
import type { Save, Role } from './game';
import { names } from './entity';
import type { House } from './house';

declare const assets: Record<string, string>;
export function initMeals() {
  const style = document.createElement('style');
  style.textContent = pantryStyle;
  document.head.appendChild(style);
}
export function applyFoodSheet(el: HTMLElement) {
  if (!el.style.getPropertyValue('--food')) el.style.setProperty('--food', `url("${assets['menu48.png']}")`);
}
const mood = ['急救', '烘焙', '汤锅', '粉店', '茶饮', '外卖', '外卖', '主食', '冰柜'];
const voices = ['', '岁己、瑞娅', '栞栞', '七海', '岁己', '岁己', '岁己', '岁己', ''];
const position = (id: number) => `${(id % 3) * 50}% ${Math.floor(id / 3) * 50}%`;
function stat(label: string, n: string, unit = '') {
  return `<div><span>${label}</span><b>${n}<i>${unit}</i></b></div>`;
}
export function mealLine(r: Role) {
  const likes = favourites(r);
  return likes.length ? likes.map((id) => dishes[id].name).join('、') : '';
}
export function mealBadge(id: number, width = 33) {
  return `<i class="rationBadge" style="width:${width}px;height:${width}px;background-position:${position(id)}"></i>`;
}
export function mealButton(s: Save) {
  return `<button id="pantry">出击补给\u3000<b>${dishes[s.ration].name}</b></button>`;
}

// Keep the atlas URL in a single rule. Repeating it on each tile would
// create several megabytes of markup each time the offline menu opens.
export class Pantry {
  choice: number;
  hot = false;
  constructor(private root: HTMLElement, private save: Save, private home?: House) {
    this.choice = home ? home.using?.dish || save.supper : save.ration;
    root.className = 'center pantry';
    this.paint();
  }
  get eating() {
    return !!this.home;
  }
  surprise() {
    // Home-only. A change of menu must not touch raid randomness.
    this.choose(1 + ((this.choice + Math.floor(Math.random() * (dishes.length - 2))) % (dishes.length - 1)));
  }
  choose(id: number) {
    if (id !== this.choice) this.hot = false;
    if (validMeal(id) || (!this.home && id === 0)) this.choice = id;
    this.paint();
  }
  apply() {
    if (this.home) {
      this.save.supper = this.choice;
      this.home.serve(this.choice);
      if (this.hot) this.home.dinner.spicy();
    } else this.save.ration = this.choice;
  }
  private paint() {
    const n = this.choice;
    const d = dishes[n];
    const { home } = this;
    const saved = home ? this.save.supper : this.save.ration;
    const table = home?.using?.act === 'dine';
    const oven = home?.using?.act === 'reheat' && reheat(n);
    const surprise = home ? `<button data-surprise><svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(16,24,24)"><rect x="7" y="7" width="34" height="34" rx="8" fill="#eedbc1"/><circle cx="16" cy="16" r="3.5"/><circle cx="32" cy="16" r="3.5"/><circle cx="24" cy="24" r="4" fill="#cc5238"/><circle cx="16" cy="32" r="3.5"/><circle cx="32" cy="32" r="3.5"/></g></svg><strong>换个口味</strong><span>随机选一道</span></button>` : '';
    const list = dishes.map((meal, i) => {
      if (!i && home) return '';
      return `<button data-dish="${i}" aria-pressed="${i === n}" aria-label="${meal.name}">
        <i style="background-position:${position(i)}"></i><strong>${meal.name}</strong>
        <span>${home ? mood[i] : `+${meal.hp}\u3000${meal.seconds} 秒`}</span>${i === saved && !home ? '<em>已装备</em>' : ''}
      </button>`;
    }).join('');
    const guests = table ? home.diners() : [];
    const chilli = home && home.using?.act !== 'drink' && [3, 5, 7].includes(n) && home.dinner.canSpice;
    const wait = chilli ? home.dinner.cooldown : 0;
    const sauce = chilli ? `<label class="chilli">
      <input type="checkbox" data-chilli ${this.hot ? 'checked' : ''} ${wait ? 'disabled' : ''}>
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24"><path fill="#ff7458" d="M2 20.5C16 23 21 11 18 7l-3-1C12 7 15 14 2 20.5Z"/><path fill="#75d197" d="M12 8c1-3 3-4 5-3l1-4 2 .6-1.6 4.1 2 4.7-4-2.6-1.6 1.4-.6-1.8Z"/></svg>
      <b>加一勺魔鬼辣</b><span>${home?.dinner.tasting ? '大家还没缓过来' : wait ? `${wait} 秒后再试` : '请大家尝一口'}</span></label>` : '';
    const friends = table ? `<div class="diners"><small>喊人来吃</small>${guests.length ? guests.map(({ role, dish }) => `<button data-joinmeal="${role}" title="${dishes[dish].name}"><img src="${headshot(role)}" alt="">${names[role]}<span>${dishes[dish].name}</span>＋</button>`).join('') :
          '<span>有空位时，可以邀请闲逛的住客。</span>'}</div>` : '';
    const extra = specialty(d);
    const action = !home ? '装进背包' : oven ? '叮一下再吃' : n === 6 ? '只点一杯可乐' : n === 5 ? '下单外卖' : n === 4 ? '来杯果茶' : n === 8 ? '拿支雪糕' : '来一份';
    this.root.innerHTML = `<section class="pantrySheet ${home ? 'atHome' : ''}">
      <div class="pantryMenu"><header><div><small>五星街\u3000/\u3000${home ? '家常菜单' : '随身口粮'}</small>
        <h2>${home ? '想吃点什么？' : '出击补给'}</h2></div><button data-mealback>返回\u3000Esc</button></header>
        <div class="pantryList">${list}${surprise}</div>
      </div>
      <div class="platter">
        <div class="dishPhoto" style="background-position:${position(n)}"></div>
        <small>${mood[n]}${voices[n] ? `\u3000/\u3000${voices[n]}喜欢` : ''}</small>
        <h3>${d.name}</h3>
        <p>${d.note}</p>${sauce}
        ${home ? friends : `<div class="dishStats">${stat('回复生命', `+${d.hp}`)}${stat('使用时间', String(d.seconds), '秒')}${extra ? stat('额外效果', extra) : ''}</div>`}
        <footer><span>${home ? this.hot ? '这一份请大家分着尝。' : table ? '每个人会点自己喜欢的。' : '在家吃不消耗出击补给。' : '下次出击按 R 使用，捡到补给也按这份装。'}</span>
        <button data-mealapply>${action}\u3000↗</button></footer>
      </div></section>`;
    const sheet = this.root.querySelector<HTMLElement>('.pantrySheet')!;
    applyFoodSheet(sheet);
    const toggle = sheet.querySelector<HTMLInputElement>('[data-chilli]');
    toggle?.addEventListener('change', () => {
      this.hot = toggle.checked;
      const note = sheet.querySelector<HTMLElement>('footer span')!;
      note.textContent = this.hot ? '这一份请大家分着尝。' : table ? '每个人会点自己喜欢的。' : '在家吃不消耗出击补给。';
    });
    sheet.querySelector<HTMLElement>('button[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
  }
  invite(id: string) {
    const guest = this.home?.diners().find((w) => w.role === id);
    if (!guest || !this.home) return;
    if (this.home.inviteDiner(guest.role)) {
      this.paint();
      const label = this.root.querySelector<HTMLElement>('footer span')!;
      label.textContent = `${names[guest.role]}要了一份${dishes[guest.dish].name}，开饭后过来。`;
    }
  }
  key(k: string) {
    const step = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : k === 'ArrowUp' ? -3 : k === 'ArrowDown' ? 3 : 0;
    if (!step) return;
    const start = this.home ? 1 : 0;
    const count = dishes.length - start;
    this.choose(start + ((this.choice - start + step + count) % count));
  }
}
