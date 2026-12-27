import { fans, species, supporters } from './fans';
import { encounters } from './wild-stages';
import { wildlife } from './wildlife';
import { headshot } from './models';
import { skill } from './industry';
import { routeBook } from './itinerary';
import { clock, names, roster, Save } from './game';
import { Journal } from './storage';
import { claim, colors, medals, ready } from './achievements';

const profile = (s: Save) => `<div class="process">${[
    ['出击', s.runs],
    ['撤离', s.wins],
    ['住客', `${s.owned.length} / ${roster.length}`],
    ['最高带回', s.best],
    ['梦境最快', s.dreamBest ? clock(s.dreamBest) : '—'],
  ]
    .map(([k, n]) => `<div>${k}<b>${n}</b></div>`)
    .join('')}</div>`;
function collection(s: Save, filter: number) {
  const filters = ['全部', '已入住', '待带回'];
  const people = roster
    .map((r, i) => {
      const living = s.owned.includes(r);
      if ((filter === 1 && !living) || (filter === 2 && living)) return '';
      const info = living ? `带回 ${s.arrivals[i]} 次` : '尚未带回';
      return `<button class="${living ? 'resident' : ''}" data-profile="${i}" title="${names[r]} · ${skill[r]} · ${info}" aria-label="${names[r]}，${info}，查看干员"><img src="${headshot(r)}" alt="" draggable="false"><b>${names[r]}</b><small>${skill[r]}</small>${living ? `<i>${s.arrivals[i] > 1 ? `${s.arrivals[i] - 1}潜` : '✓'}</i>` : ''}</button>`;
    })
    .join('');
  const hint =
    s.owned.length === roster.length ? '全员到齐，点击可查看战技与陪练。' : '选择头像可查看战技、点名追猎或陪练。';
  return `<div class="collectionTools">${filters.map((x, i) => `<button data-owned="${i}" class="${i === filter ? 'selected' : ''}">${x}</button>`).join('')}<p>${hint}</p></div><div class="collection">${people || `<p>${filter === 1 ? '还没有住客。点名追猎，带回第一位干员。' : '已带回全员。'}</p>`}</div>`;
}
function fieldGuide() {
  const fights = encounters.map(({ role, place, tip, move }, i) => {
    const { name, color } = wildlife[role];
    return `<button data-encounter="${i}" style="--wild:${color}" aria-label="在${place}与${name}演练">
    <img src="${headshot(role)}" alt="" draggable="false">
    <span><small>0${i + 1}\u3000/\u3000${place}</small><b>${name}</b><span>${tip}</span><strong>练习 · ${move}\u3000↗</strong></span></button>`;
  });
  return `<p>选一处街区，和异兽单独过招。演练不消耗物资，只有正式出击能带回战利品。</p>
  <div class="encounters">${fights.join('')}</div>`;
}
function fanGuide() {
  const cards = species.map((fan, i) => {
    const { name, color, move, place, tip, flavor } = fans[fan];
    const role = supporters[fan];
    return `<article class="fanCard" style="--ink:${color}">
      <div class="habitat"><span>0${i + 1}</span>
        <button class="supporter" data-profile="${roster.indexOf(role)}" aria-label="查看应援干员${names[role]}">
          <img src="${headshot(role)}" alt="" draggable="false">应援 ${names[role]}<i>↗</i>
        </button>${place}</div>
      <button class="specimen" data-preview="${i}" aria-label="旋转查看${name}"><canvas width="384" height="384" aria-hidden="true"></canvas></button>
      <b>${name}</b><span class="story">${flavor}</span>
      <span class="counter"><strong>${move}</strong>${tip}</span>
      <div class="drill"><button data-preview="${i}" aria-label="查看${name}模型">查看模型</button><button data-fan="${i}" aria-label="与${name}单独演练">单独演练\u3000↗</button></div></article>`;
  });
  return `<div class="fanGuide">${cards.join('')}</div>
    <p class="fanNote">出击时会在不同街区遇到它们。击倒可得矿石，无法俘获。演练不消耗物资。</p>`;
}
function records(s: Save) {
  const theme = colors
    .map((c, i) => {
      const locked = s.claims.length < c.min;
      return `<button data-paint="${i}" ${locked ? 'disabled' : ''} class="${
        i === s.painter ? 'selected' : ''
      }"><span style="color:${c.swatch}">◆</span> ${c.title}${
        locked ? ` · ${c.min} 枚` : s.painter === i ? ' ✓' : ''
      }</button>`;
    })
    .join('');
  return `<p>领取纪念章会解锁背包配色。已收集 <em>${s.claims.length} / ${
    medals.length
  }</em></p><div class="paintKit">${theme}</div><div class="medals">${medals
    .map(([title, tip, total, value, ore, alloy], i) => {
      const n = Math.min(total, value(s));
      const paid = s.claims.includes(i);
      return `<button data-award="${i}" class="${paid ? 'paid' : n === total ? 'claim' : 'locked'}" ${
        paid || n < total ? 'disabled' : ''
      }><span class="insignia">${paid ? '★' : String(i + 1).padStart(2, '0')}</span><div><b>${title}</b><p>${
        tip
      }</p><small>${paid ? '已领取' : n === total ? '点击领取\u3000' : `${n} / ${total}\u3000·\u3000`}${
        !paid ? `${ore} 矿石${alloy ? `\u3000${alloy} 合金` : ''}` : ''
      }</small></div></button>`;
    })
    .join('')}</div>`;
}
function copyList(j: Journal) {
  const rows = j.copies();
  if (!rows.length) return '';
  return `<h3>分开的进度</h3><p>同时游玩时，本页会单独保存，最多保留三份。先关掉其他游戏页，再选要继续玩的进度。载入前可预览或导出，矿石与收藏不会合并。</p>${rows.map(({ id, data: s }) => {
    const time = new Date(s.lastShift).toLocaleString('zh-CN', { hour12: false });
    return `<div style="background:#1d3441;margin-top:6px;padding:9px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      <div style="flex:1;min-width:180px"><small>${time}</small><br><strong>${s.bank} 矿石 · ${s.alloy} 合金</strong>\u3000${s.owned.length} 位住客 · 撤离 ${s.wins} 次</div>
      <button data-export-copy="${id}">导出副本</button>${j.stored ? `<button data-copy="${id}">查看副本</button>` : ''}
    </div>`;
  }).join('')}`;
}
function transfer(j: Journal, remove: boolean) {
  const n = j.pending;
  const note = j.stored ? '游戏自动保存到此浏览器。' : '当前页面不能覆盖主存档，关页前可导出本页进度。';
  return `<h3>把出租屋带走</h3><p>${note}移动 HTML、切换浏览器或清理缓存前，请先导出。备份包含出租屋、住客、纪念章、设置与库存，出击中途的场景不会保存。</p><div class="actions"><button id="download">导出存档</button><button id="importFile" ${
    j.stored ? '' : 'disabled'
  }>选择存档文件</button><input id="file" type="file" hidden accept=".json,application/json">${
    j.previous && j.stored ? '<button id="restore">恢复上次导入前的存档</button>' : ''
  }</div><p><em>${remove && n ? '只移除这份副本，主存档和导入前的备份都不会改变。' : j.notice}</em></p>${
    n && j.stored
      ? `<h3>${j.selectingCopy ? '副本' : '待载入'}\u3000${n.bank} 矿石 · ${n.alloy} 合金</h3>${profile(n)}${remove
        ? '<button id="confirmRemove">确认移除副本</button>'
        : `<button class="primary" id="confirmFile">${j.selectingCopy ? '载入副本并重启' : j.recover ? '确认恢复' : '确认导入'}</button>${j.selectingCopy ? '<button id="removeCopy">移除副本…</button>' : ''}`}
        <button id="cancelFile">取消</button>`
      : copyList(j)
  }`;
}
const tabs = ['record', 'backupTab', 'routeTab', 'guestTab', 'wildTab', 'fanTab'];
export class Archive {
  tab = 0;
  filter = 0;
  private removing = false;
  constructor(public j: Journal) {}
  label() {
    const count = ready(this.j.data);
    const copy = this.j.copies().length ? '\u3000有副本' : '';
    return `街区档案${copy}${count ? `\u3000✦${count}` : ''}`;
  }
  html() {
    const { j } = this;
    const s = j.data;
    return `<div class="workshop archive"><div class="inventory"><em>${s.bank}</em> 矿石\u3000<em>${
      s.alloy
    }</em> 合金</div><small>五星街\u3000/\u3000柳州生活手册</small><h3>街区档案</h3>${profile(
      s,
    )}<nav><button id="record" class="${this.tab === 0 ? 'selected' : ''}">纪念章\u3000${s.claims.length} / ${
      medals.length
    }</button><button id="guestTab" class="${this.tab === 3 ? 'selected' : ''}">干员图鉴</button><button id="wildTab" class="${this.tab === 4 ? 'selected' : ''}">街区异兽</button><button id="fanTab" class="${this.tab === 5 ? 'selected' : ''}">应援怪</button><button id="routeTab" class="${this.tab === 2 ? 'selected' : ''}">战绩与路线码</button><button id="backupTab" class="${
      this.tab === 1 ? 'selected' : ''
    }">存档管理${j.copies().length ? ' · 副本' : ''}</button><button id="backTitle">Esc\u3000主菜单</button></nav><article>${
      this.tab === 5 ? fanGuide() : this.tab === 4
        ? fieldGuide()
        : this.tab === 3
          ? collection(s, this.filter)
        : this.tab === 1
          ? transfer(j, this.removing)
          : this.tab === 2
            ? routeBook(s)
            : records(s)
    }</article></div>`;
  }
  handle(target: HTMLElement) {
    const b = target.closest('button');
    if (!b) return false;
    const { j } = this;
    const s = j.data;
    if (b.id === 'removeCopy' && j.selectingCopy) {
      this.removing = true;
      return true;
    }
    if (b.id === 'confirmRemove' && this.removing) {
      this.removing = false;
      j.removeCopy();
      return true;
    }
    this.removing = false;
    const id = b.dataset.copy || b.dataset.exportCopy;
    if (id) {
      const item = j.copies().find(c => c.id === id);
      if (!item) j.notice = '这份副本已移除。';
      else if (b.dataset.copy) j.previewCopy(item);
      else j.download(item.data);
      return true;
    }
    if (b.dataset.award !== undefined) {
      claim(s, Number(b.dataset.award));
      j.commit();
    } else if (b.dataset.paint !== undefined) {
      const n = Number(b.dataset.paint);
      if (colors[n]?.min <= s.claims.length) {
        s.painter = n;
        j.commit();
      }
    } else if (b.dataset.owned !== undefined) {
      this.filter = Number(b.dataset.owned);
    } else if (tabs.includes(b.id)) {
      if (b.id === 'guestTab') this.filter = 0;
      this.tab = tabs.indexOf(b.id);
      j.pending = null;
      j.notice = '';
    } else if (b.id === 'download') {
      j.download();
      return false;
    } else if (b.id === 'importFile') {
      document.getElementById('file')!.click();
      return false;
    } else if (b.id === 'restore') j.restore();
    else if (b.id === 'confirmFile') j.apply();
    else if (b.id === 'cancelFile') {
      j.pending = null;
      j.notice = '';
    } else return false;
    return true;
  }
}
