import type { Actor, Game, Loot } from './game';
import { anchor, signature } from './loadout';
import { mixSeeds, random } from './world';
import { draw } from './itinerary';

// A find travels with the particular copy of the weapon. It is never serialized
// into Save. Counts and timers survive holstering or leaving it in a case.
const perks = {
  sip: { name: '回甜', tip: '命中回 5 生命，间隔 1 秒', tint: '#84ffb7' },
  spark: { name: '快充', tip: '普通攻击命中额外充能 10', tint: '#ffe376' },
  break: { name: '碎甲', tip: '重击和战技削势提高 60%', tint: '#ffa579' },
  ice: { name: '冰镇', tip: '命中减速，再打减速目标增伤 25%', tint: '#82efff' },
  clap: { name: '响雷', tip: '每命中 3 次追加 28 伤害', tint: '#d9b5ff' },
  wind: { name: '顺风', tip: '普通攻击命中回 9 体力', tint: '#b1f9ed' },
  gold: { name: '淘金', tip: '亲手击倒敌人额外收 12 矿石', tint: '#ffda74' },
};
export type Perk = keyof typeof perks;
const types = Object.keys(perks) as Perk[];
export type Find = { traits: Perk[]; hits: number; nextSip: number };
export const find = (...traits: Perk[]): Find => ({ traits, hits: 0, nextSip: 0 });
export const gilded = (item?: Find) => (item?.traits.length ?? 0) > 1;
export const gloss = (item?: Find) => (gilded(item) ? '#ffd56c' : '#83daff');
export const epithet = (item?: Find) => item?.traits.map((t) => perks[t].name).join('·') ?? '';
export const description = (item?: Find) => item?.traits.map((t) => perks[t].tip).join('\u3000/\u3000') ?? '基础款';
export function prefix(item?: Find) {
  if (!item) return '';
  const n = item.hits % 3;
  const meter = item.traits.includes('clap') ? `<span style="color:#dbb4ff"> ${['◇◇', '◆◇', '◆◆⚡'][n]}</span>` : '';
  return `<span style="color:${gloss(item)}">${epithet(item)}${meter}\u3000</span>`;
}
// The running tally includes earlier finds left behind, but never enters Save.
export const hitCharge = (g: Game, heavy: boolean) => (heavy ? 24 : 15) + (g.visited.includes(1) ? 6 : 0);
export const benefits = () => ({ damage: 0, hp: 0, ore: 0, stamina: 0, charge: 0, posture: 0, ice: 0 });
export function report(g: Game) {
  const t = g.benefits;
  const stats = [
    ['额外伤害', t.damage], ['回血', t.hp], ['淘金', t.ore], ['额外削势', t.posture],
    ['充能', t.charge], ['回体力', t.stamina], ['减速次数', t.ice],
  ] as const;
  const line = stats.filter(([, n]) => n > 0).map(([name, n]) => `<span>${name} <b>${+n.toFixed(1)}</b></span>`);
  return line.length ? `<div class="findYield"><strong>本局武器加成</strong>${line.join('')}</div>` : '';
}
export const npcLoot = (a: Actor, l: Loot) => l.kind !== 2 || !(l.returned || signature(l.gun) || signature(a.weapon));

