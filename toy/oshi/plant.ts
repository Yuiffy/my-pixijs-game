import type { Save } from './game';
import { names } from './entity';
import {
  stations as jobs,
  shifts,
  oreFloors,
  alloyFloors,
  rates,
  production,
  available,
  worker,
  skill,
  teams,
} from './industry';

function blocked(s: Save, i: number) {
  if (!available(s, jobs[i])) return '待扩租';
  if (!worker(s, jobs[i])) return '空岗';
  if ((i === 3 || i === 4) && !s.autoForge) return '已暂停';
  if (i === 2) return worker(s, '采矿') || worker(s, '冶炼') ? '持续加速' : '待开机';
  if ((i === 3 || i === 7) && s.alloy >= 99) return '合金已满';
  if (i === 3 && s.bank < s.oreFloor + 6) return '等待矿石';
  if (i === 4 && s.blades >= 3 && !s.projects.includes(3)) return '库满';
  if (i === 4 && s.alloy <= s.alloyFloor) return '等待合金';
  if (i === 5 && s.kits >= 5) return '库满';
  if (i === 6 && s.scans >= 3) return '库满';
  return '';
}
const output = (s: Save) => [
  '',
  '矿石',
  '加速',
  '合金',
  s.blades >= 3 && s.projects.includes(3) ? '批发' : '强化刃',
  '药包',
  '侦察',
  '合金',
];
export function lines(s: Save) {
  const plan = teams(s);
  const rate = rates(s, plan);
  const labels = output(s);
  return jobs
    .map((j, i) => {
      if (i === 0) return '';
      const r = plan.leads[i];
      const status = blocked(s, i);
      const speed = r && skill[r] === j;
      const operating = !status || status === '持续加速';
      const eta = status || `${Math.max(0.1, (1 - s.progress[i]) / rate[i]).toFixed(1)}s`;
      const pct = i === 2 && operating ? 100 : Math.round(s.progress[i] * 100);
      const helpers = plan.count[i] ? `<small title="${plan.count[i]} 人协作">+${plan.modifier[i]}%</small>` : '';
      return `<div class="machine ${operating ? 'active' : ''}"><b>${j}${helpers}</b><span>${
        r ? names[r] + (speed ? ' ★' : '') : '—'
      }</span><div class="belt"><div style="width:${pct}%"></div></div><span>${labels[i]}</span><strong>${
        eta
      }</strong></div>`;
    })
    .join('');
}
const inventory = (s: Save) => [s.bank, s.alloy, s.blades, s.kits, s.scans];
export function forecast(s: Save) {
  const copy = { ...s, progress: s.progress.slice() };
  const initial = inventory(s);
  const speeds = rates(copy);
  for (let i = 0; i < 600; i++) production(copy, 0.1, speeds);
  return inventory(copy)
    .map((v, i) => {
      const diff = v - initial[i];
      return `<span>${['矿石', '合金', '强化刃', '药包', '侦察'][i]} <b>${diff > 0 ? '+' : ''}${diff}</b></span>`;
    })
    .join('');
}
const row = (name: string, values: number[], attr: string, selected: number) => `<div><span>${name}</span>${values
    .map((n) => `<button data-${attr}="${n}" class="${n === selected ? 'selected' : ''}">${n}</button>`)
    .join('')}</div>`;
export function factory(s: Save) {
  const chosen = shifts[s.rota];
  const plan = teams(s);
  const teamwork =
    s.owned.length > 7
      ? `<button id="autoTeam" class="${s.autoTeam ? 'selected' : ''}">自动协作 · ${s.autoTeam ? `${plan.total} 人` : '关'}</button>`
      : '';
  const tabs = shifts
    .map((v, i) => `<button data-rota="${i}" class="${i === s.rota ? 'selected' : ''}">${v.name}</button>`)
    .join('');
  return (
    `<div class="factory"><div class="shifts">${tabs}${teamwork}</div><p>${chosen.tip}${
      s.rota ? ' 新住客加入或扩租后自动重新排班。手动换岗可停止自动排班。' : ''
    }</p>` +
    `<div id="plant">${lines(s)}</div><div class="reserves">${row('保留矿石', oreFloors, 'ore', s.oreFloor)}${row(
      '保留合金',
      alloyFloors,
      'alloy',
      s.alloyFloor,
    )}<button id="autoForge">${s.autoForge ? '暂停加工' : '恢复加工'}</button></div>` +
    `<p>${plan.total ? '协作加成按专长分配，点击「岗位」可调整。' : ''}留存仅限制自动冶炼和制造。6 矿石 → 1 合金 → 1 强化刃。</p>` +
    `<div class="forecast"><small>预计下分钟净增</small><div id="prediction">${forecast(s)}</div></div></div>`
  );
}
