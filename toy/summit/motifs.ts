import { icon } from './icons';

// The same pictures are used on the hand buttons, on short-lived activity
// cues and on the pages of the journal. Keep silhouettes legible at 26 px.
const paper = '#fff9de';
const brown = '#ab592e';
const mint = '#52c69b';
const gold = '#ffbe3b';
const red = '#ef4325';
const ink = '#273c3b';
const shape = (d: string, fill = 'none', more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const dot = (x: number, y: number, r: number, fill: string, stroke = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
const cut = (d: string, fill: string) => shape(d, fill, 'stroke="none"');
const shine = (d: string, color = paper) => shape(d, 'none', `stroke="${color}" stroke-width="2.6"`);
const svg = (body: string, cls = '') => `<svg viewBox="0 0 40 40" aria-hidden="true" class="trip-art ${cls}" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const steam = shine('M12 11c3-3-2-4 1-7m7 7c4-4-3-5 1-9m7 9c3-3-2-4 1-7', '#e33c21');
const steamPot =
  shape('M7 22H3v-4h6m24 4h4v-4h-6', gold) +
  shape('M6 19h28l-2 11q-1 5-12 5T8 30z', '#cc5925') +
  shape('M5 19q1-5 15-5t15 5q0 4-15 4T5 19z', gold) +
  dot(14, 18, 2.4, red) +
  dot(25, 19, 2.6, '#733822') +
  dot(19, 17, 2.8, '#75a946') +
  shine('M11 26l1 4 6 1');
const ice = shape('M20 3v16M13 7l14 9M27 7l-14 9', 'none', 'stroke="#1386aa"');
const pie =
  shape('M3 18l4 10q12 10 26 0l4-10', '#d7792f') +
  shape('M3 18q1-6 6-6 2-5 8-3 4-4 10 0 7-1 7 5 5 2 2 7-1 4-7 4-4 4-9 2-4 3-9-1-7 0-8-8Z', gold) +
  cut('M9 18a11 5 0 1 1 22 0 11 5 0 1 1-22 0', '#ffe971') +
  dot(14, 17, 2.3, brown) +
  dot(19, 15, 1.6, brown) +
  dot(26, 19, 2.1, brown);
const pearl = dot(20, 20, 13, '#593c48', ink) + dot(16, 15, 4, paper) + dot(23, 12, 1.5, paper);
const tray = shape('M3 27q17-12 34 0t-34 0Z', '#73c3c1') + shine('M8 27q12 6 24 0');
const leaves = shape('M22 14Q21 3 31 4q1 8-9 10Z', '#63be51');
const parasol =
  shape('M18 4h4v30h-4z', gold) +
  shape('M2 21C5 3 34 3 38 21l-1 3q-4 5-8 0-3 5-9 0-5 5-9 0-6 5-9-1z', red) +
  cut('M18 9q-9 4-9 13l2 1q4 5 8 0-3-9 0-14Zm4 0q8 4 9 13l-2 1q-4 5-8 0 3-9 0-14Z', paper) +
  shape('M2 21h36M10 35h20') +
  dot(20, 6, 3.3, gold, ink);
function drink(liquid: string, lid: string, detail: string) {
  return (
    shape('M18 13l2-11h6l-4 13', '#f5734b') +
    shape('M8 12h24l-3 23q-9 4-18 0z', liquid) +
    shape('M6 10q14-4 28 0v5H6z', lid) +
    shine('M12 18l1 6') +
    detail
  );
}
const milk =
  shape('M8 12 16 7H25L33 13 36 28 29 36H12L4 28Z', '#78b241') +
  cut('M7 26l7 4 18-2-5 6H14Z', '#538936') +
  shape('M7 13 16 7h9l8 6-5 5H12Z', paper) +
  shape('M19 13l4-10h5l-5 11Z', red) +
  shine('M11 20l-1 4');
const tea = drink(
  '#efae68',
  '#fff2d1',
  dot(15, 30, 2.7, '#4c3946') + dot(23, 31, 2.9, '#4c3946') + dot(21, 24, 2.7, '#4c3946'),
);
const juice = drink('#ffa12e', '#ff6328', dot(24, 26, 6, '#ffb521', paper) + shine('M24 21v10m-5-5h10')) + leaves;
const snout =
  shape('M3 20Q3 7 20 7T37 20Q37 33 20 33T3 20Z', '#ff999a') +
  cut('M11 20a3 6 0 1 0 6 0 3 6 0 1 0-6 0m12 0a3 6 0 1 0 6 0 3 6 0 1 0-6 0', '#8d374b') +
  shine('M10 14l4-2');
const wing = shape('M20 31Q6 34 3 12q8 2 17 10 9-8 17-10-3 22-17 19Z', paper) + shape('M12 13l8-9 8 9m-11-2h6', gold);
const basket =
  shape('M6 20l14-13 14 13') +
  shape('M5 18h30l-4 17H9z', '#d8934d') +
  shape('M8 24h24m-18 0 1 10m10-10-1 10') +
  dot(20, 7, 4, gold, ink);
const ball = dot(19, 22, 14, '#f58b1e', ink) + dot(12, 19, 3.5, paper) + shape('M20 9q1-6 10-6v7q-6 4-10-1', mint);
const tower =
  shape('M8 37l5-22h14l5 22z', paper) +
  cut('M10.7 30l1.6-7 15.5-4 1.5 7z', red) +
  shape('M11 9h18v10H11z', gold) +
  shape('M7 10 20 2l13 8zM8 19h24', red) +
  shine('M17 13h6');
const fire =
  shape('M19 36Q3 33 7 17q2 5 6 4C12 9 20 11 21 2q10 8 7 16l5-5q7 20-14 23Z', '#ff6330') +
  cut('M20 35q-11-2-2-15 1 6 5 4l1-5q7 13-4 16Z', '#ffdf57');
const bell = (color: string) => shape('M16 10V6a4 4 0 0 1 8 0v4', brown) +
  dot(20, 31, 5, gold, ink) +
  shape('M5 29q5-4 5-11a10 10 0 0 1 20 0q0 7 5 11z', color) +
  shine('M15 19q0-5 4-6');
const footprints =
  shape('M6 25q-6-12 2-17 10-5 10 6l-2 8-1 9H8zm20-2q-7-12-1-17 8-6 11 4l-2 13 2 7-7 2z', '#ffc465') +
  shape('M6 23h9m12 0h7');
const stamp =
  shape('M8 24q1-5 7-6L12 9Q11 3 20 3t8 6l-3 9q6 1 7 6z', red) +
  shape('M4 24h32v6H4z', '#ecb65a') +
  shine('M16 9l3-2') +
  shape('M10 35h20', 'none', 'stroke="#c44028" stroke-width="3"');
const bird =
  shape('M6 19q2-13 15-13 14 0 14 15 0 13-15 13T6 19Z', paper) +
  cut('M10 14Q7 27 16 31L6 30Q0 23 10 14Z', ink) +
  dot(17, 19, 2.1, ink) +
  dot(28, 19, 2.1, ink) +
  shape('M17 23l6-3 5 3-5 4Z', gold);
const snow = shape('M1 32l13-20 5 7L28 5l11 27z', '#84cdd6') + shape('M20 18l8-13 7 13-5-2-3 3-4-3z', paper);
// The egg's zigzag and dots, the shell colours and the order of the
// water flowers match their physical counterparts on the island.
const egg = (redShell: boolean) => shape('M20 4c7 0 13 12 13 20a13 12 0 0 1-26 0C7 16 13 4 20 4Z', redShell ? '#ef5d34' : '#15869c') +
  (redShell
    ? shine('M8 21l5 4 7-6 7 6 5-5')
    : dot(15, 18, 2.5, paper) + dot(20, 28, 2.5, paper) + dot(26, 18, 2.5, paper));
const nest = (color: string) => shape('M5 20 3 6l10 9 6-12 7 12 10-9-2 16Z', color) +
  shape('M3 20q17-9 34 0l-6 12-11 4-11-4Z', color) +
  shape('M4 20q16-8 32 0-16 10-32 0Z', '#ffcc56') +
  shine('M10 28l5 2m10 0 5-2');
const conch = (color: string) => shape('M32 28Q41 9 24 6C12 4 3 12 4 23l-2 8 10-2q13 11 20-1Z', color) +
  shape('M21 23c-5-2 1-9 6-4s-2 13-10 8-4-18 6-16');
const daisy = (color: string) => shape('M20 9C28-4 40 9 31 18c15 4 6 22-5 12-3 12-18 7-14-4-14 5-14-14-1-12C4 2 18 0 20 9Z', color) +
  dot(20, 20, 6, gold, ink);
const cloudWhale =
  shape('M26 24q3-10 11-10l-3 7q6 5 2 8l-7-1Q22 40 9 32 1 27 3 19q9-13 23 5Z', '#8caff3') +
  shape('M4 25q9 3 19 3l-2 6q-13 3-17-9Z', paper) +
  dot(11, 21, 2.1, ink) +
  shape('M8 14 9 2l8 12Z', gold);
const cone =
  shape('M16 8q-1-7 6-6l3 6 8 11-3 9-10 9-11-9-2-9z', '#cf783b') +
  shape('M10 16l10 8 10-8m-19 9 9 6 9-6M14 11l6 5 6-5') +
  shine('M13 12l-2 4');
const ember =
  shape('M13 19Q-3 14 5 6q9-7 15 12Q24 1 33 7q8 9-8 14Z', '#82e8f9') +
  dot(20, 25, 10, '#fff45f', ink) +
  dot(18, 22, 3, paper);
const rock =
  shape('M3 24 9 11l11-5 11 5 6 15-7 7H12z', '#97a3ab') +
  cut('M5 23 18 25 31 14 35 25 29 31H12Z', '#657588') +
  shine('M11 17l3-4 6-2');
const prism = shape('M3 33 16 9l10-5 11 29Z', '#71d7eb') + shape('M26 4l-3 29M16 9l7 24') + shine('M12 24l4-9');
const wildArt = {
  // The assignment covers both shells. A single coloured egg always means
  // that specific object is held, needed or already back in its nest.
  eggs: `<g transform="translate(13 1) scale(.78)">${egg(false)}</g><g transform="translate(-4 9) scale(.78)">${egg(true)}</g>`,
  egg0: egg(true),
  egg1: egg(false),
  nest0: nest('#ef5d34'),
  nest1: nest('#15869c'),
  home: nest('#d99447'),
  conch0: conch(gold),
  conch1: conch('#49d0bb'),
  conch2: conch('#ff7352'),
  bloom: daisy(paper),
  drop: shape('M20 3Q3 24 9 31q11 12 22 0 7-8-11-28Z', '#39c6ef') + shine('M13 26l3-6'),
  bud0: daisy('#ff695c'),
  bud1: daisy('#ffb113'),
  bud2: daisy('#85e2e8'),
  bud3: daisy('#ff92dc'),
  ember,
  stone: rock,
  prism,
  cone,
  whale: cloudWhale,
  lantern:
    shape('M20 3v8M9 12q11-5 22 0l2 15-13 10L7 27Z', '#3e7093') +
    cut('M20 13q14 12 0 20-13-9 0-20Z', '#fff682') +
    shape('M7 12h26l-7-7H14Z', mint),
  seed: shape('M20 3Q34 25 20 36 6 25 20 3Z', gold) + shape('M14 19 4 11q-5 16 14 18m8-10 10-8q5 16-14 18', paper),
  targetFlower:
    shape('M18 36V22Q1 23 4 7l11 6 5-10 6 10 10-6q3 16-14 15v14Z', red) +
    shape('M18 29Q5 38 4 26q4-4 14 3Zm5 0q12 7 13-5-10-2-13 5Z', mint),
  seedFlight: `${shape('M3 32Q7 8 24 11', 'none', 'stroke-dasharray="3 4" stroke-width="3"')}<g transform="translate(16 2) scale(.55)">${cone}</g>`,
  boat: shape('M3 24Q9 10 34 11q1 24-31 13Z', mint) + shape('M2 29L31 14m-14 7V16m5 3 7 4'),
};
// The same number of dark stripes appears on the 3D fish, its request
// bubble and the handheld icon. Colour alone is never the answer.
const filefish = (n: number) => {
  const scale = [0.77, 0.9, 1][n];
  return `<g transform="translate(20 20) scale(${scale}) translate(-20 -20)">${shape(
    'M15 17 19 4l7 11M29 19l9-7-1 17-9-6Z',
    gold,
  )}${shape(
    'M2 21Q11 6 26 12q6 2 6 8t-7 9Q11 33 2 21Z',
    ['#85e7d4', '#6ed4fc', '#bca5fb'][n],
  )}${cut('M6 24q10 2 22-1-9 11-22 1', paper)}${dot(
    11,
    19,
    2.4,
    ink,
  )}${Array.from({ length: n + 1 }, (_, j) => shape(`M${18 + 4 * j} 14l-1 7`)).join('')}</g>`;
};
const spud =
  shape('M6 20C12 5 30 4 35 16c5 12-8 19-16 18S0 31 6 20Z', '#f6b455') +
  shine('M10 20q5-8 11-8') +
  dot(25, 18, 1.8, brown) +
  dot(15, 26, 2, brown) +
  dot(28, 26, 1.7, brown);
const castle =
  shape('M5 34V18h6v5h5V12h8v11h5v-5h6v16Z', gold) +
  shape('M20 12V3l11 4-11 4Z', red) +
  shape('M16 34v-4a4 4 0 0 1 8 0v4', brown);
const dishes = {
  camera: shape('M4 12h7l3-5h12l3 5h7v21H4Z', '#238c79') + dot(20, 22, 8, paper, ink) + dot(20, 22, 5, '#37a7c6') + dot(18, 20, 1.7, paper) + dot(31, 16, 1.8, gold),
  castle,
spud,
  filefish: filefish(1),
filefish0: filefish(0),
filefish1: filefish(1),
filefish2: filefish(2),
  oilpot: steamPot + shape('M17 19Q10 10 18 8l6-1 4 6-5 6Z', '#ff8e31') +
    shape('M25 9l4-3q-1-5 4-3 6 2 2 6l-4 1-4 2Z', paper),
  fishpot: `${steamPot.replace('#cc5925', '#258ac7')}<g transform="translate(4 -2) scale(.79)">${filefish(1)}</g>`,
  broth: shape('M12 11l1-7 5 3 5-4 6 7-5 2Q41 31 29 35H11Q0 32 15 12Z', paper) +
    cut('M12 20h16q12 14-8 14T12 20', red) + shape('M13 12h14') + shine('M15 24l-2 5') + dot(24, 28, 3, gold),
  courier: wing + shape('M10 21h20l-3 13H13Z', '#e28832') + shape('M9 20h22v4H9Z', gold) + shine('M20 25v7'),
  stomp: shape('M18 4v16m-7-6 7 6 7-6', 'none', 'stroke-width="4"') +
    shape('M4 27q6-5 11-2l7 3 11-2 4 9H4Z', gold) + shape('M5 19l3 3m23-1 4-4'),
  jumpMash: `<g transform="translate(2 10) scale(.88)">${spud}</g>${shape('M10 14 20 4l10 10M20 5v15', 'none', 'stroke-width="4"')}`,
  stir: shape('M8 27A14 14 0 0 1 28 8l-5 5 12 1-1-12-5 5M33 19A14 14 0 0 1 12 32l4-6L4 25 5 37l5-5', gold) +
    shape('M17 23 28 11', 'none', 'stroke-width="4"') + dot(16, 23, 5, '#f78839', ink),
  banquet: `<g transform="translate(0 -1) scale(.86)">${parasol}</g><g transform="translate(13 14) scale(.7)">${pie}</g>`,
  ...wildArt,
  captain: shape('M9 35V5q6-5 13-1t13 1v16q-6 4-13-1T9 21', red) + shine('M18 11h8m-4-3v6'),
  chicken: steamPot + steam,
  cold: steamPot + ice,
  tea,
  juice,
  milk,
  tarts: pie,
  soup: shape('M4 18q1 17 16 17t16-17z', '#68ac61') + shape('M4 18q16-10 32 0-16 10-32 0Z', paper) + steam,
  snout,
  tower,
  bell: bell('#ffac39'),
  chime1: bell('#7acffa'),
  chime2: bell('#fd7c9e'),
  stamp,
  wing,
  ball,
  basket,
  snow,
  bird,
  pearl,
  parasol,
  footprints,
  fire,
  tray,
  serve: `${tray}<g transform="translate(7 -2) scale(.65)">${pie}</g>`,
  flight:
    shape('M3 30q6-24 25-17', 'none', 'stroke-dasharray="3 4" stroke-width="3"') +
    dot(29, 13, 7, '#554454', ink) +
    dot(28, 11, 2, paper),
  eat: shape('M6 4v10q0 4 4 4v17h5V18q4 0 4-4V4m-7 0v8M32 35h-5V22h-4Q23 4 32 4Z', gold),
  lift: shape('M20 35V17m0 0-8 8m8-8 8 8M4 4v8h32V4', 'none', 'stroke-width="4"'),
  weight:
    shape('M14 14a6 6 0 1 1 12 0', 'none', 'stroke-width="4"') +
    shape('M10 13h20l6 19H4z', '#839496') +
    shine('M13 18l-2 8'),
  goalGreen:
    shape('M4 33V9h32v24M12 9v21m16-21v21M5 17h30M5 25h30', 'none', 'stroke="#157565" stroke-width="3.2"') +
    dot(20, 24, 5, '#ffcc50', ink),
  goalRed:
    shape('M4 33V9h32v24M12 9v21m16-21v21M5 17h30M5 25h30', 'none', 'stroke="#e55039" stroke-width="3.2"') +
    dot(20, 24, 5, '#ffcc50', ink),
  balloon:
    shape('M10 23l5 10h10l5-10m-15 7h10v7H15z', brown) +
    shape('M12 26C-1 16 6 3 20 3S41 16 28 26Z', red) +
    cut('M19 4q-8 6-2 21h6q6-15-2-21Z', paper),
  trayTea: `${tray}<g transform="translate(5 0) scale(.74)">${tea}</g>`,
  trayJuice: `${tray}<g transform="translate(5 0) scale(.74)">${juice}</g>`,
  trayMilk: `${tray}<g transform="translate(5 0) scale(.74)">${milk}</g>`,
  handoff: `${tray}<g transform="translate(8 -3) scale(.62)">${steamPot + steam}</g>`,
};
const marks = new Map(Object.entries(dishes).map(([key, value]) => [key, svg(value, key)]));
export const art = (key: string) => marks.get(key) || icon(key);
export const taskArt = ['tea', 'tarts', 'soup', 'chicken', 'bell', 'basket', 'ball'];
export const chimeArt = ['bell', 'chime1', 'chime2'];
export const toMark = icon('arrow');
