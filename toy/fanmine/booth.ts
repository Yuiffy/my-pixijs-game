type Safe = {
  safeArea: { top: number; bottom: number; left: number; right: number };
};
type Bridge = {
  isSupport(method: string): Promise<boolean>;
  getContainerState(): Promise<Safe>;
  onContainerChange(listener: (data: Safe) => void): unknown;
  share(payload: { path: string }): Promise<void>;
  sharePicture(payload: { base64Data: string }): Promise<void>;
  getQrCode(payload: { path: string }): Promise<{ url: string }>;
  getRankList(query: {
    board: number;
    period: string;
    limit: number;
  }): Promise<Array<{ rank: number; score: number; nickname: string }>>;
  submitScore(payload: { board: number; score: number }): Promise<unknown>;
  getCloudStorage(keys: string[]): Promise<Record<string, string>>;
  setCloudStorage(pairs: Record<string, string>): Promise<void>;
};
const platform = () => (window as Window & { toy?: Bridge }).toy;
const names = [
  '岁己',
  '栞栞',
  '饼干岁',
  '獭獭栞',
  '弥月',
  '犬绒',
  '米汀',
  '七海',
  '小博兔',
  '脆鲨',
  '悠亚',
  '骨头发夹',
  '小红帽岁己',
  '小蓝帽岁己',
  '午睡岁己',
  '抱兔栞栞',
  '漂流獭獭',
  '岁己光环',
  '读书悠亚',
  '小绒犬',
  '小花帽岁己',
  '小猫帽岁己',
  '瑞娅',
  '灰泽满',
  '满区',
];
const quotes = [
  '猫帽戴好，耳朵也要挖出来！',
  '左手耶，右手也耶！',
  '圆圆一块，一口也不许咬。',
  '贝壳抱好，尾巴跟上。',
  '兔耳接收到了，实验成功！',
  '趴一小会儿，尾巴还醒着。',
  '风把头发吹到隔壁格了。',
  '离征服七大海洋又近了一步！',
  '尖帽扶好，跟上弥月博士！',
  '露出鲨鱼鳍啦！',
  '眼镜扶好，下一题！',
  '找到犬绒刘海上的小骨头啦！',
  '帮我系一下红缎带吧！',
  '帽子上的金玫瑰，闪闪发光！',
  '再睡五分钟……',
  '抱紧兔兔，出发啦！',
  '贝壳收好，随波漂流。',
  '金色的叶子，绕成一圈光。',
  '翻到下一页，又有新发现。',
  '骨头叼好，尾巴摇起来！',
  '小翅膀一扇，花瓣飘起来啦！',
  '抓到一只小恶魔饼干岁！',
  '时间刚刚好，接住这颗星星！',
  '风纪检查！果冻带了吗？',
  '往这边溜，别被发现啦！',
];
const duos = [
  [0, 2],
  [1, 3],
  [4, 8],
  [7, 9],
  [5, 11],
  [12, 13],
  [14, 2],
  [15, 1],
  [16, 1],
  [17, 0],
  [18, 10],
  [19, 5],
  [20, 21],
  [22, 6],
  [23, 24],
];
const cheers = [
  '岁己和饼干岁同框，零食危！',
  '獭獭接到栞栞啦！',
  '弥月博士和小博兔集合！',
  '七海带着脆鲨出发了！',
  '犬绒的发夹找回来啦！',
  '两套贝雷帽造型都收齐啦！',
  '睡醒正好吃饼干。',
  '兔兔抱个满怀！',
  '獭獭漂到栞栞身边了。',
  '光环归位，岁己闪亮登场！',
  '眼镜戴好，一起读书。',
  '犬绒带着小绒犬来啦！',
  '天使和小恶魔都到齐啦！',
  '瑞娅和米汀一起出土啦！',
  '风纪委员，抓到满区啦！',
];
const dayNumber = () => Math.floor((Date.now() + 28800000) / 86400000);
const levels = [
  { name: '轻松', side: 8, count: 3, mixes: 3, scatter: 1 },
  { name: '标准', side: 10, count: 5, mixes: 2, scatter: 2 },
  { name: '挑战', side: 12, count: 7, mixes: 1, scatter: 4 },
];
// Existing daily, shared and paid seeds below ten million retain their layouts.
const levelFor = (code: number) => levels[Math.floor(code / 10000000) - 1] ?? levels[1];
const freshCode = (index: number) => (index + 1) * 10000000 + Math.floor(Math.random() * 10000000);
function makeGrid(side: number) {
  const positions = Array.from({ length: side * side }, (_, i) => i);
  const col = (i: number) => i % side;
  const row = (i: number) => Math.floor(i / side);
  const links = positions.map((i) => [i - side, i + 1, i + side, i - 1].filter(
      (j) => j >= 0 && j < positions.length && Math.abs(col(i) - col(j)) <= 1,
    ),);
  return { side, positions, col, row, links };
}
const grids = levels.map((level) => makeGrid(level.side));
function gridFor(field: number[]) {
  return grids.find((board) => board.positions.length === field.length)!;
}
// Source x/y cut lines follow each sticker's actual notches. Each interval
// maps to one board tile, including the narrow stem of the cross.
const slices = [
  [
    [6, 153, 252, 402],
    [8, 128, 282, 434],
  ],
  [
    [454, 547, 699, 789],
    [6, 104, 232, 334, 435],
  ],
  [
    [831, 1033, 1235],
    [4, 201, 399],
  ],
  [
    [796, 1206],
    [45, 439, 831, 1226],
  ],
  [
    [52, 186, 326],
    [442, 554, 690, 825],
  ],
  [
    [800, 914, 1029, 1108, 1247],
    [101, 211, 357],
  ],
  [
    [402, 524, 646, 802],
    [442, 556, 710, 825],
  ],
  [
    [813, 982, 1111, 1242],
    [441, 563, 684, 825],
  ],
  [
    [62, 300, 535],
    [12, 242, 471],
  ],
  [
    [397, 509, 608, 710, 812],
    [925, 1010, 1168],
  ],
  [
    [859, 983, 1164],
    [830, 958, 1104, 1242],
  ],
  [
    [42, 416, 790],
    [816, 1226],
  ],
  [
    [0, 198, 431, 627],
    [0, 298, 477, 627],
  ],
  [
    [630, 806, 988, 1254],
    [0, 239, 480, 627],
  ],
  [
    [6, 141, 277, 405],
    [469, 591, 777],
  ],
  [
    [414, 516, 617, 714, 811],
    [465, 590, 774],
  ],
  [
    [820, 949, 1076, 1252],
    [466, 592, 772],
  ],
  [
    [4, 287, 578],
    [498, 784],
  ],
  [
    [456, 633, 755],
    [818, 909, 1085, 1236],
  ],
  [
    [812, 952, 1080, 1242],
    [851, 981, 1148],
  ],
  [[0, 114, 322, 535, 625], [630, 805, 1006, 1254]],
  [[629, 849, 1076, 1254], [628, 869, 995, 1254]],
  [[553, 806, 1044, 1239], [0, 235, 475, 682]],
  [[589, 791, 994, 1253], [683, 884, 1076, 1249]],
  [[0, 179, 374, 581], [810, 1032, 1251]],
];
const crops = slices.map(([xs, ys]) => [xs[0], ys[0], xs[xs.length - 1] - xs[0], ys[ys.length - 1] - ys[0]]);
const shapes = [
  ['#.#', '###', '###'],
  ['.#.', '###', '.#.', '.#.'],
  ['##', '##'],
  ['#', '#', '#'],
  ['.#', '##', '##'],
  ['##.#', '####'],
  ['..#', '###', '..#'],
  ['#..', '#..', '###'],
  ['##', '##'],
  ['.###', '###.'],
  ['#.', '##', '.#'],
  ['##'],
  ['###', '###', '#.#'],
  ['##.', '##.', '###'],
  ['##.', '###'],
  ['..##', '####'],
  ['..#', '###'],
  ['##'],
  ['#.', '##', '#.'],
  ['.##', '###'],
  ['.##.', '####', '.##.'],
  ['##.', '###', '###'],
  ['.##', '###', '.##'],
  ['##.', '###', '###'],
  ['##.', '###'],
];
type Relic = {
  id: number;
  anchor: number;
  tiles: number[];
  turn: number;
  width: number;
  height: number;
};
const value = (id: number) => [180, 160, 120, 110, 140, 160, 140, 140, 120, 150, 120, 100, 180, 170, 140, 150, 120, 100, 120, 120, 180, 180, 170, 180, 140][id];
function randomIndex(seed: number) {
  let x = seed;
  return (length: number) => {
    x = (Math.imul(x, 22695477) + 4294967297) % 4294967296;
    return Math.floor((x / 4294967296) * length);
  };
}
function patch(field: number[], at: number) {
  if (!(field[at] >= 0)) return [];
  const { links } = gridFor(field);
  const pool = new Set([at]);
  pool.forEach((i) => links[i].forEach((j) => {
      if (field[j] === field[at]) pool.add(j);
    }),);
  return Array.from(pool);
}
function legal(field: number[]) {
  const { positions } = gridFor(field);
  const seen = new Set<number>();
  const groups: number[][] = [];
  for (const i of positions) {
    if (seen.has(i) || field[i] < 0) continue;
    const cells = patch(field, i);
    cells.forEach((j) => seen.add(j));
    if (cells.length > 1) groups.push(cells);
  }
  return groups.sort((a, b) => b.length - a.length);
}
function breakTiles(field: number[], cells: number[]) {
  const { links } = gridFor(field);
  const next = field.slice();
  const border = new Set<number>();
  cells.forEach((i) => {
    next[i] = -1;
    links[i].forEach((j) => border.add(j));
  });
  border.forEach((j) => {
    if (next[j] >= 0) next[j] = (next[j] + 1) % 4;
  });
  return next;
}
// Rotate the cell matrix around the same centre used for drawing the sprite.
function rotateMask(mask: string[]) {
  return Array.from(mask[0], (_, x) => mask
      .map((line) => line[x])
      .reverse()
      .join(''),);
}
const placements = grids.map(({ positions, col, row, side }) => shapes.map((original, id) => {
    let mask = original;
    const list: Relic[] = [];
    for (let turn = 0; turn < 4; turn++) {
      const width = mask[0].length;
      const height = mask.length;
      const offsets = mask
        .flatMap((line, y) => Array.from(line, (_, x) => (line[x] === '#' ? y * side + x : -1)))
        .filter((i) => i >= 0);
      for (const anchor of positions) {
        if (col(anchor) + width <= side && row(anchor) + height <= side) list.push({
            id,
            anchor,
            width,
            height,
            turn,
            tiles: offsets.map((i) => anchor + i),
          });
      }
      mask = rotateMask(mask);
    }
    return list;
  }),);
