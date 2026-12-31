// Draw the same cut-paper silhouettes on the hand stamp, in the journal
// and on the little keepsake left behind. The order follows island.keepsakes.
const paper = '#fff8dc';
const gilding = '#ffca52';
type Carving = [ink: string, block: string, cuts: string, secondPass: string];
const plates: Carving[] = [
  // 浪花螺
  [
    '#067680',
    'M22 48A27 27 0 0 1 76 44Q74 56 82 59L72 65Q68 75 56 69Q50 56 39 62Q24 65 22 48ZM19 69Q27 76 42 67Q50 64 60 75Q50 70 42 74Q25 82 19 69Z',
    'M39 50A12 12 0 1 1 60 48Q69 41 60 32Q43 19 32 38Q26 51 39 57Q50 61 55 49Q58 41 50 39Q43 38 43 46Q45 50 48 47Q51 45 49 49Q46 55 39 50Z',
    'M69 20L71 26L77 28L71 30L69 36L67 30L61 28L67 26Z',
  ],
  // 风筝扣
  [
    '#b3375a',
    'M25 30L63 19L79 53L41 65ZM39 62Q28 62 28 71T46 79L47 74Q31 79 32 71Q33 67 42 67ZM51 70L61 74L68 66L71 78L61 77L55 82Z',
    'M31 33L60 24L51 41ZM42 59L51 41L73 51Z',
    'M31 34L50 41L42 59ZM60 24L51 41L73 51Z',
  ],
  // 蜂蜜罐
  [
    '#904029',
    'M33 26H60L69 15L73 18L68 26Q76 28 69 35C85 56 76 79 63 79H37C24 79 15 56 31 35Q24 26 33 26Z',
    'M36 32H65V36H36ZM53 49L64 56V67L53 73L42 67V56Z',
    'M31 35H69L74 43Q67 47 63 41L61 47Q56 51 52 43L43 42V55Q38 63 35 55L34 44Q27 47 26 44Z',
  ],
  // 云中羽
  [
    '#28649b',
    'M24 74L35 62Q27 49 38 36L43 44L44 30Q54 19 80 21Q78 39 71 48L56 51L65 55Q55 67 41 66L29 79Z',
    'M33 66Q49 38 70 29L39 66Z',
    'M21 48Q15 41 23 38Q24 29 33 33Q36 36 32 40Q35 46 28 48ZM51 77Q44 74 49 70Q53 66 57 69Q62 58 71 63Q79 63 76 72Z',
  ],
  // 松脂糖
  [
    '#126c52',
    'M16 49L30 55Q27 36 43 31Q49 29 58 31L62 18L71 28L83 31L72 39L85 46L69 47Q72 65 55 70Q49 72 42 69L37 83L29 72L17 67L27 61Z',
    'M39 59C29 45 47 30 59 41C69 54 52 70 39 59Z',
    'M38 49Q40 37 54 42L58 48L43 59Q38 56 38 49ZM47 60L60 50Q59 63 47 60Z',
  ],
  // 鹿角枝
  [
    '#a44225',
    'M45 44Q18 44 22 25Q28 23 29 32L36 36L34 21Q39 18 40 24L42 36L48 42L52 42L58 36L60 23Q63 18 66 22L64 36L71 32Q73 22 78 25Q82 44 55 44L61 49Q67 40 81 44Q80 57 66 58Q67 73 50 82Q33 73 34 58Q20 57 19 44Q33 40 39 49Z',
    'M38 56A4 4 0 1 0 46 56A4 4 0 1 0 38 56M54 56A4 4 0 1 0 62 56A4 4 0 1 0 54 56M39 68Q49 59 61 68Q50 80 39 68Z',
    'M44 66Q50 62 56 66Q53 74 50 73Q44 72 44 66Z',
  ],
  // 蓝蘑菇
  [
    '#2c559c',
    'M20 53C16 40 35 20 53 20Q74 22 82 48Q85 59 66 56L62 55L68 70Q62 81 40 78Q29 76 32 69L38 55Q23 60 20 53Z',
    'M28 45A7 6 -40 1 0 41 40A7 6 -40 1 0 28 45M59 40A8 7 30 1 0 74 45A8 7 30 1 0 59 40M44 56L57 56L61 69Q49 76 38 69Z',
    'M43 31A7 6 0 1 0 57 31A7 6 0 1 0 43 31',
  ],
  // 橡果灯
  [
    '#815234',
    'M29 45Q21 47 26 34Q33 24 45 25Q45 15 55 16L57 21Q51 22 51 26Q68 26 74 36Q78 45 71 45Q71 70 50 81Q29 70 29 45Z',
    'M33 40Q40 24 54 32Q45 28 39 40ZM36 48H64Q63 65 50 73Q37 64 36 48Z',
    'M50 44L54 55L63 58L54 61L50 72L46 61L37 58L46 55ZM18 49L26 54L19 58ZM81 49L74 54L81 58Z',
  ],
  // 琥珀叶
  [
    '#c33c22',
    'M48 81L49 67L32 71L35 64L16 50L27 49L22 36L39 42L33 26L43 31L50 14L58 31L67 26L62 42L79 35L73 49L84 50L65 64L68 71L54 67L54 80Z',
    'M48 65L31 50L48 56L50 32L53 56L69 50L53 65Z',
    'M50 32L53 56L69 50L53 65L50 63Z',
  ],
  // 赤陶杯
  [
    '#a33b25',
    'M21 38H70V42Q84 40 82 52Q82 66 61 65L56 71H35Q22 57 21 38ZM25 74H68L64 79H30ZM34 33Q38 30 34 25Q33 19 41 19Q37 21 40 25Q42 33 34 33ZM51 34Q54 29 50 24Q49 18 57 17Q53 20 56 24Q59 33 51 34Z',
    'M69 47Q79 44 76 52Q74 59 65 59ZM29 47H62L59 55H32Z',
    'M29 46H62L59 54L51 47L46 54L40 47L32 54Z',
  ],
  // 青铜铃
  [
    '#126552',
    'M25 61C34 57 23 33 44 28Q39 17 50 17Q61 17 56 28C77 33 66 57 75 61Q82 67 75 69H25Q18 67 25 61ZM42 72H58Q56 82 50 82Q44 82 42 72Z',
    'M35 53Q34 36 46 35Q41 43 41 53ZM28 61H72V64H28Z',
    'M18 40L22 29L29 32L20 44ZM82 40L78 29L71 32L80 44ZM46 23A4 3 0 1 1 54 23A4 3 0 1 1 46 23',
  ],
  // 冰晶花
  [
    '#146f97',
    'M47 15H53V25L61 20L64 25L53 34V44L62 39L63 27L69 26L68 36L77 31L81 37L72 42L81 47L78 53L64 46L56 50L64 55L78 49L81 55L72 59L81 64L77 70L68 65L69 74L63 74L62 62L53 56V66L64 75L61 80L53 75V85H47V75L39 80L36 75L47 66V56L38 61L37 74L31 74L32 65L23 70L19 64L28 59L19 55L22 49L36 55L44 50L36 46L22 53L19 47L28 42L19 37L23 31L32 36L31 26L37 27L38 39L47 44V34L36 25L39 20L47 25Z',
    'M50 38L62 50L50 62L38 50Z',
    'M50 42L58 50L50 58L42 50Z',
  ],
  // 白绒球
  [
    '#5c5198',
    'M39 25Q50 11 61 25Q79 22 76 40Q88 53 75 62Q78 77 60 76Q49 86 39 76Q21 78 23 63Q10 52 24 40Q19 22 39 25Z',
    'M39 31Q50 21 60 31Q73 29 70 42Q81 53 69 60Q71 73 59 69Q49 78 40 69Q26 73 30 61Q20 52 30 42Q27 29 39 31ZM36 46A4 4 0 1 0 44 46A4 4 0 1 0 36 46M56 46A4 4 0 1 0 64 46A4 4 0 1 0 56 46',
    'M43 51L50 46L57 51L50 56ZM33 55A5 3 0 1 0 43 55A5 3 0 1 0 33 55M57 55A5 3 0 1 0 67 55A5 3 0 1 0 57 55',
  ],
  // 信号旗
  [
    '#b03535',
    'M29 30A6 6 0 1 1 36 26L50 78L44 80ZM38 29L58 19L81 38L55 62Z',
    'M47 32L55 26L68 50L58 56Z',
    'M56 25L69 32L63 39L72 45L68 50Z',
  ],
  // 鲸之泪
  [
    '#205980',
    'M49 80Q17 74 24 51Q31 33 50 16Q69 33 76 51Q83 74 49 80Z',
    'M39 44Q30 54 35 61Q40 66 47 62Q45 56 36 49Q46 46 51 55Q58 44 68 48Q53 54 55 66Q42 76 32 64Q24 56 39 44Z',
    'M50 28L53 36L61 39L53 42L50 50L47 42L39 39L47 36Z',
  ],
];