// A shuffled bag guarantees all nine base models on a full street route,
// with one two-effect item per four cases. Never advance combat/map RNG.
export function stock(loot: Loot[], seed: number) {
  const roll = random(mixSeeds(seed, 0xb7c347));
  const ids = Array.from({ length: anchor + 1 }, (_, i) => i);
  const drops = loot.filter((l) => l.kind === 2);
  let models: number[] = [];
  let effects: Perk[] = [];
  let jackpot = 0;
  for (let i = 0; i < drops.length; i++) {
    if (i % 4 === 0) jackpot = i + Math.floor(roll() * Math.min(4, drops.length - i));
    if (!models.length) models = draw(ids, roll);
    if (!effects.length) effects = draw(types, roll);
    const drop = drops[i];
    drop.gun = models.pop()!;
    const trait = effects.pop()!;
    drop.find = find(trait);
    if (i === jackpot) {
      const others = types.filter((t) => t !== trait);
      drop.find.traits.push(draw(others, roll)[0]);
    }
  }
}
// What would still be carried after pressing E? Use base weapon ids for
// permanent ownership, regardless of this particular copy's effects.
export function preview(g: Game, l: Loot, weapons: string[], card: boolean, bonus: number) {
  const { weapon } = g.player;
  const collecting = !g.dream?.trial;
  const pending = (n: number) => collecting && !g.save.unlock.includes(n);
  const lost = pending(weapon) && weapon !== l.gun && weapon !== g.spare;
  const otherLost = pending(g.spare) && g.spare !== l.gun && g.spare !== weapon;
  const held = [epithet(g.held), weapons[weapon]].filter(Boolean).join(' ');
  const found = [epithet(l.find), weapons[l.gun]].filter(Boolean).join(' ');
  const keep = lost
    ? otherLost
      ? `会留下未收藏的${weapons[weapon]} · 两格都有新武器`
      : `会留下未收藏的${weapons[weapon]} · 先按 ${3 - g.slot} 可保留`
    : '';
  const payout = bonus ? ` · 矿石 +${bonus}` : '';
  const newBase = pending(l.gun) && l.gun !== weapon && l.gun !== g.spare;
  const collection = newBase ? (g.dream ? '通关后解锁' : '带回解锁') : '';
  const label = collection ? ` · ${collection}` : '';
  const back = l.returned && !l.find;
  if (!card) return [`${back ? '换回' : '换取'} ${found}${label}${payout}`, l.find && description(l.find), keep].filter(Boolean).join(' · ');
  // Most return prompts sit just below the player's hands. Leave combat
  // visible after a swap and keep the collection warning on the same line.
  if (back) {
    const note = lost ? `${weapons[weapon]}将留在箱内` : '';
    return `换回 ${found}${label}${note ? `\u3000<em>${note}</em>` : ''}`;
  }
  const rank = gilded(l.find) ? '双效' : '单效';
  const title = `<span class="findTitle" style="color:${gloss(l.find)}">${rank}\u3000${found}${label}${payout}</span>`;
  const swap = keep ? `<em>${keep}</em>` : `替换 [${g.slot}] ${held}\u3000·\u3000原武器留在箱内`;
  return `${title}<span class="findTip">${description(l.find)}</span><span class="findSwap">${swap}</span>`;
}

// Called only on a real, unguarded weapon contact. A helper, hazard, bumper
// or parried hit cannot grant loot, add a stack, or consume the timed heal.
export function onContact(g: Game, b: Actor, heavy: boolean, art: boolean) {
  const p = g.player;
  const item = g.held!;
  let additional = 0;
  let damage = 1;
  let posture = 1;
  item.hits++;
  for (const trait of item.traits) {
    const fire = (target: Actor, text: string) => g.fx(target, 'trait', text, perks[trait].tint);
    switch (trait) {
      case 'sip':
        if (g.time >= item.nextSip && p.hp < p.max) {
          const hp = Math.min(5, p.max - p.hp);
          g.benefits.hp += hp;
          p.hp += hp;
          item.nextSip = g.time + 1;
          fire(p, `回甜 +${hp}`);
        }
        break;
      case 'spark':
        if (!art) {
          // Count only the charge above what the normal hit would have filled.
          const room = 100 - p.charge - hitCharge(g, heavy);
          if (room > 0) {
            g.benefits.charge += Math.min(10, room);
            g.empower(10);
            if (room > 10) fire(p, '快充');
          }
        }
        break;
      case 'break':
        if (heavy) {
          posture = 1.6;
          fire(b, '碎甲');
        }
        break;
      case 'ice':
        if (b.slow > 0) damage *= 1.25;
        else {
          g.benefits.ice++;
          fire(b, '冰镇');
        }
        b.slow = Math.max(b.slow, 1.85);
        break;
      case 'clap':
        if (item.hits % 3 === 0) {
          additional += 28;
          g.fx(b, 'thunder', '响雷 +28', perks.clap.tint);
        }
        break;
      case 'wind':
        if (!art && p.stamina < 100) {
          const recovered = Math.min(100 - p.stamina, 9);
          g.benefits.stamina += recovered;
          p.stamina += recovered;
          fire(p, '顺风');
        }
        break;
      default:
        // Gold is awarded on the actual KO, never on contact alone.
        break;
    }
  }
  return { additional, damage, posture };
}

export function onDefeat(g: Game, b: Actor) {
  if (g.held?.traits.includes('gold') && !b.spent) {
    g.benefits.ore += 12;
    g.player.bag += 12;
    g.fx(g.player, 'trait', '淘金 +12', perks.gold.tint);
  }
}