function pack(ids: number[], test: number[], pick: (length: number) => number) {
  const grid = gridFor(test);
  const { col, row } = grid;
  const variants = placements[grids.indexOf(grid)];
  const options = ids.map((id) => {
    const valid = variants[id].filter((r) => r.tiles.every((i) => test[i] < 0));
    // Favour upright portraits but let the whole set turn in either direction.
    const turn = [0, 0, 0, 1, 3, 2][pick(6)];
    const preferred = valid.filter((r) => r.turn === turn);
    const pivot = pick(preferred.length);
    return preferred.slice(pivot).concat(
      preferred.slice(0, pivot),
      valid.filter((r) => r.turn !== turn),
    );
  });
  const order = ids.map((_, i) => i).sort((a, b) => options[a].length - options[b].length);
  const loot: Relic[] = [];
  let attempts = 0;
  function place(k: number): boolean {
    if (k === order.length) return true;
    const slot = order[k];
    for (const r of options[slot]) {
      if (++attempts > 30000) return false;
      // Leave room for outlines around a rotated silhouette even before it is fully uncovered.
      if (
        order.slice(0, k).some((j) => {
          const other = loot[j];
          return (
            col(r.anchor) < col(other.anchor) + other.width &&
            col(other.anchor) < col(r.anchor) + r.width &&
            row(r.anchor) < row(other.anchor) + other.height &&
            row(other.anchor) < row(r.anchor) + r.height
          );
        })
      ) continue;
      loot[slot] = r;
      if (place(k + 1)) return true;
    }
    return false;
  }
  return place(0) ? loot : null;
}
function deal(code: number) {
  const pick = randomIndex(Math.imul(code, 0x9e3779b1));
  const level = levelFor(code);
  const { side, positions, row, col } = grids[levels.indexOf(level)];
  // Daily seeds through 2026-12-19 and legacy random seeds used 12 collectibles.
  const classic = code < 10000000 && (code <= 20806 || code >= 1000000);
  const pair = code % (classic ? 5 : duos.length);
  const ids = duos[pair].slice();
  if (classic && pair === 1) ids.push(0, 2);
  const pool = names.map((_, i) => i).filter((i) => (!classic || i < 12) && !ids.includes(i));
  while (ids.length < level.count) ids.push(pool.splice(pick(pool.length), 1)[0]);
  // Verify one complete route first. Only use locations uncovered on that route.
  for (let trial = 0; ; trial++) {
    const blocks = positions.map(() => pick(4));
    const field = positions.map((i) => {
      if (trial >= 80) return (row(i) + code) % 4;
      const base = (row(i) - (row(i) % 2)) * side + col(i) - (col(i) % 2);
      return pick(10) < level.scatter ? blocks[i] : blocks[base];
    });
    let test = field;
    const route: number[] = [];
    // Preserve the original seed sequence for shared boards and saved replays.
    // This bounds the layout search only. Play continues beyond the hint route.
    let smallGroups = 0;
    while (!classic || smallGroups < 22) {
      const groups = legal(test);
      const best = groups[pick(Math.min(3, groups.length))];
      if (!best) break;
      route.push(best[0]);
      test = breakTiles(test, best);
      if (best.length < 6) smallGroups++;
    }
    const loot = pack(ids, test, pick);
    if (!loot) continue;
    return {
      code,
      route,
      field,
      loot,
      cards: [] as number[],
      remixes: level.mixes,
      level,
      points: 0,
      turns: 0,
      posted: false,
      paid: false,
      closed: false,
      moves: [] as number[],
    };
  }
}
type Run = ReturnType<typeof deal>;
const past: Run[] = [];
const exposed = (r: Relic, field: number[]) => r.tiles.filter((i) => field[i] < 0).length;
function result(run: Run) {
  if (run.closed) return '主动收工';
  if (run.field.every((c) => c < 0)) return '全部砖块已挖完';
  if (legal(run.field).length) return '';
  const { links } = gridFor(run.field);
  const connected = run.field.some((color, i) => color >= 0 && links[i].some((j) => run.field[j] >= 0));
  return connected && run.remixes ? '' : '没有可挖的连块了';
}
function strike(run: Run, cells: number[]): Run {
  const field = breakTiles(run.field, cells);
  const found = run.loot.filter((r) => !run.cards.includes(r.id) && exposed(r, field) === r.tiles.length);
  const cards = run.cards.concat(found.map((r) => r.id));
  const points = run.points + cells.length * 5 + found.reduce((total, r) => total + value(r.id), 0);
  return {
    ...run,
    route: cells.includes(run.route[0]) ? run.route.slice(1) : [],
    field,
    cards,
    points,
    turns: run.turns + 1,
    moves: run.moves.concat(cells[0]),
  };
}
function remix(run: Run): Run {
  const pick = randomIndex(run.code + run.turns * 257 + run.remixes * 73);
  const field = run.field.map((c) => (c < 0 ? -1 : (c + 1 + pick(3)) % 4));
  const { positions, links } = gridFor(field);
  // Only recolour singletons, preserving existing pairs.
  for (const i of positions) {
    if (field[i] < 0 || patch(field, i).length > 1) continue;
    const adjacent = links[i].filter((j) => field[j] >= 0);
    if (adjacent.length) field[i] = field[adjacent[pick(adjacent.length)]];
  }
  return {
    ...run,
    route: [],
    field,
    remixes: run.remixes - 1,
    moves: run.moves.concat(-1),
  };
}
let marked: number[] = [];
const finished = () => Boolean(result(round));
const completeSet = () => round.cards.length === round.loot.length;

