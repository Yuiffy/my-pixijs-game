import { mealLine, mealButton } from './pantry';
import { availableWeapon } from './loadout';
import {
  potential,
  schedule,
  shifts,
  oreFloors,
  alloyFloors,
  production,
  manualAssignment,
  canAssist,
  teams,
  available,
  buy,
  cost,
  Job,
  jobInfo,
  jobs,
  stations,
  skill,
  purchasable,
  rates,
} from './industry';
import { outingMenu } from './square-menu';
import { park, bikePrice, bikeLimit, vanPrice } from './dispatch';
import { interestLabel } from './pastimes';
import { techNodes, tree, unlockTech } from './home-tech';
import { headshot } from './models';
import { factory, lines, forecast } from './plant';
import { decorLimit } from './home-catalogue';
import { catalogue, decor } from './furnish';
import { canBuild, construction, build } from './network';
import { services } from './support';
import { names, Role, Save, weapons } from './game';

const products: [string, string, string][] = [
  ['room', '扩租', '工坊开放冶炼与制造，客厅开放回收与侦察'],
  ['gear', '强化战备', '每级增加 9 生命与 4% 伤害'],
  ['rig', '矿机改装', '提高采矿速度，2 级额外携带 1 份补给'],
  ['belt', '运输带', '加速采矿与冶炼，支持 10 分钟离线生产'],
  ['radio', '电台', '每局额外获得 18 秒全图侦察'],
  ['alloy', '熔炼合金', '手动将矿石熔炼为 1 合金'],
  ['kit', '打包补给', '出击额外补给，最多储备 5 个'],
  ['blade', '打造强化刃', '本局伤害提升 20%，最多储备 3 把'],
];
function gearProgress(s: Save) {
  if (s.level >= 8) return '已满级 · 生命 +72 · 伤害 +32%';
  const [ore, alloy] = cost(s, 'gear');
  const missing = [ore > s.bank ? `${ore - s.bank} 矿` : '', alloy > s.alloy ? `${alloy - s.alloy} 合金` : ''].filter(Boolean);
  return `${missing.length ? `差 ${missing.join('、')}` : '可强化'} · 生命 +9 · 伤害 +4%`;
}
export class Workshop {
  tab = 0;
  arranged = false;
  specialty = 0;
  redraw = 0;
  review = 0;
  pending = 0;
  stock = '';
  upgraded = false;
  tick(dt: number) {
    const { s } = this;
    if (!s.owned.length) return;
    const n = Math.max(1, Math.ceil(dt * 10));
    const speeds = rates(s);
    for (let i = 0; i < n; i++) production(s, dt / n, speeds);
    this.pending += dt;
    if (this.pending > 7) {
      this.pending = 0;
      this.persist();
    }
    this.redraw -= dt;
    this.review -= dt;
    if (this.redraw > 0) return;
    this.redraw = 0.1;
    const panel = document.querySelector<HTMLElement>('.workshop');
    if (!panel) return;
    if (this.tab === 5) {
      panel.querySelectorAll<HTMLButtonElement>('[data-park]').forEach(el => {
        el.disabled = !s.room || (el.dataset.park === 'bike' ? s.mopeds >= bikeLimit || s.bank < bikePrice(s) : s.van || s.bank < vanPrice);
      });
    }
    if (this.tab === 6) {
      document.getElementById('plant')!.innerHTML = lines(s);
      if (this.review <= 0) {
        document.getElementById('prediction')!.innerHTML = forecast(s);
        this.review = 1;
      }
    }
    const snapshot = [s.bank, s.alloy, s.produced, s.kits, s.blades, s.scans].join('/');
    if (snapshot === this.stock) return;
    this.stock = snapshot;
    const update = (k: string, v: number) => {
      const el = document.getElementById(k);
      if (el) el.textContent = String(v);
    };
    update('bankValue', s.bank);
    panel.querySelectorAll<HTMLButtonElement>('button.open[data-tech]').forEach(el => {
      el.disabled = s.bank < techNodes[Number(el.dataset.tech)].cost;
    });
    update('metalValue', s.alloy);
    update('totalMine', s.produced + s.manual * 2 + Math.floor(s.manual / 5) * 3);
    update('kitValue', s.kits);
    update('bladeValue', s.blades);
    update('scanValue', s.scans);
    panel.querySelectorAll<HTMLButtonElement>('button[data-buy]').forEach((el) => {
      const k = el.dataset.buy!;
      el.disabled = !purchasable(s, k);
      if (k === 'gear') el.querySelector('p')!.textContent = gearProgress(s);
      if (k === 'kit' || k === 'blade' || k === 'alloy') {
        const level = k === 'kit' ? s.kits : k === 'alloy' ? s.alloy : s.blades;
        const full = k === 'kit' ? 5 : k === 'alloy' ? 99 : 3;
        const lock = k !== 'kit' && s.room < 1;
        const price = k === 'kit' ? '6 矿' : k === 'alloy' ? '8 矿' : '1 合金';
        const field = el.querySelector('span')!;
        const next = level >= full ? '已满' : lock ? '需工坊' : price;
        if (field.textContent !== next) field.textContent = next;
      }
    });
    panel.querySelectorAll<HTMLButtonElement>('button[data-decor]').forEach((el) => {
      el.disabled = s.layout.length >= decorLimit || s.bank < decor[Number(el.dataset.decor)].cost;
    });
    panel.querySelectorAll<HTMLButtonElement>('button[data-project]').forEach((el) => {
      el.disabled = !canBuild(s, Number(el.dataset.project));
    });
  }
  constructor(
    public s: Save,
    public persist: () => void,
  ) {}
  html(where?: (role:Role)=>string) {
    const { s } = this;
    if (!s.owned.some((r) => skill[r] === jobs[this.specialty])) this.specialty = 0;
    const plan = teams(s);
    const rate = rates(s, plan);
    const upgrades = products
      .map(([k, t, desc], i) => {
        const [ore, alloy] = cost(s, k);
        const level = [s.room, s.level, s.rig, s.belt, s.radio, s.alloy, s.kits, s.blades][i];
        const cap = [2, 8, 6, 3, 1, 99, 5, 3][i];
        const req = [0, 0, 0, 1, 2, 1, 0, 1][i];
        const locked = s.room < req;
        const price =
          level >= cap
            ? '已满'
            : locked
              ? req === 1
                ? '需工坊'
                : '需客厅'
              : [ore ? `${ore} 矿` : '', alloy ? `${alloy} 合金` : ''].filter(Boolean).join(' + ');
        return `<button data-buy="${k}" ${purchasable(s, k) ? '' : 'disabled'}><span>${price}</span><b>${t}${
          i === 0 ? (s.room === 0 ? '工坊' : s.room === 1 ? '客厅' : '完成') : i <= 4 ? ` Lv.${level}` : ''
        }</b><p>${k === 'gear' ? gearProgress(s) : desc}</p></button>`;
      })
      .join('');
    const team = s.owned.filter((r) => !this.specialty || skill[r] === jobs[this.specialty]);
    const filters =
      s.owned.length > 7
        ? `<div class="teamFilters">${stations.map((j, i) => `<button data-duty="${i}" class="${this.specialty === i ? 'selected' : ''}" ${i && !s.owned.some((r) => skill[r] === j) ? 'disabled' : ''}>${i ? j : '全部'}${i ? '' : ` ${s.owned.length}`}</button>`).join('')}</div>`
        : '';
    const face = (r: Role) => `<img class="member" src="${headshot(r)}" alt="" draggable="false">`;
    const staff = team
      .map((r) => {
        const help = plan.helpers[r];
        const auto = canAssist(s);
        const hidden = s.hiddenResidents.includes(r);
        const waiting = !hidden && auto && s.jobs[r] === '休息' && !s.onBreak.includes(r);
        const state = hidden ? '隐藏' : waiting ? '协作' : s.jobs[r];
        const description = hidden ? "不在屋内出现，不参与生产或排班" : help
          ? `协助${names[plan.leads[help.index]!]} · ${help.job}提速 ${help.points}%`
          : waiting
            ? '等待负责岗位的住客上岗'
            : jobInfo[jobs.indexOf(s.jobs[r] || '休息')];
        const options = jobs.map((j, i) => {
          const closed = !available(s, j);
          const busy = !!i && plan.leads[i] && plan.leads[i] !== r;
          const txt =
            (i ? j : '闲逛') + (skill[r] === j ? ' ★' : '') + (closed ? (j === '清洁' ? ' · 需二楼' : ' · 待扩租') : busy ? ' · 换班' : '');
          return `<option ${state === j ? 'selected ' : ''}${closed ? 'disabled' : ''} value="${j}">${txt}</option>`;
        });
        if (auto) options.splice(
            1,
            0,
            `<option ${waiting ? 'selected' : ''} value="协作">协作${help ? ` · ${help.job}` : ''}</option>`,
          );
        options.push(`<option value="隐藏" ${hidden ? 'selected' : ''}>隐藏</option>`);
        return `<div class="employee">${face(r)}<select aria-label="${names[r]}岗位" data-role="${r}">${options.join('')}</select><b title="${mealLine(r)}">${names[r]}</b> <small>${potential(s, r)}潜 · 擅长${skill[r]}</small><p class="${help ? 'helper' : ''}">${description} · 喜欢${interestLabel(s, r)}</p>${!hidden && where ? `<button data-meet="${r}">去找她\u3000↗\u3000${where(r)}</button>` : ''}</div>`;
      })
      .join('');
    const instructions =
      s.owned.length > 7
        ? `<button id="autoTeam">自动协作 · ${s.autoTeam ? '开' : '关'}</button>${plan.total} 人帮工，同岗 +20%，跨岗 +10%。`
        : '擅长岗位提速 60%。';
    const gear = weapons
      .map(
        (w, i) => `<button data-weapon="${i}" ${availableWeapon(s, i) ? '' : 'disabled'} class="${
            s.gear === i ? 'selected' : ''
          }">${w}\u3000${s.gear === i ? '✓' : s.unlock.includes(i) ? '' : '未带回'}</button>`,
      )
      .join('');
    const belt = `<div class="process"><div title="当前矿机每分钟产量，未扣除加工消耗">矿机产量<b>${Math.round(rate[1] * 60)} 矿 / 分</b></div><div title="持续供矿时的每分钟冶炼能力，净增请看生产页">冶炼上限<b>${
      Math.round(rate[3] * 60 * 10) / 10
    } 合金 / 分</b></div><div>强化刃<b><span id="bladeValue">${s.blades}</span> / 3</b></div><div>药箱<b><span id="kitValue">${s.kits}</span> / 5</b></div><div>侦察<b><span id="scanValue">${s.scans}</span> / 3</b></div></div>`;
    const support = team
      .map((r) => {
        const spec = services[r]!;
        return `<button class="${s.support === r ? 'selected' : ''}" data-support="${r}">${face(r)}<span>${
          spec.cd
        } s</span><b>${names[r]}\u3000${spec.name}${s.support === r ? ' ✓' : ''}</b><p>${potential(s, r)}潜 · ${spec.tip}</p></button>`;
      })
      .join('');
    const content = [
      `<p>${this.upgraded ? `<em>战备 Lv.${s.level} · 下次出击生命 +${s.level * 9}、伤害 +${s.level * 4}%（累计）</em>` : `自动冶炼保留 ${s.oreFloor} 矿石。打开「生产」可自动排班、查看产出和设置留存。`}</p><div class="products">${upgrades}</div>`,
      `<p>${instructions} 「${shifts[s.rota].name}」换岗转手动。屋内 ${s.owned.length - s.hiddenResidents.length}/${s.owned.length} 人。隐藏会停工。</p>${filters}<div class="products staff">${
        staff || '<p>暂时没有住客。在五星街击倒干员，按 E 俘获后撤离。也可以先去窗边操作矿机。</p>'
      }</div>`,
      `<h3>出击武器\u3000<button id="outfitter">主角换装\u3000↗</button>${mealButton(s)}</h3><p>撤离时带回的武器可永久选用。武器箱内的额外效果只在当局生效。</p>${
        gear
      }<h3>生产与消耗</h3><button id="autoForge">自动冶炼和制造\u3000${
        s.autoForge ? '开' : '关'
      }</button><button id="autoPack">出击自动装包\u3000${
        s.autoPack ? '开' : '关'
      }</button><p>开启后每局自动带走 1 把强化刃、1 份补给和 1 次侦察，库存不足时跳过。侦察期间 M 显示全图敌人。</p>`,
      `<p>按 G 放技能后并肩作战 6 秒。重复带回每次 +1 潜，支援伤害和工作效率各 +1%。${s.support ? `当前 <em>${names[s.support]} · ${services[s.support]!.name}</em>` : '请选择一名住客。'}</p>${filters}<div class="products staff">${
        support || '<p>带回一名干员后即可解锁。</p>'
      }</div>`,
      construction(s),
      this.tab === 5 ? catalogue(s, this.arranged) : '',
      this.tab === 6 ? factory(s) : '',
      this.tab === 7 ? tree(s) : '',
      this.tab === 8 ? outingMenu(s) : '',
    ][this.tab];
    return `<div class="workshop"><div class="inventory"><em id="bankValue">${s.bank}</em> 矿石\u3000<em id="metalValue">${s.alloy}</em> 合金</div><small>柳州\u3000/\u3000${
      ['单间', '双间工坊', '整层据点'][s.room]
    }</small><h3>我的出租屋\u3000<span>${s.owned.length} 名住客\u3000·\u3000累计开采 <span id="totalMine">${
      s.produced + s.manual * 2 + Math.floor(s.manual / 5) * 3
    }</span></span></h3>${belt}<nav>${['建设', '岗位', '战备', '支援', '工程', '布置', '生产', '科技树', '约会']
      .map((n, i) => `<button data-tab="${i}" class="${i === this.tab ? 'selected' : ''}">${n}</button>`)
      .join('')}</nav><article>${
      content
    }</article><div class="actions"><button class="primary" id="house">返回</button><button id="launch">出击五星街\u3000↗</button><button id="studio">宅家相机</button><button id="title">主菜单</button><label class="homeVolume" for="homeVolume">游戏音量 <input id="homeVolume" type="range" min="0" max="1" step="0.05" value="${s.volume}"></label></div></div>`;
  }
  handle(b: HTMLElement) {
    const data = b.closest('button')?.dataset;
    if (!data) return false;
    if (data.duty !== undefined) {
      this.specialty = Number(data.duty);
      return true;
    }
    if (data.roomlist !== undefined) { this.arranged = data.roomlist === '1'; return true; }
    if (data.tab !== undefined) {
      this.upgraded = false;
      this.tab = Number(data.tab);
      this.arranged = false;
      this.specialty = 0;
    } else if (data.park !== undefined) {
      if (!park(this.s, data.park)) return true;
    } else if (data.tech !== undefined) {
      const index = Number(data.tech);
      if (!unlockTech(this.s, index)) return true;
      if (techNodes[index].id === 'loft' && this.s.rota) schedule(this.s);
    } else if (data.rota !== undefined) schedule(this.s, Number(data.rota));
    else if (data.ore !== undefined && oreFloors.includes(Number(data.ore))) this.s.oreFloor = Number(data.ore);
    else if (data.alloy !== undefined && alloyFloors.includes(Number(data.alloy))) this.s.alloyFloor = Number(data.alloy);
    else if (data.support && this.s.owned.includes(data.support as Role)) this.s.support = data.support as Role;
    else if (data.theme !== undefined) this.s.style = Number(data.theme);
    else if (data.project !== undefined) build(this.s, Number(data.project));
    else if (data.buy) {
      const before = this.s.level;
      buy(this.s, data.buy);
      this.upgraded = this.s.level > before;
    } else if (data.weapon !== undefined && availableWeapon(this.s, Number(data.weapon))) this.s.gear = Number(data.weapon);
    else if (b.id === 'autoTeam' && this.s.owned.length > 7) this.s.autoTeam = !this.s.autoTeam;
    else if (b.id === 'autoPack') this.s.autoPack = !this.s.autoPack;
    else if (b.id === 'autoForge') this.s.autoForge = !this.s.autoForge;
    else return false;
    this.persist();
    return true;
  }
  setRole(el: HTMLSelectElement) {
    const r = el.dataset.role as Role;
    manualAssignment(this.s, r, el.value as Job | '协作' | '隐藏');
    this.persist();
  }
}
