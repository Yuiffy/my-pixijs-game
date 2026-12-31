import { baseZ, coast, zone, islandHeight, nodes, sites, hearths, paths, boat, stopTitles } from './atlas';
import { type Point, distance, dice, clamp } from './island';
import { hub, campReady, doneCount, hereBit, isSolved, namesOfSites, jobIcons, clues } from './routebook';
import { kinds } from './range';
import { icon, esc } from './icons';
import { art } from './motifs';
import type { Session } from './session';

// The paper survey shares the actual coastline, passes and contours. Sample
// it once when the player asks for the map, never during a walk or a tick.
const pitch = 4.26;
const width = 456;
const height = 588;
const x = (p: Point) => Math.round(228 + p.x / pitch);
const y = (p: Point) => Math.round(342 - (p.z - baseZ) / pitch);
// The two coastal puzzles are only 109 m apart. Separate the *paper*
// pins, never the terrain positions, with thin leaders to their true sites.
const pins = nodes.slice(0, -1).map((p) => ({ x: x(p), y: y(p) }));
for (let pass = 0; pass < 12; pass++) for (let i = 0; i < pins.length; i++) {
    const a = pins[i];
    for (let k = i + 1; k < pins.length; k++) {
      const b = pins[k];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const gap = Math.hypot(dx, dy);
      if (gap >= 58 || !gap) continue;
      const move = ((58 - gap) / gap) * 0.5;
      a.x += dx * move;
      b.x -= dx * move;
      a.y += dy * move;
      b.y -= dy * move;
    }
  }
const leaders = pins
  .map((p, i) => {
    const q = nodes[i];
    if (Math.hypot(p.x - x(q), p.y - y(q)) < 3) return '';
    return `<path d="M${x(q)} ${y(q)}L${p.x} ${p.y}" fill="none" stroke="#50391e" stroke-width="2"/><circle cx="${x(q)}" cy="${y(q)}" r="3.2" fill="#50391e"/>`;
  })
  .join('');
const place = (i: number) => `left:${(pins[i].x / width) * 100}%;top:${(pins[i].y / height) * 100}%`;
const patches = [0xefd18a, 0x9ccc76, 0x8cd6ad, 0xe6a06f, 0x969ad2, 0xf2f3db];
let cached = '';
function paper() {
  if (cached) return cached;
  const c = document.createElement('canvas');
  const w = width / 2;
  const h = height / 2;
  c.width = w;
  c.height = h;
  const surface = c.getContext('2d')!;
  const image = surface.createImageData(w, h);
  const { data } = image;
  const rand = dice(1805);
  const heights = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      const u = (i * 2 - 228) * pitch;
      const v = (342 - j * 2) * pitch + baseZ;
      const d = coast(u, v);
      const land = d > 7 ? islandHeight(u, v) : 0;
      const up = heights[k - w] || 0;
      const left = heights[k - 1] || 0;
      heights[k] = land;
      const hue =
        d < -69
          ? 0x7ac7c4
          : d < -34
            ? 0x86d4cd
            : d < -14
              ? 0x9edfcf
              : d < 0
                ? 0xd1f2d4
                : d < 15
                  ? 0xffefb8
                  : land <= 0.21
                    ? 0x60b8b4
                    : patches[zone(u, v)];
      // A little height tint and a thin line every 24 metres.
      const contour =
        land > 15 && (Math.floor(land / 24) !== Math.floor(up / 24) || Math.floor(land / 24) !== Math.floor(left / 24));
      const relief = land > 0 ? clamp((land * 2 - up - left) * 1.65, -24, 24) - (contour ? 20 : 0) : 0;
      const grain = relief + rand() * 6 - 2;
      data[k * 4] = Math.floor(hue / 65536) + grain;
      data[k * 4 + 1] = (Math.floor(hue / 256) % 256) + grain;
      data[k * 4 + 2] = (hue % 256) + grain;
      data[k * 4 + 3] = 255;
    }
  surface.putImageData(image, 0, 0);
  const route = paths
    .map(
      (p) => `M${p
          .filter((_, i) => i % 2 === 0 || i === p.length - 1)
          .map((q) => `${x(q)} ${y(q)}`)
          .join('L')}`,
    )
    .join('');
  const touches = [
    [32, 138],
    [64, 59],
    [17, 466],
    [425, 513],
    [411, 74],
    [331, 557],
    [381, 462],
    [102, 19],
    [105, 557],
    [45, 322],
    [382, 527],
  ]
    .map(
      ([a, b]) => `<path transform="translate(${a} ${b})" d="M-8 0q4 3 8 0 4 3 8 0m-13 6q4 3 8 0" stroke="#fff9d7" stroke-width="2" fill="none" opacity=".65"/>`,
    )
    .join('');
  const motifs: number[][] = [
    [-542, -204],
    [-354, -456],
    [-87, -305],
    [-627, 52],
    [-649, -123],
    [-460, 94],
    [-299, -272],
    [-94, 0],
    [315, 992],
    [-4, 580],
    [-433, 827],
  ];
  const woods = motifs
    .map(([u, v], i) => {
      const p = { x: u, z: baseZ + v };
      return `<path transform="translate(${x(p)} ${y(p)})" d="M-4 6L3-10 10 6ZM-13 9l4-10 4 10Z" fill="${i >= 8 ? '#6ba0aa' : '#417852'}" opacity=".64"/>`;
    })
    .join('');
  cached = `<image width="${width}" height="${height}" href="${c.toDataURL()}"/>${touches}${woods}
   <path d="${route}" fill="none" stroke="#fff6da" stroke-width="5.6" opacity=".92" stroke-linecap="round" stroke-linejoin="round"/>
   <path d="${route}" fill="none" stroke="#9c7345" stroke-width="1.9" stroke-dasharray="3.2 5" stroke-linecap="round"/>
   <path d="M${x(boat[0])} ${y(boat[0])} Q${x(boat[0])} ${y(boat[1])} ${x(boat[1])} ${y(boat[1])}" stroke="#187777" stroke-dasharray="2 6" stroke-width="3.3" stroke-linecap="round" fill="none"/>
   <g transform="translate(409 44)" fill="#265952"><circle r="22" fill="#f6f3d7" stroke="currentColor" stroke-width="1.5"/><path d="M0-18 7 12 0 6-7 12Z" fill="#cb3b28" stroke="white" stroke-width="2"/><path d="M0-18 0 6-7 12Z" fill="#843924"/></g>
   <g stroke="#25594d" stroke-width="2.7"><path d="M24 551v8h47v-8"/><text x="47" y="546" font-size="17" text-anchor="middle" fill="#24544e" stroke="none" font-weight="800">200m</text></g>`;
  return cached;
}