const query = new URL(window.location.href).searchParams;
const invite = Number(query.get('mine'));
const challenge = Number(query.get('vs'));
let round = deal(Number.isSafeInteger(invite) && invite > 0 && invite <= 99999999 ? invite : dayNumber());
const byId = (id: string) => document.getElementById(id)!;
const tap = (id: string, action: () => void) => {
  byId(id).onclick = action;
};
const surface = document.querySelector('canvas')!;
const brush = surface.getContext('2d')!;
const popup = document.querySelector('dialog')!;
const panel = document.querySelector('section')!;
const atlases = ['pieces', 'tokens', 'wardrobe', 'hats', 'friends'];
const sheets = atlases.map(() => new Image());
const hatIds = [12, 13, 20, 21];
const friendIds = [8, 17, 22, 23, 24];
const atlasIndex = (id: number) => (friendIds.includes(id) ? 4 : hatIds.includes(id) ? 3 : id === 2 || id >= 12 ? 2 : [3, 11].includes(id) ? 1 : 0);
const keyName = 'fanmine_4';
const book = new Set<number>();
let record = 0;
const bestBySize: Record<number, number> = {};
let cursor = -1;
let enabled = false;
let synth: AudioContext | undefined;

// Keep the local points account separate from the optional cloud album.
// Persist the debit and replay log together, so a refresh resumes the paid round.
const walletKey = 'fanmine_wallet_1';
const fee = 50;
const initial = 200;
const price = (id: number) => 6 + 2 * Array.from(shapes[id].join('')).filter((c) => c === '#').length;
const income = (run: Run) => run.cards.reduce((sum, id) => sum + price(id), 0);
const net = (run: Run) => income(run) - fee;
const signed = (amount: number) => (amount > 0 ? `+${amount}` : String(amount));
let balance = initial;
let walletSnapshot: string | null = null;
let volatile = false;
function saveWallet(next: number, active?: Run) {
  const data = JSON.stringify({
    balance: next,
    game: active ? { layout: 3, code: active.code, moves: active.moves } : null,
  });
  if (!volatile) {
    try {
      if (localStorage.getItem(walletKey) !== walletSnapshot) {
        windowBox(
          '<h2>积分记录已更新</h2><p>另一个页面修改了积分，请刷新后继续。</p><button id="syncGame">刷新</button>',
        );
        tap('syncGame', () => window.location.reload());
        return false;
      }
      localStorage.setItem(walletKey, data);
    } catch {
      volatile = true;
    }
  }
  walletSnapshot = data;
  balance = next;
  return true;
}
function restoreGame() {
  try {
    walletSnapshot = localStorage.getItem(walletKey);
    if (!walletSnapshot) return false;
    const data = JSON.parse(walletSnapshot);
    if (!Number.isSafeInteger(data.balance) || data.balance < 0) return false;
    balance = data.balance;
    const { game } = data;
    if (!game || !Number.isSafeInteger(game.code) || !Array.isArray(game.moves) || game.moves.length > 52) return false;
    // Old move sequences would be applied to a different board after expanding the pool.
    if (game.layout === undefined || game.layout === 2) {
      if (!saveWallet(balance + fee)) return false;
      start(round.code);
      talk(2, '藏品更新，旧积分场已退回 50 分入场费。');
      return true;
    }
    let current = { ...deal(game.code), paid: true };
    const history: Run[] = [];
    for (const move of game.moves) {
      if (result(current) || !Number.isInteger(move)) return false;
      history.push(current);
      if (move === -1 && current.remixes) current = remix(current);
      else {
        const group = patch(current.field, move);
        if (group.length < 2) return false;
        current = strike(current, group);
      }
    }
    if (result(current)) return false;
    round = current;
    past.push(...history);
    update();
    talk(3, '已恢复积分场，入场费已扣过。');
    return true;
  } catch {
    volatile = true;
    return false;
  }
}
function receipt(run: Run, preview = false) {
  const earned = income(run);
  const cash = preview ? balance + earned : balance;
  const profit = net(run);
  const items = run.cards
    .map((id) => `<div class="entry">${sticker(id)}${names[id]}<span>+${price(id)}</span></div>`)
    .join('');
  return `<div class="receipt"><strong>${preview ? '现在收工 · ' : ''}${profit === 0 ? '刚好回本' : profit > 0 ? `净赚 ${profit} 分` : `亏损 ${-profit} 分`}</strong>
 ${items || '<p>还没有完整出土的藏品</p>'}
 <p>藏品收入 ${earned} − 入场费 ${fee} = ${signed(profit)}<br>${preview ? '预计余额' : '结算后余额'} ${cash} 分</p></div>`;
}
function offer() {
  if (round.paid && !finished()) {
    windowBox(
      `<h2>本局明细</h2>${receipt(round, true)}<p>未出土</p>${
        round.loot
          .filter((r) => !round.cards.includes(r.id))
          .map(
            (r) => `<div class="entry">${sticker(r.id)}${names[r.id]} · ${exposed(r, round.field)}/${r.tiles.length} 格<span>${price(r.id)} 分</span></div>`,
          )
          .join('') || '全部出土'
      }<div class="actions"><button id="goBack" class="primary">继续挖</button></div>`,
    );
    tap('goBack', () => popup.close());
    return;
  }
  const refill = balance < fee;
  windowBox(`<h2>积分场 · 10×10</h2><p>余额 <em>${balance}</em> 分 · 入场 ${fee} 分</p>
 <p>每件底价 6 分，每格再加 2 分。只算完整出土的藏品，人气另计。随时可收工。</p>
 <div class="prices">${names.map((name, id) => `<span>${sticker(id)}${name}<b>${price(id)} 分</b></span>`).join('')}</div>
 <small>${volatile ? '无法保存，仅本次页面有效。' : '积分仅保存在本机。'}游戏积分不可充值或兑换。${refill ? '余额不足，可免费重置到 200 分。' : '确认后将开启标准新盘，共 5 件。'}</small>
 <div class="actions"><button id="cancel">返回</button><button class="primary" id="enter">${refill ? '重置积分' : '支付 50 分入场'}</button></div>`);
  tap('cancel', () => popup.close());
  tap('enter', () => {
    if (refill) {
      if (saveWallet(initial)) {
        update();
        offer();
      }
      return;
    }
    const game = { ...deal(freshCode(1)), paid: true };
    if (saveWallet(balance - fee, game)) start(game.code, game);
  });
}
function closeShift() {
  if (finished()) {
    finish();
    return;
  }
  windowBox(
    `<h2>现在收工？</h2><p>已出土 ${round.cards.length}/${round.loot.length} 件 · 人气 ${round.points}</p>${round.paid ? receipt(round, true) : '<p>按已挖出的件数结算，收工后不能撤回。</p>'}<div class="actions"><button id="resume">继续挖</button><button id="cash" class="primary">确认收工</button></div>`,
  );
  tap('resume', () => popup.close());
  tap('cash', () => advance({ ...round, closed: true }));
}
tap('mode', offer);
tap('end', closeShift);