function layers(i: number, earned: boolean) {
  const [base, block, cuts, highlight] = plates[i];
  const ink = earned ? base : '#acb6a9';
  const stock = earned ? paper : '#f7f3de';
  return {
    ink,
    stock,
    prints: [
      [block, ink],
      [cuts, stock],
      [highlight, earned ? gilding : ink],
    ],
  };
}
export function postmark(i: number, earned = true) {
  const { ink, stock, prints } = layers(i, earned);
  const trim = earned
    ? '<circle r="44" cx="50" cy="50" stroke-width="8" stroke-dasharray="6 3.215"/><circle r="40" cx="50" cy="50" stroke-width="3"/>'
    : '<circle r="44" cx="50" cy="50" stroke-width="4" stroke-dasharray="9 6.359"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="postmark" viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><circle r="49" cx="50" cy="50" fill="${stock}"/><g stroke="${ink}" fill="none">${trim}</g>${prints.map(([path, dye]) => `<path d="${path}" fill="${dye}"/>`).join('')}</svg>`;
}

// 3D seals use one synchronous texture atlas. No data URLs, network
// requests or image decoding when a person presses the stamp.
export function printSeal(c: CanvasRenderingContext2D, i: number) {
  const { ink, stock, prints } = layers(i, true);
  c.beginPath();
  c.arc(50, 50, 49.6, 0, 2 * Math.PI);
  c.fillStyle = stock;
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 8;
  c.setLineDash([6, 3.215]);
  c.beginPath();
  c.arc(50, 50, 44, 0, 2 * Math.PI);
  c.stroke();
  c.lineWidth = 3;
  c.setLineDash([]);
  c.beginPath();
  c.arc(50, 50, 40, 0, 2 * Math.PI);
  c.stroke();
  for (const [d, color] of prints) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
}
