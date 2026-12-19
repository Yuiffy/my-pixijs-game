import {
  createGame,
  getCluster,
  strike,
  shuffleRemaining,
  hasLegalMove,
  hasStrandedTreasure,
  getGrade,
} from '../../src/components/brickExcavation/engine';

type Container = { safeArea: Record<string, number> };
type SDK = {
  isSupport(key: string): Promise<boolean>;
  onContainerChange(cb: (state: Container) => void): void;
  getContainerState(): Promise<Container>;
  getCloudStorage(keys: string[]): Promise<Record<string, string>>;
  setCloudStorage(items: Record<string, string>): Promise<void>;
  submitScore(req: { board: number; score: number }): Promise<unknown>;
  getRankList(req: {
    board: number;
    period: string;
    limit: number;
  }): Promise<{ rank: number; nickname: string; score: number }[]>;
  share(req: { path: string }): Promise<void>;
  getQrCode(req: { path: string }): Promise<{ url: string }>;
  sharePicture(req: { base64Data: string }): Promise<void>;
};
const host = window as Window & { toy?: SDK };
const el = (id: string) => document.getElementById(id)!;
const btn = (id: string) => el(id) as HTMLButtonElement;
const canvas = document.querySelector('canvas')!;
const ctx = canvas.getContext('2d')!;
const dialog = document.querySelector('dialog')!;
const box = document.querySelector('article')!;
const today = () => Number(new Date(Date.now() + 28800000).toISOString().slice(0, 10).replace(/-/g, ''));
const params = new URLSearchParams(window.location.search);
const invited = Number(params.get('map'));
const target = Number(params.get('beat'));
const valid = Number.isInteger(invited) && invited > 0 && invited <= 99999999;
let game = createGame(valid ? invited : today());
let historyStack: (typeof game)[] = [];
const cast = createGame(1).treasures;
const lines: Record<string, string> = {
  sui: '小猫帽露出来了，还说没在看？',
  shiori: '栞栞我！这回真栞到了。',
  nagisa: '米米到账，这波不亏。',
  yua: '悠亚和小熊，买一送一。',
  biscuit_sui: '抓到一块正在看直播的饼干。',
};
const pics: Record<string, HTMLImageElement> = {};
const key = 'dig_fan_v1';
const unlocked = new Set<string>();
let best = 0;
let syncing = false;
let sound: AudioContext | undefined;
let loud = false;
let selected = -1;
let marked: number[] = [];
let submitted = false;
let pending = false;
const cache = new Map<string, Awaited<ReturnType<SDK['getRankList']>>>();
const msg = (s: string) => {
  el('tip').textContent = s;
};
const on = (id: string, fn: () => void) => {
  el(id).onclick = fn;
};
const found = () => game.treasures.filter((t) => t.found);
const score = () => game.score + (game.status === 'won' ? game.movesLeft * 20 : 0);
const goal = () => (valid && game.seed === invited && Number.isInteger(target) && target > 0 && target <= 1720 ? target : 0);
const label = () => (game.seed === today()
    ? `每日同盘 · ${String(game.seed).slice(4, 6)}.${String(game.seed).slice(-2)}`
    : `自由局 #${game.seed}`);