const rival = () => (round.code === invite && Number.isInteger(challenge) && challenge > 0 && challenge < 5000 ? challenge : 0);
const edition = () => (round.paid
    ? '积分场'
    : round.code === dayNumber()
      ? `每日同盘 ${new Date(round.code * 86400000).toISOString().slice(5, 10).replace('-', '.')}`
      : `${round.level.name}场 ${round.level.side}×${round.level.side}`);
function sticker(n: number) {
  const [x, y, w, h] = crops[n];
  const scale = 93 / Math.max(w, h);
  return `<i aria-hidden="true"><b class="art${atlasIndex(n)}" style="width:${w * scale}%;height:${h * scale}%;background-size:${125400 / w}% ${125400 / h}%;background-position:${(100 * x) / (1254 - w)}% ${(100 * y) / (1254 - h)}%"></b></i>`;
}
let lastLine = '';
function talk(n: number, text: string) {
  lastLine = text;
  document.querySelector('#host i')!.outerHTML = sticker(n);
  byId('line').textContent = text;
}
// Save slot 17 belonged to the retired cap. Never unlock the halo from that slot.
const bookId = (id: number) => (id === 17 ? 25 : id >= 25 ? id + 1 : id);
function remember() {
  const text = JSON.stringify({ record, bestBySize, book: Array.from(book, bookId) });
  try {
    window.localStorage.setItem(keyName, text);
  } catch {
    /* Temporary storage only. */
  }
  return text;
}
function absorb(data?: string | null) {
  if (!data) return;
  const progress = JSON.parse(data);
  if (Number.isInteger(progress.record) && progress.record > record && progress.record < 5000) record = progress.record;
  for (const { side } of levels) {
    const best = progress.bestBySize?.[side];
    if (Number.isInteger(best) && best > (bestBySize[side] ?? 0) && best < 5000) bestBySize[side] = best;
  }
  if (Array.isArray(progress.book)) names.forEach((_, n) => {
      if (progress.book.includes(bookId(n))) book.add(n);
    });
}

