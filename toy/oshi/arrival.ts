import type { Game } from './game';
import { Role, names, roster, clock } from './entity';
import { copyField, dayInfo } from './itinerary';
import { payout } from './hunt';
import { skill, duty, purchasable } from './industry';
import { services } from './support';
import { zone } from './world';

export const celebrating = (g: Game) => g.mode === 'result' && g.won && !g.dream && !!g.captive;

export const recoveredAlloy = (g: Game) => (g.won ? g.bonus + (g.boss ? 3 : 0) : 0);

// The locker already credited sent ore. Production can also change the bank
// during a raid, so report only what this extraction actually deposited.
function deliveryReceipt(g: Game) {
  if (!g.express?.paid) return '';
  const next = purchasable(g.save, 'gear') ? '回家按 B → 建设，可强化战备。' : '';
  return `已含加急奖励 25 矿、1 合金。${next}`;
}
export function settlementNote(g: Game) {
  let text = payout(g);
  if (g.won && g.dig.completed) text += '已打通百货天台货梯。';
  if (g.post.sent) text += `已提前寄回 ${g.post.sent} 矿石。`;
  if (!g.won) {
    const lost = g.player.bag - g.earned;
    if (g.earned) text += `零钱袋保住了 ${g.earned} 矿石。`;
    text += lost ? `遗失 ${lost} 矿石。` : '没有损失矿石。';
    return `${text}已入库的矿石不受影响。`;
  }
  const alloy = recoveredAlloy(g);
  const goods = [g.earned ? `${g.earned} 矿石` : '', alloy ? `${alloy} 合金` : ''].filter(Boolean);
  if (goods.length) text += `${goods.join('、')}已入库。`;
  else if (!g.post.sent) text += '本次撤离未携带矿石或合金。';
  if (g.express?.paid) return text + deliveryReceipt(g);
  if (g.save.wins === 1) text += '回出租屋按 B 看库存，选「战备」换补给。';
  return text;
}

export function summaryOf(g: Game, role: Role) {
  const s = g.save;
  const count = s.arrivals[roster.indexOf(role)];
  const record = g.secondRecovery?.role === role ? g.secondRecovery : g.recovery;
  const first = record?.first ?? count === 1;
  const post = duty(s, role);
  const work = first ? (post === '休息' ? '正在出租屋休息' : `已上岗 · ${post}`) : `支援伤害、工作效率 +${count - 1}% · ${post}`;
  const status = first ? '首次入住' : `再次带回 · ${count - 1} 潜`;
  return {
    name: names[role],
    work,
    status,
    first,
    count,
    award: record?.award || '平安到家',
    story: record?.story || '赶上了五星街的末班车。',
    where: record?.place || zone(g.player),
    when: clock(record?.at ?? g.time),
    route: `${g.raidName} → ${g.doors[g.extractAt]?.name || zone(g.player)}`,
    alloy: recoveredAlloy(g),
  };
}

export function introduction(g: Game, role: Role, buttons: string) {
  const t = summaryOf(g, role);
  const other = g.secondRecovery && summaryOf(g, g.secondRecovery.role);
  const ability = services[role]!;
  const guests = other
    ? [t, other].map((who) => `<div class="newcomer" style="margin-block:.55em"><strong>${who.name} · ${who.status}</strong> ${who.work}</div>`).join('')
    : `<div class="newcomer"><strong>${t.status}</strong> ${t.work}<i></i>擅长${skill[role]}<i></i>支援技「${ability.name}」</div>`;
  const stories = other
    ? [t, other].map((who) => `<div style="margin-block:.25em"><b>${who.name} · ${who.award}</b><time>${who.when} · ${who.where}</time></div>`).join('')
    : `<div><b>${t.award}</b><time>${t.when} · ${t.where}</time></div><p>${t.story}</p>`;
  const actions = [
    payout(g),
    deliveryReceipt(g),
    g.daily ? `今日追猎 · ${g.extraDaily ? '已含首胜 2 合金 · ' : ''}${dayInfo(g.save, g.daily)}` : '',
    g.dig.completed ? '百货天台货梯已开通。' : '',
    g.post.sent ? `另寄回 ${g.post.sent} 矿石。` : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `<article class="arrival">
  <div class="boarding"><b>✓ 成功撤离</b><span>柳州 · 五星街</span><span>${t.route}</span><time>${clock(g.time)}</time></div>
  <h2${other ? ' style="font-size:min(4vw,52px)"' : ''}>俘获 <em>${t.name}${other ? `、${other.name}` : ''}</em></h2>
  ${guests}
  <div class="anecdote">${stories}</div>
  <div class="numbers"><div><span>带回矿石</span><b>+${g.earned}</b></div><div><span>带回合金</span><b>+${t.alloy}</b></div><div><span>命中次数</span><b>${g.hitCount}</b></div><div><span>出租屋住客</span><b>${g.save.owned.length}<small> / ${roster.length}</small></b></div></div>
  ${actions ? `<p class="orders">${actions}</p>` : ''}
  <div class="slip">路线码 ${copyField(g.ticket)}<span>点击全选 · Ctrl+C 复制</span></div>
  <div class="next">${buttons}</div></article><aside class="snapshot"><span>拖动旋转</span><button id="souvenir">${other ? '保存双人合影' : '保存纪念照'} ↓</button></aside>`;
}