const path = () => `index.html?map=${game.seed}&beat=${score()}`;
const record = () => {
  el('record').textContent = `最高 ${best} 分`;
};
function merge(raw?: string) {
  if (!raw) return;
  const data = JSON.parse(raw);
  if (Number.isInteger(data.best) && data.best <= 1720) best = Math.max(best, data.best);
  for (const t of cast) if (data.ids?.includes(t.id)) unlocked.add(t.id);
  record();
}
function save() {
  const data = JSON.stringify({ best, ids: Array.from(unlocked) });
  try {
    localStorage.setItem(key, data);
  } catch {
    /* private window */
  }
  return data;
}
function resize() {
  const available =
    window.innerHeight -
    parseFloat(getComputedStyle(document.body).paddingTop) -
    parseFloat(getComputedStyle(document.body).paddingBottom);
  document.body.classList.toggle('short', available < 720);
  document.body.classList.toggle('compact', available < 555);
}
function inset({ safeArea }: Container) {
  for (const side of ['top', 'bottom', 'left', 'right']) {
    document.documentElement.style.setProperty(`--${side[0]}`, `${safeArea[side] || 0}px`);
  }
  resize();
}
async function connect() {
  const sdk = host.toy;
  if (!sdk) return;
  if (await sdk.isSupport('onContainerChange').catch(() => false)) sdk.onContainerChange(inset);
  else if (await sdk.isSupport('getContainerState').catch(() => false)) await sdk.getContainerState().then(inset).catch(resize);
}
async function syncOnce() {
  const sdk = host.toy;
  if (!sdk || syncing) return;
  syncing = true;
  btn('sync').disabled = true;
  let status = '已合并本机与云端收藏、最高分';
  try {
    if (!(await sdk.isSupport('getCloudStorage')) || !(await sdk.isSupport('setCloudStorage'))) throw new Error();
    merge((await sdk.getCloudStorage([key]))[key]);
    await sdk.setCloudStorage({ [key]: save() });
  } catch {
    status = '未完成同步，请登录后稍后再试';
  } finally {
    syncing = false;
    if (dialog.open && el('sync')) {
      album();
      feedback(status);
    }
  }
}
function chime(n: number) {
  if (!loud || !window.AudioContext) return;
  sound ??= new AudioContext();
  const audio = sound;
  for (let i = 0; i < n; i++) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + i * 0.07;
    osc.frequency.value = [523, 659, 784, 1047][i];
    gain.gain.setValueAtTime(0.06, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + 0.17);
  }
}
const colors = [
  ['#ff7597', '#b93665', '#d64671', '♥'],
  ['#ffdb5b', '#cd7b2e', '#d48a20', '★'],
  ['#64edce', '#138782', '#19a69c', '◆'],
  ['#aca2ff', '#6354bb', '#7867db', '✿'],
];
function rect(x: number, y: number, w: number, h: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
function paint() {
  ctx.fillStyle = '#483960';
  ctx.fillRect(0, 0, 1000, 1000);
  ctx.textAlign = 'center';
  for (let i = 0; i < 100; i++) {
    const x = (i % 10) * 100;
    const y = Math.floor(i / 10) * 100;
    rect(x + 3, y + 3, 94, 94, 17, '#665579');
    rect(x + 44, y + 44, 12, 12, 6, '#8b769d');
  }
  for (const t of game.treasures) {
    if (!t.revealed) continue;
    const x = t.x * 100;
    const y = t.y * 100;
    const w = t.width * 100;
    const h = t.height * 100;
    rect(x + 4, y + 4, w - 8, h - 8, 30, t.found ? '#ffe88b' : '#fff3d9');
    const img = pics[t.id];
    if (img?.naturalWidth) ctx.drawImage(img, x, y, w, h);
  }
  game.board.forEach((c, i) => {
    const x = (i % 10) * 100;
    const y = Math.floor(i / 10) * 100;
    if (c !== null) {
      const [face, edge, ink, icon] = colors[c];
      rect(x + 3, y + 3, 94, 94, 20, edge);
      rect(x + 3, y + 2, 94, 83, 20, face);
      rect(x + 15, y + 9, 30, 7, 4, '#ffffff88');
      ctx.font = 'bold 60px Arial';
      ctx.fillStyle = ink;
      ctx.fillText(icon, x + 50, y + 66);
      if (game.treasures.some((t) => t.revealed && t.indices.includes(i))) {
        rect(x + 72, y + 6, 19, 19, 10, '#40234d');
        rect(x + 76, y + 10, 11, 11, 6, '#fff5b6');
      }
    }
    if (marked.includes(i) || i === selected) {
      ctx.strokeStyle = i === selected ? '#211127' : 'white';
      ctx.lineWidth = 9;
      ctx.strokeRect(x + 8, y + 8, 84, 84);
    }
  });
}
function render() {
  marked = [];
  el('moves').textContent = String(game.movesLeft);
  el('found').textContent = `${found().length} / ${game.treasures.length}`;
  el('score').textContent = String(score());
  el('day').textContent = label();
  el('squad').innerHTML = game.treasures
    .map(
      (t) => `<button class="${t.found ? 'lit' : ''}"><img alt="" src="${pics[t.id].src}">${t.name}<progress value="${t.revealed}" max="${t.total}"></progress></button>`,
    )
    .join('');
  el('squad')
    .querySelectorAll('button')
    .forEach((button, i) => {
      button.onclick = () => {
        const t = game.treasures[i];
        marked = t.revealed ? t.indices.filter((j) => game.board[j] !== null) : [];
        msg(
          t.found
            ? lines[t.id]
            : t.revealed
              ? `${t.name}还差 ${marked.length} 块，白框就是线索`
              : `${t.name}还在潜水，先敲一片大的！`,
        );
        paint();
      };
    });
  btn('undo').disabled = !historyStack.length || game.status === 'won';
  btn('shuffle').disabled = !game.shufflesLeft || game.status !== 'playing';
  btn('shuffle').textContent = `换色 ×${game.shufflesLeft}`;
  btn('hint').textContent = game.status === 'playing' ? '提示' : '战报';
  if (!hasLegalMove(game.board, 10) && game.status === 'playing') msg('没有连砖啦，点「换色」救场！');
  record();
  paint();
}
function begin(seed: number) {
  dialog.close();
  el('burst')?.remove();
  game = createGame(seed);
  historyStack = [];
  submitted = false;
  selected = -1;
  msg(goal() ? `好友挑战 ${goal()} 分！点相邻同色砖开挖` : '点相邻同色砖挖人，连消 6 块不扣锤！');
  render();
}
function play(index: number) {
  if (game.status !== 'playing') return;
  const next = index < 0 ? shuffleRemaining(game) : strike(game, index);
  if (next === game) {
    msg('一块也太孤单了！试试两块以上的同色砖');
    return;
  }
  historyStack.push(game);
  game = next;
  const m = game.lastMove;
  el('burst')?.remove();
  if (m) {
    const pop = document.createElement('div');
    pop.id = 'burst';
    pop.textContent = `+${m.scoreGained}`;
    pop.style.left = `${Math.min(90, Math.max(10, (index % 10) * 10 + 5))}%`;
    pop.style.top = `${Math.floor(index / 10) * 10 + 5}%`;
    el('stage').append(pop);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      m.cleared.forEach((cell, i) => {
        const bit = document.createElement('i');
        bit.className = 'chip';
        [bit.style.background] = colors[historyStack[historyStack.length - 1].board[cell]!];
        bit.style.left = `${(cell % 10) * 10 + 4}%`;
        bit.style.top = `${Math.floor(cell / 10) * 10 + 4}%`;
        el('stage').append(bit);
        bit.animate(
          [
            { transform: 'scale(2)' },
            { transform: `translate(${((i % 5) - 2) * 10}px,-28px) rotate(120deg)` },
            { transform: `translate(${((i % 5) - 2) * 18}px,18px) rotate(300deg)`, opacity: 0 },
          ],
          350 + (i % 4) * 45,
        ).onfinish = () => bit.remove();
      });
    }
    msg(
      lines[m.foundIds[0]] ||
        (m.refunded
          ? `一锤 ${m.cleared.length} 块！这波白嫖，锤子返还`
          : m.hitTargets
            ? '露头了！追着带小圆点的砖挖'
            : '周围的砖变色了，连起来再敲！'),
    );
    chime(m.foundIds.length ? 4 : m.refunded ? 3 : 1);
    for (const t of found()) unlocked.add(t.id);
    if (m.foundIds.length) save();
  } else msg('换台成功！砖换了颜色，人还在原地');
  render();
  if (game.status !== 'playing') {
    best = Math.max(best, score());
    record();
    save();
    msg(game.status === 'won' ? '全员到齐！点战报晒出你的战绩' : '还能撤回上一锤，救救你的推！');
    report();
  }
}
function show(html: string) {
  box.innerHTML = `${html}<output></output>`;
  if (!dialog.open) dialog.showModal();
  box.parentElement!.scrollTop = 0;
}
function feedback(s: string) {
  box.querySelector('output')!.textContent = s;
}
function title() {
  if (game.status === 'won') return getGrade(game) === 'S' ? '全自动推土机' : '我全都推';
  return ['只看不挖型路人', '单推的含金量', '双开直播间', '三厨狂喜', '就差一个！'][found().length];
}
function reason() {
  if (game.status === 'won') return `全员出土！余锤奖励 +${game.movesLeft * 20}`;
  if (!game.movesLeft) return '锤子用完了，连消 6 块可以省锤';
  return hasStrandedTreasure(game) ? '目标砖落单了，撤回试试另一片' : '没有相邻同色砖了';
}
function poster() {
  const sheet = document.createElement('canvas');
  sheet.width = 900;
  sheet.height = 610;
  const g = sheet.getContext('2d')!;
  g.fillStyle = '#392852';
  g.fillRect(0, 0, 900, 610);
  g.fillStyle = '#ffdb60';
  for (let i = 0; i < 15; i++) {
    g.beginPath();
    g.arc(30 + i * 60, 22, 6, 0, 2 * Math.PI);
    g.fill();
  }
  g.textAlign = 'center';
  g.font = 'bold 34px Microsoft YaHei, sans-serif';
  g.fillText(`挖到你的推！  /  ${label()}`, 450, 85);
  g.font = '1000 78px Microsoft YaHei, sans-serif';
  g.fillStyle = '#fff3dc';
  g.fillText(title(), 450, 190);
  const total = game.treasures.length;
  game.treasures.forEach((t, i) => {
    const x = 450 + (i - total / 2) * 166;
    g.fillStyle = t.found ? '#ffefd9' : '#574378';
    g.beginPath();
    g.arc(x + 83, 300, 78, 0, Math.PI * 2);
    g.fill();
    g.font = 'bold 32px Microsoft YaHei, sans-serif';
    g.fillStyle = t.found ? '#fff' : '#b59ace';
    if (t.found && pics[t.id].naturalWidth) g.drawImage(pics[t.id], x + 4, 220, 158, 158);
    else g.fillText('？', x + 83, 310);
    g.fillText(t.name, x + 83, 421);
  });
  g.fillStyle = '#ff86a5';
  g.font = '1000 68px Microsoft YaHei, sans-serif';
  g.fillText(`${score()} 分  ·  ${found().length}/${total} 到齐`, 450, 515);
  g.fillStyle = '#fff3dc';
  g.font = 'bold 32px Microsoft YaHei, sans-serif';
  g.fillText(
    `一锤最多 ${Math.max(...historyStack.concat(game).map((s) => s.lastMove?.cleared.length || 0))} 块   /   同一盘，换你来！`,
    450,
    578,
  );
  try {
    return sheet.toDataURL();
  } catch {
    return '';
  }
}
async function share(image?: string) {
  const sdk = host.toy;
  try {
    if (image) {
      if (sdk && (await sdk.isSupport('sharePicture'))) await sdk.sharePicture({ base64Data: image });
      else {
        const a = document.createElement('a');
        a.download = '挖到你的推.png';
        a.href = image;
        a.click();
        feedback('若未下载，可长按或右键保存战报');
      }
    } else if (sdk && (await sdk.isSupport('share'))) await sdk.share({ path: path() });
    else {
      if (window.location.protocol === 'file:') {
        feedback('本地试玩版没有公开链接，可保存战报图');
        return;
      }
      const link =
        sdk && (await sdk.isSupport('getQrCode'))
          ? (await sdk.getQrCode({ path: path() })).url
          : new URL(path(), window.location.href);
      const text = `《挖到你的推！》我是「${title()}」，${score()} 分！同盘来战 ${link}`;
      try {
        await navigator.clipboard.writeText(text);
        feedback('挑战链接已复制');
      } catch {
        feedback(text);
      }
    }
  } catch {
    feedback('未完成分享，可截图保存');
  }
}
async function upload() {
  if (pending || submitted || game.seed !== today()) {
    feedback('请重新挑战今日关卡');
    return;
  }
  const sdk = host.toy;
  const current = game;
  pending = true;
  btn('submit').disabled = true;
  try {
    if (!sdk || !(await sdk.isSupport('submitScore'))) throw new Error();
    if (game !== current || current.seed !== today()) return;
    await sdk.submitScore({ board: 1, score: score() });
    cache.clear();
    if (current === game) {
      submitted = true;
      if (el('submit')) btn('submit').textContent = '已提交';
      feedback('已提交，榜单保留最高分');
    }
  } catch {
    if (current === game) {
      feedback('未上榜，请登录后稍后重试');
      if (el('submit')) btn('submit').disabled = false;
    }
  } finally {
    pending = false;
  }
}
function report() {
  const pic = poster();
  const daily = game.seed === today();
  const card = pic ? `<img alt="应援战报" src="${pic}">` : `<h2>${title()}</h2><b>${score()} 分</b><p>${found().map(t => t.name).join(' · ')}</p>`;
  show(`${card}<p>${reason()}${goal() ? ` · ${score() > goal() ? '赢过好友啦' : score() === goal() ? '打成平手' : `还差 ${goal() - score()} 分`}` : ''}</p>
    <div class="row"><button id="share" class="hot">邀战同一盘</button><button id="png">晒战报图</button></div>
    ${daily ? '<p>自愿上榜，提交后榜单公开昵称和分数。</p>' : ''}
    <div class="row">${daily ? `<button id="submit" ${submitted ? 'disabled' : ''}>${submitted ? '已提交' : '提交上榜'}</button>` : ''}
    <button id="retry">再来一盘</button><button id="revive">${game.status === 'lost' ? '撤回救场' : '看榜单'}</button></div>`);
  on('retry', () => begin(game.seed));
  on('revive', () => {
    if (game.status === 'lost') undo();
    else ranks('day');
  });
  on('share', () => share());
  on('png', () => (pic ? share(pic) : feedback('此浏览器不允许导出战报，可截图保存')));
  if (daily) on('submit', upload);
}
async function ranks(period: string) {
  show(`<h2>应援榜</h2><div class="row"><button id="daily">今日</button><button id="all">总榜</button></div>
    <p>每日局结算后可上榜 · 同分先到先赢</p><div id="list">加载中…</div>`);
  el(period === 'day' ? 'daily' : 'all').classList.add('hot');
  on('daily', () => ranks('day'));
  on('all', () => ranks('all'));
  const list = el('list');
  try {
    const sdk = host.toy;
    const id = period + today();
    if (!cache.has(id)) {
      if (!sdk || !(await sdk.isSupport('getRankList'))) throw new Error();
      cache.set(id, await sdk.getRankList({ board: 1, period, limit: 20 }));
    }
    const rows = cache.get(id)!;
    list.textContent = rows.length ? '' : '虚位以待，来抢沙发！';
    for (const row of rows) {
      const line = document.createElement('div');
      line.className = 'entry';
      line.textContent = `#${row.rank}  ${row.nickname}`;
      const value = document.createElement('span');
      value.textContent = String(row.score);
      line.append(value);
      list.append(line);
    }
  } catch {
    list.textContent = `暂时连不上榜单 · 个人最高 ${best} 分`;
  }
}
function undo() {
  const prev = historyStack.pop();
  if (!prev) return;
  dialog.close();
  submitted = false;
  game = prev;
  el('burst')?.remove();
  msg('刚才那段剪掉，重新来！');
  render();
}
function hint() {
  if (game.status !== 'playing') {
    report();
    return;
  }
  let largest: number[] = [];
  game.board.forEach((c, i) => {
    const group = getCluster(game.board, i, 10);
    if (group.length > Math.max(largest.length, 1) && strike(game, i).status !== 'lost') largest = group;
  });
  marked = largest;
  msg(
    marked.length
      ? '敲白框这片！相邻同色一起消'
      : game.shufflesLeft
        ? '试试换色，给你的推一条生路'
        : '这盘卡住啦，试试撤回',
  );
  paint();
}
canvas.onclick = (e) => {
  const r = canvas.getBoundingClientRect();
  selected = -1;
  play(
    Math.floor(((e.clientY - r.top) * 10) / r.height) * 10 +
      Math.floor(((e.clientX - r.left) * 10) / r.width),
  );
};
canvas.onkeydown = (e) => {
  const delta = new Map([
    ['ArrowLeft', -1],
    ['ArrowRight', 1],
    ['ArrowUp', -10],
    ['ArrowDown', 10],
  ]);
  if (delta.has(e.key)) {
    e.preventDefault();
    selected = Math.min(99, Math.max(0, selected + delta.get(e.key)!));
    paint();
  } else if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    play(Math.max(selected, 0));
  }
};
on('help', () => show(`<h2>谁藏在砖底下？</h2><p>上下左右连着的同色砖，点一下全消。每块 5 分，一次消 6 块以上不扣锤。周围的砖会变色！</p>
<p>挖到一角后，追着圆点敲。点头像可看剩余位置。把人完整挖出就能加分、收进收藏册。</p>
<p>小心别把目标砖留成孤岛！失手能撤回，卡住可换色两次。全员出土后每剩一锤加 20 分。</p>
<p>每天北京时间零点换盘。自由局不上榜。</p><small>维阿发掘局 · 粉丝同人作品</small>`),);
function album() {
  show(`<h2>我的推 · ${unlocked.size}/5</h2>${cast.map((t) => `<div class="entry"><img src="${pics[t.id].src}" alt=""><div>${t.name} · +${t.points}<small>${unlocked.has(t.id) ? lines[t.id] : '完整挖出后解锁'}</small></div></div>`).join('')}<p>本机收藏 · ${unlocked.size === 5 ? '隐藏称号「端水大师」' : '集齐五位解锁隐藏称号'}</p>
  ${host.toy ? '<small>默认只存本机。同步会读取并合并当前账号的云端收藏与最高分，再写回云端，供跨设备使用。</small><button id="sync">同意并同步一次</button>' : ''}`);
  if (el('sync')) {
    btn('sync').disabled = syncing;
    on('sync', syncOnce);
  }
}
on('album', album);
on('menu', () => {
  show(
    '<h2>换一盘？</h2><p>当前进度会重置，收藏保留。</p><div class="row"><button id="now" class="hot">每日挑战</button><button id="free">随机自由局</button></div>',
  );
  on('now', () => begin(today()));
  on('free', () => begin(1 + Math.floor(Math.random() * 999999)));
});
on('audio', () => {
  loud = !loud;
  chime(2);
  btn('audio').textContent = loud ? '音效 ON' : '音效 OFF';
});
on('close', () => dialog.close());
on('shuffle', () => play(-1));
on('undo', undo);
on('hint', hint);
on('ranks', () => ranks('day'));
for (const t of cast) {
  const img = new Image();
  pics[t.id] = img;
  img.onload = paint;
  img.src = document.getElementById(`asset-${t.id}`)?.textContent || `./${t.id}-excavation.png`;
}
try {
  merge(localStorage.getItem(key) || '');
} catch {
  /* storage unavailable */
}
if (host.toy) connect().catch(() => {});
else el('sdk').addEventListener('load', () => connect().catch(() => {}));
window.addEventListener('resize', resize);
window.addEventListener('keydown', (e) => {
  if (e.key === 'f' && !dialog.open) {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }
});
Object.assign(window, {
  render_game_to_text: () => JSON.stringify({
      mode: game.status,
      seed: game.seed,
      score: score(),
      moves: game.movesLeft,
      turns: game.turns,
      board: game.board,
      axes: '10x10 row-major from upper left, x right y down',
      marked,
      selected,
      shuffles: game.shufflesLeft,
      found: found().map((t) => t.name),
      album: unlocked.size,
      goal: goal(),
      modal: dialog.open ? box.innerText : null,
    }),
  advanceTime: paint,
});
resize();
begin(game.seed);