function beep(length: number) {
  if (!enabled || !window.AudioContext) return;
  synth ??= new AudioContext();
  const audio = synth;
  for (let step = 0; step < length; step++) {
    const tone = audio.createOscillator();
    const envelope = audio.createGain();
    const time = audio.currentTime + step * 0.075;
    tone.frequency.value = [392, 523, 659, 784, 1046][step];
    envelope.gain.setValueAtTime(0.055, time);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.23);
    tone.connect(envelope).connect(audio.destination);
    tone.start(time);
    tone.stop(time + 0.24);
  }
}
function paintCard(g: CanvasRenderingContext2D, n: number, x: number, y: number, size: number) {
  const sheet = sheets[atlasIndex(n)];
  if (!sheet.naturalWidth) return;
  const [sx, sy, w, h] = crops[n];
  const scale = size / Math.max(w, h);
  g.drawImage(
    sheet,
    sx,
    sy,
    w,
    h,
    x + (size - w * scale) / 2,
    y + (size - h * scale) / 2,
    w * scale,
    h * scale,
  );
}
// The two concave corners of a zigzag are slightly staggered in the art.
// Interpolate between them across the connected cells, once per sprite.
const bends: Record<number, number[]> = {
  9: [1010, 1010, 1033, 1055, 1055],
  10: [1039, 1039, 981, 981],
};
const lowerSplits: Record<number, number> = { 20: 90, 22: 80, 23: 64 };
const sprites = new Map<number, HTMLCanvasElement>();
function boardSprite(id: number, sheet: HTMLImageElement) {
  const cached = sprites.get(id);
  if (cached) return cached;
  const image = document.createElement('canvas');
  const shape = shapes[id];
  image.width = shape[0].length * 105;
  image.height = shape.length * 105;
  const g = image.getContext('2d')!;
  const [xs, ys] = slices[id];
  const bend = bends[id];
  shape.forEach((line, y) => {
    Array.from(line).forEach((cell, x) => {
      if (cell !== '#') return;
      const w = xs[x + 1] - xs[x];
      const h = ys[y + 1] - ys[y];
      // Preserve the flare of each hem and the edge of the jelly plate above the final row.
      const upperHeight = y === 2 ? lowerSplits[id] : undefined;
      if (upperHeight) {
        g.drawImage(sheet, xs[x], ys[y], w, upperHeight, x * 105, 210, 105, 60);
        g.drawImage(sheet, xs[x], ys[y] + upperHeight, w, h - upperHeight, x * 105, 270, 105, 45);
        return;
      }
      if (!bend) {
        g.drawImage(sheet, xs[x], ys[y], w, h, x * 105, y * 105, 105, 105);
        return;
      }
      const vertical = shape.length === 3;
      const k = vertical ? y : x;
      for (let i = 0; i < 105; i++) {
        const split = bend[k] + ((bend[k + 1] - bend[k]) * (i + 0.5)) / 105;
        if (vertical) {
          const left = x ? split : xs[0];
          g.drawImage(
            sheet,
            left,
            ys[y] + (i * h) / 105,
            (x ? xs[2] : split) - left,
            h / 105,
            x * 105,
            y * 105 + i,
            105,
            1,
          );
        } else {
          const top = y ? split : ys[0];
          g.drawImage(
            sheet,
            xs[x] + (i * w) / 105,
            top,
            w / 105,
            (y ? ys[2] : split) - top,
            x * 105 + i,
            y * 105,
            1,
            105,
          );
        }
      }
    });
  });
  sprites.set(id, image);
  return image;
}
function drawRelic(g: CanvasRenderingContext2D, r: Relic) {
  const sheet = sheets[atlasIndex(r.id)];
  if (!sheet.naturalWidth) return;
  const { col, row } = gridFor(round.field);
  const image = boardSprite(r.id, sheet);
  g.save();
  g.translate((col(r.anchor) + r.width / 2) * 105, (row(r.anchor) + r.height / 2) * 105);
  g.rotate((r.turn * Math.PI) / 2);
  g.drawImage(image, -image.width / 2, -image.height / 2);
  g.restore();
}
const palette = [
  ['#ff849c', '#cb466b', '♥'],
  ['#ffdc67', '#dd902c', '★'],
  ['#75d6ff', '#378ace', '◆'],
  ['#76e2be', '#239a87', '✿'],
];
let hover = -1;
function previewField(group: number[]) {
  return group.length >= 2 && !round.closed ? breakTiles(round.field, group) : null;
}
function draw() {
  const { positions, col, row, side } = gridFor(round.field);
  if (surface.width !== side * 105) {
    surface.width = side * 105;
    surface.height = side * 105;
  }
  const g = brush;
  g.fillStyle = '#302456';
  g.fillRect(0, 0, surface.width, surface.height);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  function block(x: number, y: number, w: number, h: number, r: number, ink: string) {
    g.fillStyle = ink;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  }
  const { field } = round;
  // Clip to the entire dug cell, including the gutters around rounded bricks.
  const dug = new Path2D();
  for (const i of positions) {
    if (field[i] >= 0) continue;
    const x = col(i) * 105;
    const y = row(i) * 105;
    block(x + 3, y + 3, 99, 99, 15, '#453568');
    block(x + 45, y + 45, 15, 15, 8, '#67528d');
    dug.rect(x, y, 105, 105);
  }
  g.save();
  g.clip(dug);
  for (const r of round.loot) if (exposed(r, field)) drawRelic(g, r);
  g.restore();
  const focus = patch(field, cursor < 0 ? hover : cursor);
  const preview = previewField(focus);
  const affected = preview ? positions.filter((i) => preview[i] >= 0 && preview[i] !== field[i]) : [];
  // Pulse just the forecast overlay, keeping the actual bricks and their symbols intact.
  const forecast = byId('forecast');
  if (preview && affected.length) {
    forecast.setAttribute('viewBox', `0 0 ${surface.width} ${surface.height}`);
    forecast.innerHTML = affected.map((i) => {
      const [face, , symbol] = palette[preview[i]];
      return `<g transform="translate(${col(i) * 105 + 82} ${row(i) * 105 + 23})">
        <circle r="18" fill="${face}" stroke="#281f52" stroke-width="4"/>
        <text y="1" text-anchor="middle" dominant-baseline="central" fill="#281f52">${symbol}</text>
      </g>`;
    }).join('');
    byId('line').innerText = `消除 ${focus.length} 格 · ${affected.length} 块邻砖将变为右上角的颜色。`;
  } else {
    forecast.replaceChildren();
    byId('line').innerText = lastLine;
  }
  for (const i of positions) {
    const x = col(i) * 105;
    const y = row(i) * 105;
    if (field[i] >= 0) {
      const [face, edge, symbol] = palette[field[i]];
      block(x + 3, y + 3, 99, 99, 19, edge);
      block(x + 3, y + 3, 99, 86, 19, face);
      block(x + 14, y + 10, 30, 7, 4, '#ffffff80');
      g.font = 'bold 56px "Segoe UI Symbol",sans-serif';
      g.fillStyle = edge;
      g.fillText(symbol, x + 52, y + 51);
      g.fillStyle = '#fffdf1';
      g.fillText(symbol, x + 52, y + 46);
    }
    if (marked.includes(i) || focus.includes(i) || cursor === i) {
      g.lineWidth = 9;
      g.strokeStyle = marked.includes(i) ? '#fc2b64' : '#fff';
      g.beginPath();
      g.roundRect(x + 7, y + 7, 91, 91, 16);
      g.stroke();
    }
  }
}
function update() {
  surface.setAttribute(
    'aria-label',
    `${round.level.side} 行 ${round.level.side} 列挖宝，方向键预览，回车挖同色连块`,
  );
  byId('edition').innerText = edition();
  byId('team').style.setProperty('--items', String(round.loot.length));
  byId('heat').innerText = String(round.points);
  byId('count').innerText = `${round.cards.length}/${round.loot.length}`;
  (byId('hint') as HTMLButtonElement).disabled = finished();
  byId('end').innerText = finished() ? '战报' : '收工';
  byId('mode').innerText = round.paid && !finished() ? '明细' : '积分模式';
  byId('wallet').innerText = round.paid
    ? `余额 ${balance} · ${finished() ? '净得' : '预计'} ${signed(net(round))}`
    : `余额 ${balance} 分`;
  byId('mix').innerText = `换色×${round.remixes}`;
  (byId('mix') as HTMLButtonElement).disabled = !round.remixes || finished();
  (byId('undo') as HTMLButtonElement).disabled = !past.length || (finished() && (round.paid || round.closed));
  byId('team').innerHTML = round.loot
    .map(
      (r) => `<button class="${round.cards.includes(r.id) ? 'got' : ''}" aria-label="${names[r.id]}">${sticker(r.id)}${exposed(r, round.field)}/${r.tiles.length}${round.paid ? `<b>+${price(r.id)}</b>` : ''}</button>`,
    )
    .join('');
  byId('team')
    .querySelectorAll('button')
    .forEach((button, k) => {
      button.onclick = () => {
        const r = round.loot[k];
        const n = exposed(r, round.field);
        marked = [];
        talk(
          r.id,
          `${names[r.id]} · ${round.cards.includes(r.id) ? quotes[r.id] : n ? `还差 ${r.tiles.length - n} 格。` : '还没露头，先挖大块！'}`,
        );
        draw();
      };
    });
  draw();
}
function start(code: number, game = deal(code)) {
  popup.close();
  round = game;
  past.length = 0;
  marked = [];
  cursor = -1;
  hover = -1;
  update();
  if (round.paid) {
    talk(2, '已扣 50 分。挖完一整件才有收入，随时可收工。');
    return;
  }
  talk(2, `${rival() ? `好友 ${rival()} 分！` : ''}点相连的同色砖消除。长按或悬停可预览邻砖变色。`);
}
function advance(next: Run) {
  const reason = result(next);
  if (next.paid && !saveWallet(balance + (reason ? income(next) : 0), reason ? undefined : next)) return;
  past.push(round);
  round = next;
  marked = [];
  hover = -1;
  round.cards.forEach((id) => book.add(id));
  if (reason) {
    record = Math.max(record, round.points);
    const { side } = round.level;
    bestBySize[side] = Math.max(bestBySize[side] ?? 0, round.points);
  }
  if (reason || next.cards.length > past[past.length - 1].cards.length) remember();
  update();
  if (reason) {
    talk(3, `${reason}，挖出 ${next.cards.length} 件！`);
    if (next.closed) finish();
    else setTimeout(() => {
        if (round === next && !popup.open) finish();
      }, 500);
  } else if (!legal(next.field).length) talk(3, '还有相邻砖，换色后可以继续挖！');
  else if (completeSet()) talk(3, '全部出土！可以收工，也可以继续刷人气。');
}
function choose(n: number) {
  if (round.field[n] < 0) {
    const relic = round.loot.find((r) => r.tiles.includes(n));
    if (!relic) return;
    if (!round.cards.includes(relic.id)) {
      talk(
        relic.id,
        `${names[relic.id]}还差 ${relic.tiles.length - exposed(relic, round.field)} 格，完整出土后可查看大图。`,
      );
      return;
    }
    windowBox(
      `<h2>${names[relic.id]}</h2><div class="portrait">${sticker(relic.id)}</div><p>已挖 ${exposed(relic, round.field)}/${relic.tiles.length} 格${round.paid ? ` · 价值 ${price(relic.id)} 分` : ''}</p>`,
    );
    return;
  }
  if (finished() || !(round.field[n] >= 0)) return;
  const cells = patch(round.field, n);
  if (cells.length < 2) {
    talk(5, '至少两块上下左右相连。消掉邻砖会让它变色！');
    return;
  }
  const next = strike(round, cells);
  const card = next.cards[round.cards.length];
  const tag = document.createElement('span');
  tag.innerText = `+${next.points - round.points}`;
  const { side, col, row } = gridFor(round.field);
  tag.style.left = `${((col(n) + 0.5) * 100) / side}%`;
  tag.style.top = `${((row(n) + 0.5) * 100) / side}%`;
  byId('floor').append(tag);
  setTimeout(() => tag.remove(), 850);
  if (card !== undefined) {
    const pair = duos.findIndex((ids) => ids.includes(card) && ids.every((id) => next.cards.includes(id)));
    const reaction = pair < 0 ? quotes[card] : cheers[pair];
    talk(card, `${names[card]}出土！${next.paid ? `收入 +${income(next) - income(round)} 分` : reaction}`);
  } else {
    const partial = next.loot.find((r) => r.tiles.some((i) => cells.includes(i)));
    talk(
      partial?.id ?? 2,
      `${cells.length} 连消！${partial ? `${names[partial.id]}露头了，还差 ${partial.tiles.length - exposed(partial, next.field)} 格。` : '邻砖已变色，小心别留下孤砖。'}`,
    );
  }
  beep(next.cards.length === next.loot.length ? 5 : card !== undefined ? 3 : 1);
  advance(next);
}
function undo() {
  if (!past.length || (finished() && (round.paid || round.closed))) return;
  if (round.paid && !saveWallet(balance, past[past.length - 1])) return;
  popup.close();
  round = past.pop()!;
  marked = [];
  hover = -1;
  update();
  talk(2, '已撤回，换个顺序试试！');
}
tap('undo', undo);
tap('mix', () => {
  if (!round.remixes || finished()) return;
  talk(7, '剩余砖已重新配色。');
  advance(remix(round));
});
tap('hint', () => {
  if (finished()) return;
  hover = -1;
  cursor = -1;
  const choices = legal(round.field);
  marked = !round.paid && round.route.length ? patch(round.field, round.route[0]) : (choices[0] ?? []);
  talk(8, marked.length ? `红框可消 ${marked.length} 格。` : round.remixes ? '试试换色！' : '试试撤回！');
  draw();
});
function hit(e: MouseEvent) {
  const { side } = round.level;
  const box = surface.getBoundingClientRect();
  const x = Math.floor(((e.clientX - box.left) * side) / box.width);
  const y = Math.floor(((e.clientY - box.top) * side) / box.height);
  return x >= 0 && x < side && y >= 0 && y < side ? y * side + x : -1;
}
let holdTimer: number | undefined;
let held = false;
let touchStart = -1;
function resetTouch() {
  window.clearTimeout(holdTimer);
  touchStart = -1;
}
surface.oncontextmenu = (e) => e.preventDefault();
surface.onpointerdown = (e) => {
  held = false;
  resetTouch();
  if (e.pointerType === 'mouse' || !e.isPrimary) return;
  touchStart = hit(e);
  holdTimer = window.setTimeout(() => {
    held = true;
    cursor = -1;
    hover = touchStart;
    draw();
  }, 300);
};
surface.onpointermove = (e) => {
  if (e.pointerType !== 'mouse' && touchStart < 0) return;
  const index = hit(e);
  if (e.pointerType !== 'mouse' && touchStart !== index) {
    held = true;
    window.clearTimeout(holdTimer);
  }
  if ((held || e.pointerType === 'mouse') && hover !== index) {
    hover = index;
    cursor = -1;
    draw();
  }
};
surface.onpointerup = resetTouch;
surface.onpointercancel = () => {
  resetTouch();
  hover = -1;
  draw();
};
surface.onpointerleave = (e) => {
  if (e.pointerType !== 'mouse') return;
  hover = -1;
  draw();
};
surface.onclick = (e) => {
  if (held) {
    held = false;
    return;
  }
  cursor = -1;
  hover = -1;
  draw();
  choose(hit(e));
};
surface.onkeydown = (e) => {
  const step = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.key);
  if (step >= 0) {
    e.preventDefault();
    const { side } = round.level;
    hover = -1;
    cursor = cursor < 0 ? 0 : (round.field.length + cursor + [-side, side, -1, 1][step]) % round.field.length;
    draw();
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    hover = -1;
    choose(Math.max(0, cursor));
  }
};