// Use the same token ids as the flower beds. Teammates can always
// tell whether to go back to the bed, wait for a carrier or light the fire.
function whistleOnMap(s: Session, site = -1) {
  if (s.t.trek!.docked) return;
  const match = (n: number) => site < 0 || n === site + 7;
  const p = s.me.body;
  const carrier = s.present.find((v) => v.hand?.item === 'snout' && match(v.hand.n));
  if (carrier) {
    return {
      pos: carrier.body,
      label: carrier.id === s.me.id ? '哨子在你手上' : `${esc(carrier.name)} 拿着哨子`,
    };
  }
  const dropped = s.t.drops
    .filter((d) => d.item === 'snout' && match(d.n))
    .sort((a, b) => distance(p, a) - distance(p, b))[0];
  if (!dropped) return;
  const origin = dropped.n - 7;
  if (!sites[origin]) return;
  const title = stopTitles[dropped.n];
  const far = distance(dropped, hub(7, origin)) > 4;
  const label = far
    ? `哨子距你 ${Math.round(distance(p, dropped))} 米，空手回${title}的白花旁也能唤回`
    : `哨子在${title}的白花下`;
  return { pos: dropped, label };
}

export function fieldProgress(s: Session, focus: number) {
  const w = s.t.trek!;
  if (s.t.lit) return '独角鲸在望鲸峰等你';
  if (campReady(w)) return s.leader ? '到望鲸峰点灯，召唤独角鲸' : '请领队到望鲸峰点灯';
  if (w.docked) return '哨子已到望鲸峰，再唤醒一朵花';
  const n = doneCount(w.marks);
  if (!n) return '想见独角鲸？唤醒任意两朵花，把一只猪鼻哨送到望鲸峰。';
  const who = focus >= 0 && focus < sites.length && isSolved(w, focus) ? undefined : whistleOnMap(s);
  return `${n < 2 ? '再唤醒一朵花，' : ''}送一只猪鼻哨到望鲸峰${who ? `。${who.label}` : ''}`;
}