function windowBox(content: string) {
  panel.innerHTML = `${content}<output aria-live="polite"></output>`;
  if (!popup.open) popup.showModal();
  popup.scrollTop = 0;
  return panel.querySelector('output')!;
}
tap('dismiss', () => popup.close());
tap('sound', () => {
  enabled = !enabled;
  byId('sound').innerText = enabled ? '有声' : '静音';
  beep(2);
});
tap('rules', () => windowBox(`<h2>异形挖宝</h2>
<p>上下左右相连的同色砖，<em>至少 2 格</em>就能一起挖，不限次数。砖块不会下落。</p>
<p>只改变被消除砖块上下左右的邻砖，每块只变一次。悬停或长按时，砖面保留当前颜色，右上角的小圆标显示下一种颜色。长按松开不会挖，再轻点才挖。<br>粉 ♥ → 黄 ★ → 蓝 ◆ → 绿 ✿ → 粉 ♥</p>
<p>藏品会旋转，按实际形状挖。挖开一格就露出一格。点露出的部分可查剩余格数，完整出土后可点开看大图。孤砖只影响对应藏品，其他地方可以继续挖。</p>
<p>每砖加 5 人气，整件另加 100～180 人气。本局可换色 ${round.level.mixes} 次。</p>
<p>随时可以收工，没挖齐也能结算。无连块时可换色，只剩孤砖或换色用完且没法再挖时自动收工。</p><p>积分场每局 50 分，按完整出土的藏品结算。免费场不扣积分。</p><small>北京时间零点换盘 · 非官方粉丝创作</small>`),);
tap('switch', () => {
  if (round.paid && !finished()) {
    closeShift();
    return;
  }
  windowBox(`<h2>选择棋盘</h2>
  <div class="boards"><button id="today"><b>每日同盘</b><span>10×10 · 5 件 · 可上榜</span></button>
  ${levels.map((level, i) => `<button class="pick" data-index="${i}"><b>${level.name}</b><span>${level.side}×${level.side} · ${level.count} 件 · 换色 ${level.mixes} 次</span></button>`).join('')}</div>
  <small>自由场每次随机生成。选定后替换本局，已收集的藏品会保留。</small>`);
  tap('today', () => start(dayNumber()));
  panel.querySelectorAll<HTMLButtonElement>('.pick').forEach((button, index) => {
    button.onclick = () => start(freshCode(index));
  });
});
tap('progress', () => windowBox(`<h2>本局藏品 · ${round.level.name}盘</h2>
  ${round.loot.map((r) => `<div class="entry">${sticker(r.id)}${names[r.id]}<span>${round.cards.includes(r.id) ? '已出土' : `已挖 ${exposed(r, round.field)}/${r.tiles.length} 格`}</span></div>`).join('')}
  <small>本尺寸最高人气 ${bestBySize[round.level.side] ?? '暂无记录'}</small>`),);
let busy = false;
function album() {
  const order = Array.from(new Set([...hatIds, 17, 8, 4, 22, 23, 24, ...names.keys()]));
  const out =
    windowBox(`<h2>藏品图鉴 · ${book.size}/${names.length}</h2><div class="grid">${order.map((i) => `<button class="${book.has(i) ? '' : 'locked'}">${sticker(i)}${names[i]}</button>`).join('')}</div>
 <p id="quote">${book.size === names.length ? '全图鉴达成！今天也是端水大师' : '点藏品看占格形状，出土后解锁弹幕'}</p><p>个人最高 ${record} 分</p><div class="bests">${levels.map((l) => `<span>${l.name}盘 <b>${bestBySize[l.side] ?? '—'}</b></span>`).join('')}</div>
 <small>收藏和最高分默认只存本机。</small>${platform() ? '<small>同步时与当前账号的云端记录合并并回写，供跨设备使用。</small><button id="merge">同意并同步一次</button>' : ''}`);
  panel.querySelectorAll<HTMLButtonElement>('.grid button').forEach((button, index) => {
    const n = order[index];
    button.onclick = () => {
      const mask = shapes[n];
      const cells = mask.join('');
      const detail = byId('quote');
      detail.innerHTML = `<span class="mask" style="grid-template-columns:repeat(${mask[0].length},9px)">${Array.from(cells, (cell) => (cell === '#' ? '<b></b>' : '<span></span>')).join('')}</span>${names[n]} · ${cells.split('#').length - 1} 格<br>${book.has(n) ? quotes[n] : '还没挖到，继续加油！'}`;
      detail.scrollIntoView({ block: 'nearest' });
    };
  });
  const api = platform();
  if (!api) return;
  const control = byId('merge') as HTMLButtonElement;
  control.disabled = busy;
  control.onclick = async () => {
    if (busy) return;
    busy = true;
    control.disabled = true;
    try {
      if (!(await api.isSupport('getCloudStorage')) || !(await api.isSupport('setCloudStorage'))) throw new Error();
      const cloud = await api.getCloudStorage([keyName]);
      absorb(cloud[keyName]);
      await api.setCloudStorage({ [keyName]: remember() });
      if (out.isConnected && popup.open) {
        busy = false;
        album();
        panel.querySelector('output')!.innerText = '本次同步成功';
      }
    } catch {
      out.innerText = '同步未完成，请登录后稍后再试';
    } finally {
      busy = false;
      const current = byId('merge') as HTMLButtonElement | null;
      if (current) current.disabled = false;
    }
  };
}
tap('album', album);
const ladders = new Map<string, Awaited<ReturnType<Bridge['getRankList']>>>();
async function ladder(period: string) {
  const out = windowBox(
    `<h2>发掘排行榜</h2><div class="actions"><button id="day">日榜</button><button id="all">总榜</button></div><small>每日同盘 · 最高分优先 · 同分先到先得</small><div id="rows"></div>${finished() ? '<button id="back">回战报</button>' : ''}`,
  );
  const rows = byId('rows');
  byId(period).classList.add('primary');
  tap('day', () => ladder('day'));
  tap('all', () => ladder('all'));
  if (finished()) tap('back', finish);
  const id = period + dayNumber();
  try {
    const api = platform();
    if (!api || !(await api.isSupport('getRankList'))) throw new Error();
    out.innerText = '正在取榜…';
    if (!ladders.has(id)) ladders.set(id, await api.getRankList({ period, limit: 15, board: 2 }));
    const results = ladders.get(id)!;
    out.innerText = results.length ? '' : '首席还空着，等你来坐！';
    for (const entry of results) {
      const entryRow = document.createElement('div');
      entryRow.className = 'entry';
      entryRow.innerText = `${entry.rank}   ${entry.nickname}`;
      const mark = document.createElement('span');
      mark.innerText = String(entry.score);
      entryRow.append(mark);
      rows.append(entryRow);
    }
  } catch {
    out.innerText = `榜单暂不可用 · 本机最高 ${record} 分`;
  }
}
tap('top', () => ladder('day'));
function badge() {
  if (round.paid) return net(round) === 0
      ? '刚好回本'
      : net(round) > 0
        ? `净赚 ${net(round)} 分`
        : `亏损 ${-net(round)} 分`;
  return completeSet() ? '全员出土！' : `挖到了 ${round.cards.length} 件`;
}
function print() {
  const page = document.createElement('canvas');
  page.width = 800;
  page.height = 860;
  const g = page.getContext('2d')!;
  g.fillStyle = '#302456';
  g.fillRect(0, 0, 800, 860);
  g.textAlign = 'center';
  function caption(text: string, y: number, size: number, ink = '#fff7de') {
    g.font = `900 ${size}px Microsoft YaHei, sans-serif`;
    g.fillStyle = ink;
    g.fillText(text, 400, y);
  }
  caption(`挖到你的推！ / ${edition()}`, 62, 32, '#8debe8');
  caption(badge(), 149, 70, '#ffdf54');
  const count = round.loot.length;
  const first = count === 3 ? 3 : Math.floor(count / 2);
  const size = count === 7 ? 165 : 210;
  for (let i = 0; i < count; i++) {
    const n = round.cards[i];
    const top = i < first;
    const length = top ? first : count - first;
    const x = (800 - length * (size + 18) + 18) / 2 + (top ? i : i - first) * (size + 18);
    const y = count === 3 ? 322 : (top ? 212 : 463) + (210 - size) / 2;
    g.beginPath();
    g.roundRect(x, y, size, size, 24);
    g.fillStyle = '#574980';
    g.fill();
    if (n !== undefined) paintCard(g, n, x + 5, y + 5, size - 10);
    else {
      g.fillStyle = '#a394cf';
      g.fillText('?', x + size / 2, y + size / 2 + 22);
    }
  }
  caption(`${round.points} 人气   /   ${round.cards.length} 件出土`, 779, 50);
  caption(
    round.paid
      ? `入场 −50  ·  藏品 +${income(round)}  ·  净得 ${signed(net(round))}`
      : '异形挖宝  ·  同一盘，你能比我多几分？',
    831,
    29,
    '#ffb9dd',
  );
  try {
    return page.toDataURL('image/png');
  } catch {
    return '';
  }
}
async function send(out: HTMLElement, pic?: string) {
  const api = platform();
  const route = `index.html?mine=${round.code}&vs=${round.points}`;
  try {
    if (pic) {
      if (api && (await api.isSupport('sharePicture'))) await api.sharePicture({ base64Data: pic });
      else {
        const exportLink = document.createElement('a');
        exportLink.download = '异形挖宝.png';
        exportLink.href = pic;
        exportLink.click();
        out.innerText = '也可以长按战报保存';
      }
    } else if (api && (await api.isSupport('share'))) await api.share({ path: route });
    else if (window.location.protocol === 'file:') out.innerText = '离线版可保存战报，在线版支持同盘邀战';
    else {
      const address =
        api && (await api.isSupport('getQrCode'))
          ? (await api.getQrCode({ path: route })).url
          : new URL(route, window.location.href).href;
      const text = `《挖到你的推！》${badge()}，${round.points} 分，同盘来战！ ${address}`;
      try {
        await navigator.clipboard.writeText(text);
        out.innerText = '挑战链接已复制';
      } catch {
        out.innerText = text;
      }
    }
  } catch {
    out.innerText = '未完成分享，可直接截图留念';
  }
}
function finish() {
  const pic = print();
  const session = round;
  const submit = !session.paid && session.code === dayNumber();
  const free = !session.paid && !submit;
  const rescue = !session.closed && !session.paid && past.length > 0;
  const challengeText = rival()
    ? ` · 好友 ${rival()} 分，${session.points > rival() ? '你赢了！' : session.points === rival() ? '平手！' : '再战？'}`
    : '';
  const out =
    windowBox(`${pic ? `<img src="${pic}" class="${session.paid ? 'smallReport' : ''}" alt="战报">` : `<h2>${badge()} · ${session.points} 分</h2>`}
 <p>${result(session)} · 出土 ${session.cards.length}/${session.loot.length} 件${challengeText}</p>${session.paid ? receipt(session) : ''}
 ${free ? `<button id="fresh" class="primary">再来一盘 · ${session.level.name}随机场</button>` : ''}\n <div class="actions">${rescue ? '<button id="rescue">撤回</button>' : ''}<button class="primary" id="duel">邀战同盘</button>${pic ? '<button id="photo">晒战报</button>' : ''}<button id="again">${session.paid ? '再开积分场' : '重玩同盘'}</button></div>
 ${submit ? '<small>上榜自愿提交本局分数，榜单展示昵称与分数。</small><div class="actions"><button id="post">提交上榜</button><button id="ladder">查排行</button></div>' : '<small>本场不计入每日榜</small>'}`);
  if (free) tap('fresh', () => start(freshCode(levels.indexOf(session.level))));
  if (rescue) tap('rescue', undo);
  tap('again', () => (session.paid ? offer() : start(session.code)));
  tap('duel', () => send(out));
  if (pic) tap('photo', () => send(out, pic));
  if (!submit) return;
  tap('ladder', () => ladder('day'));
  const button = byId('post') as HTMLButtonElement;
  button.disabled = session.posted;
  if (button.disabled) button.innerText = '已提交';
  button.onclick = async () => {
    const api = platform();
    if (session.posted || session.code !== dayNumber()) {
      out.innerText = '本场已结束';
      return;
    }
    button.disabled = true;
    session.posted = true;
    try {
      if (!api || !(await api.isSupport('submitScore'))) throw new Error();
      await api.submitScore({ board: 2, score: session.points });
      ladders.clear();
      button.innerText = '已提交';
      out.innerText = '已提交！榜单保留最高分。';
    } catch {
      session.posted = false;
      button.disabled = false;
      out.innerText = '没有提交成功，请登录后稍后重试。';
    }
  };
}
function fit() {
  const wrap = byId('shell');
  const style = window.getComputedStyle(wrap);
  const width = wrap.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const height = wrap.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  const wide = width > 550 && width > height * 1.16;
  const mini = height < 530 || (!wide && height - width < 240);
  const compact = !wide && height < 390;
  const tight = height < 685 || (!wide && height - width < 385);
  wrap.className = [
    compact ? 'compact' : '',
    wide ? 'wide' : '',
    mini ? 'mini' : '',
    tight ? 'tight' : '',
  ].join(' ');
  const size = wide
    ? Math.min(width * 0.52, height - 6, 660)
    : Math.min(width, Math.max(165, height - (compact ? 174 : mini ? 208 : tight ? 282 : 370)), 530);
  wrap.style.setProperty('--fit', `${Math.floor(size)}px`);
}
function applyInsets(data: Safe) {
  Object.entries(data.safeArea).forEach(([side, px]) => document.documentElement.style.setProperty(
      `--${side === 'bottom' || side === 'top' ? 'sdk-' : ''}${side}`,
      `${px}px`,
    ),);
  fit();
}
async function boot() {
  const api = platform();
  if (!api) return;
  if (await api.isSupport('onContainerChange')) api.onContainerChange(applyInsets);
  if ((await api.isSupport('getContainerState')) && api.getContainerState) applyInsets(await api.getContainerState());
}
try {
  absorb(window.localStorage.getItem(keyName));
} catch {
  /* optional */
}
window.addEventListener('resize', fit);
window.addEventListener('keydown', (event) => {
  if (event.key === 'f' && !popup.open) {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(fit);
  }
});
sheets.forEach((sheet, i) => {
  sheet.onload = draw;
  sheet.src = byId(`art${i}`)?.textContent || `./${atlases[i]}.png`;
});
if (platform()) boot().catch(fit);
else byId('bridge').addEventListener('load', () => boot().catch(fit));
fit();
if (!restoreGame()) start(round.code);
Object.assign(window, {
  render_game_to_text: () => JSON.stringify({
      mode: finished() ? 'settled' : 'playing',
      paid: round.paid,
      balance,
      income: round.paid ? income(round) : 0,
      net: round.paid ? net(round) : 0,
      reason: result(round),
      side: round.level.side,
      level: round.level.name,
      total: round.loot.length,
      axes: `${round.level.side}x${round.level.side} row major from top left, -1 dug, 0 pink 1 yellow 2 blue 3 green`,
      board: round.field,
      preview: previewField(patch(round.field, cursor < 0 ? hover : cursor)),
      seed: round.code,
      marked,
      score: round.points,
      turns: round.turns,
      cards: round.cards.map((n) => names[n]),
      remixes: round.remixes,
      progress: round.loot.map((r) => [names[r.id], exposed(r, round.field), r.tiles.length]),
      cursor,
      target: rival(),
      collection: book.size,
      dialog: popup.open ? panel.innerText : null,
    }),
  advanceTime: draw,
});
export {};