export function paperMap(s: Session, focus: number) {
  const w = s.t.trek!;
  const p = s.me.body;
  const pin = nodes[focus];
  const visited = (i: number) => (i === 24 ? 0 : i < 18 ? 7 + i : i - 17);
  const chosen = s.me.job === 18 ? 23 : s.me.job;
  const people = s.present.filter((v) => v !== s.me);
  const site = focus >= 0 && focus < sites.length;
  const kind = site ? kinds[7][focus] : undefined;
  const complete = site && isSolved(w, focus);
  const prize = whistleOnMap(s, complete ? focus : -1);
  const snout = prize
    ? `<g transform="translate(${x(prize.pos)},${y(prize.pos)})" fill="#7e3544">
    <path d="M0 0L-3-28H3Z" stroke="#fff9df" stroke-width="1.2"/><ellipse cy="-34" rx="14.5" ry="10.8" fill="#ff9daa" stroke="#74313b" stroke-width="2"/>
    <ellipse cx="-4.1" cy="-34" rx="2.5" ry="4.6"/><ellipse cx="4.1" cy="-34" rx="2.5" ry="4.6"/>
  </g>`
    : '';
  const at = visited(focus);
  const seen = pin && hereBit(w.found, at);
  const names = focus === 23 ? 18 : site ? focus : -1;
  const assignees = names < 0 ? [] : s.present.filter((o) => o.job === names);
  const pointer = people
    .map(
      (v) => `<circle cx="${x(v.body)}" cy="${y(v.body)}" r="${s.host === v.id ? 8 : 5.5}" stroke="#fff" stroke-width="2" fill="${s.host === v.id ? '#c7521e' : '#267bc7'}"/>`,
    )
    .join('');
  const stops = nodes
    .slice(0, -1)
    .map((_, i) => {
      const found = hereBit(w.found, visited(i));
      const camp = i >= 18;
      const done = camp ? i === 23 && s.t.lit : isSolved(w, i);
      const label = stopTitles[visited(i)];
      const mark = done ? icon('check') : camp ? icon('tent') : found ? art(jobIcons[kinds[7][i]]) : '';
      return `<button type="button" data-do="chart.${i}" class="survey-pin${camp ? ' hut' : ''}${found ? ' visited' : ''}${done ? ' done' : ''}${chosen === i ? ' duty' : ''}" style="${place(i)}" aria-label="${label}${done ? ' · 已完成' : found ? ' · 到过' : ''}" aria-pressed="${i === focus}">
     <span>${mark}</span>
     ${camp ? `<b class="hut-${i - 18}">${hearths[i - 18]}</b>` : ''}
     </button>`;
    })
    .join('');
  const sheet = `<div class="survey">
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="环山原野，北朝上">${paper()}${leaders}</svg>
    ${stops}
    <svg class="crew-dots" viewBox="0 0 ${width} ${height}" aria-hidden="true">${pointer}${snout}
      <path transform="translate(${x(p)},${y(p)}) rotate(${(p.facing * 180) / Math.PI})" d="M0-14 10 10 0 6-10 10Z" stroke="white" stroke-width="3.4" fill="#e73d2b" stroke-linejoin="round"/>
    </svg>
   </div>`;
  if (!pin) return `${
      sheet
    }<div class="survey-key"><span>${icon('tent')}营地</span><span><i></i>探索点</span><span>${icon('check')}已开花</span></div>`;
  const placeLabel = stopTitles[at];
  return `${sheet}<section class="survey-note">
    <strong>${art(complete ? 'check' : kind ? jobIcons[kind] : 'tent')}${placeLabel} · ${Math.round(distance(pin, p))} 米</strong>
    ${kind ? `<small>${namesOfSites[kind]}${complete ? ' · 已开花' : ''}</small>` : ''}
    ${complete && prize ? `<small class="whistle-note">${prize.label}</small>` : ''}
    ${seen && kind && !complete ? `<small>${clues[kind]}</small>` : ''}
    ${
      assignees.length
        ? `<small>${assignees
            .slice(0, 3)
            .map((v) => esc(v.name))
            .join('、')}${assignees.length > 3 ? `等 ${assignees.length} 人` : ''} 已接手</small>`
        : ''
    }
    ${seen && !s.me.hand ? `<button class="plain" data-do="warp.${at}">${icon('tent')}回到这里</button>` : ''}
    ${s.remote && names >= 0 && !complete ? `<button class="plain" data-do="job.${s.me.job === names ? -1 : names}.${s.me.id}">${icon('flag')}${s.me.job === names ? '取消认领' : '我去帮忙'}</button>` : ''}
  </section>`;
}
