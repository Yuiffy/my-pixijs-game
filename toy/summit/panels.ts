import { baseZ, places, stopTitles, fires, paths, sites, hearths } from './atlas';
import qrcode from 'qrcode-generator';
import { byId, esc, icon, put } from './icons';
import { Profile, qualityNames } from './profile';
import { Session, priorRoom } from './session';
import { shelterNames, keepsakes, region, distance } from './island';
import {
  feathers,
  inktips,
  featherNames,
  inkNames,
  walkerHat,
  emotes,
  calls,
  palette,
  names,
  outfits,
  prices,
  fmtTime,
  has,
  count,
  capacity,
} from './walk';
import { bookmarks, type Bookmark } from './fieldnotes';
import { wild, hereBit, doneCount, campReady, namesOfSites, clues, jobIcons, isSolved } from './routebook';
import { camps as campsites, sectionNames, stopNames, landscapeNames, kinds } from './range';
import { walkedDay } from './wildplay';
import { distribute } from './crew';
import { itemNames, namesOfSnacks, marker, labelOf } from './things';

const action = (cmd: string, name: string, symbol = '', style = '') => `<button type="button" data-do="${cmd}" class="${style}">${symbol ? icon(symbol) : ''}${name}</button>`;
const go = (cmd: string, name: string, symbol = '', style = '') => action(cmd, name, symbol, `button ${style}`);
const divider = '<div class="divider"></div>';
const heading = (name: string, symbol = '') => `<h3>${symbol ? icon(symbol) : ''}${name}</h3>`;
const face = (i: number, hat: number, wing: number, down: number) => `<i class="smallface${hat === walkerHat ? '' : ' suiFace'}" style="--tone:${palette[i]};--body:${feathers[down]};--tip:${inktips[wing]}"><b></b></i>`;
const toggler = (cmd: string, name: string, on: boolean, label = '开启', off = '关闭') => `<div class="row"><span>${name}</span>${action(cmd, on ? label : off, on ? 'check' : '', `plain${on ? ' chosen' : ''}`)}</div>`;
const chip = (cmd: string, tag: string, on: boolean) => action(cmd, tag, '', on ? 'chosen' : '');
const buttons = (...args: string[]) => `<div class="buttons">${args.join('')}</div>`;
export const inviteFromAddress = () => {
  const v = new URLSearchParams(window.location.search).get('room') || '';
  return !SUMMIT_BOX && SUMMIT_ONLINE && /^\d{6}$/.test(v) ? v : '';
};
function swatches(selected: number, list = palette, labels = names, command = 'swatch') {
  return list
    .map(
      (color, i) => `<button aria-label="${labels[i]}色" title="${labels[i]}" aria-pressed="${i === selected}" data-do="${command}.${i}" class="swatch ${i === selected ? 'chosen' : ''}" style="--tone:${color}">${icon('check')}</button>`,
    )
    .join('');
}
export function showIdentity(p: Profile) {
  const tag = byId('identity');
  put(tag, `${face(p.color, p.hat, p.wing, p.down)}<span>${esc(p.name)}</span><em>造型</em>${icon('edit')}`);
  tag.title = `${p.name} · 更换造型`;
  const tray = byId('paintTray');
  const bird = p.hat !== walkerHat;
  const options = [
    { part: bird ? '围巾' : '身体', active: p.color, list: palette, labels: names, cmd: 'swatch' },
    { part: '翼尖', active: p.wing, list: inktips, labels: inkNames, cmd: 'wing' },
    { part: '浅羽', active: p.down, list: feathers, labels: featherNames, cmd: 'down' },
  ].slice(0, bird ? 3 : 1);
  const selected = bird ? Number(tray.dataset.part || 0) : 0;
  const { active, list, labels, cmd } = options[selected];
  tray.dataset.part = String(selected);
  put(
    byId('parts'),
    options
      .map(
        (o, i) => `<button data-do="part.${i}" aria-label="${o.part} · ${o.labels[o.active]}" aria-pressed="${i === selected}" style="--tone:${o.list[o.active]}"><i></i>${o.part}</button>`,
      )
      .join(''),
  );
  put(byId('paint'), swatches(active, list, labels, cmd));
}
export function showTitle(p: Profile) {
  const slot = SUMMIT_ONLINE ? priorRoom() : undefined;
  const invite = inviteFromAddress();
  const el = byId('doors');
  el.className = SUMMIT_ONLINE ? (invite ? 'invited' : '') : 'alone';
  const resume = bookmarks().some((v) => !v.remote || SUMMIT_ONLINE)
    ? action('saves', '继续旅程', 'clock', 'minor')
    : '';
  let main = '';
  if (!SUMMIT_ONLINE) {
    const note = SUMMIT_BOX ? '<span class="hint">当前为单人预览 · 联机权限审核中</span>' : '';
    const other = SUMMIT_BOX ? action('book', '我的手记', 'note', 'minor') : action('how', '和朋友玩', 'team', 'minor');
    main = `${go('solo', '出发散步', 'walk', 'yellow')}<div class="sidePaths">${resume}${other}</div>${note}`;
  } else if (invite) {
    main = go('invite', `加入 ${invite}`, 'join', 'yellow') + action('other', '换个房间', 'swap', 'minor');
  } else {
    main = `${go('host', '联机建队', 'team', 'yellow') + go('join', '输入房号', 'join')}<div class="sidePaths">${action(
      'solo',
      '独自散步',
      'walk',
      'minor',
    )}${resume}</div>`;
  }
  if (slot) {
    main = go('resume', `回到 ${slot.code}`, 'flag', 'yellow') + action('forget', '换个队伍', 'swap', 'minor');
    el.className = 'invited';
  }
  put(el, main);
  showIdentity(p);
}
function drape(p: Profile) {
  const bird = p.hat !== walkerHat;
  const options = (title: string, selected: number, colors: string[], labels: string[], cmd: string, id: string) => `<div class="dye"><h3>${title}<small>${labels[selected]}</small></h3><div class="colors" id="${id}">${swatches(selected, colors, labels, cmd)}</div></div>`;
  const headgear = outfits
    .map((s, i) => chip(`hat.${i}`, s + (p.open(i) ? '' : ` ${icon('lock')}${prices[i]}`), p.hat === i))
    .join('');
  const name = SUMMIT_BOX
    ? `<div class="inputrow">${face(p.color, p.hat, p.wing, p.down)}<strong id="birdTag">${esc(p.name)}</strong>${action('alias', '换个名字', 'swap', 'plain')}</div>`
    : `<form id="saveName" autocomplete="off"><div class="inputrow">${face(p.color, p.hat, p.wing, p.down)}
    <input id="nick" data-field="name" type="text" value="${esc(p.name)}" aria-label="旅人名字" maxlength="10" enterkeyhint="done" required></div></form>`;
  return `${name}
    ${options(bird ? '围巾' : '身体', p.color, palette, names, 'swatch', 'morePaint')}
    ${bird ? options('翼尖 · 尾尖', p.wing, inktips, inkNames, 'wing', 'wingPaint') + options('浅色羽毛', p.down, feathers, featherNames, 'down', 'downPaint') : ''}
    <div class="headgear"><h3>造型<small>已盖 ${count(p.stamps)} 枚纪念戳</small></h3>
    <div class="radio">${headgear}</div></div>
    <div class="tailor">${action('defaultDye', '原色', '', 'plain')}${action('shuffle', '随机配色', '', 'plain')}${go('save', '准备好了', 'check', 'yellow')}</div>`;
}
const keyboardHelp = (free: boolean) => [
  ['走路 / 跑步', 'WASD 或方向键', 'Shift'],
  ['转动视角 / 拉近', free ? '移动鼠标' : '按住鼠标拖动', '滚轮'],
  ...(free ? [['临时使用光标', '按住 Alt']] : []),
  ['跳跃 / 滑翔', '空格', '按住空格'],
  ['拾起 / 用手里的东西', 'E', 'R'],
  ['放下 / 蓄力抛出', 'Q', '长按 Q'],
  ['递给面前的队友', 'X'],
  ['挥手 / 指路 / 更多动作', 'Z', 'C', 'B'],
  [SUMMIT_BOX ? '短句 / 跟着领队' : '打字 / 跟着领队', 'Enter', 'G'],
  ['换视角 / 拍照 / 全屏', 'V', 'P', 'F'],
  ['队伍 / 手记 / 菜单', 'Tab', 'J', 'Esc 或 M'],
];
function help(mobile: boolean, free: boolean) {
  const controls = mobile
    ? '<ul><li>左手拖动摇杆移动，推得越远跑得越快。右手拖动画面转动视角，双指可以拉近。</li><li>点右侧上箭头起跳，按住会在下落时滑翔。搭乘途中再跳一下可以离开。</li><li>靠近物品后点黄色按钮。点手里那件东西就能使用。轻点放下，长按瞄准，松开抛出。</li><li>点手指朝你正在看的方向指路。左上角可以跟队，自己走两步就会停止跟随。</li></ul>'
    : `<div class="keylist">${keyboardHelp(free)
        .map(
          ([label, ...values]) => `<div class="row">${label}<span>${values.map((v) => `<kbd>${v}</kbd>`).join('')}</span></div>`,
        )
        .join('')}</div>`;
  return (
    `<p class="text">大家约好在山顶野餐。抬头看看山脊，或问问身边的人。</p>${
      divider
    }${controls}${divider}<p>一个人只能拿一件东西。遇到有趣的东西，可以递给空手的朋友，或先放在地上。猪鼻哨也占这只手。捏一捏，附近的人会听见两声哼哼。</p>` +
    `<p>长途每段有三朵大花，唤醒任意两朵，带一只猪鼻哨到火塘。放下哨子后再看看火塘，领队就能带大家继续。点左上角或打开手记可以查看线索。</p><p>路上会自动存档，空手能赶回走过的地方。联机由领队续开新房。要接着走，请使用上次的设备和浏览器。</p>${
      SUMMIT_ONLINE
        ? '<p>没有麦克风。附近 29 米能看到文字，远处要双方都拿对讲机。领队拿着扩音器可以向全队喊话，信号枪可以召集队员。</p>'
        : ''
    }${buttons(action('gear', '操作设置', 'gear', 'plain'), action('info', '关于这座岛', 'hill', 'plain'))}`
  );
}
function settings(p: Profile) {
  const range = (field: string, name: string, min: number, max: number, value: number) => `<label class="row"><span>${name}<small id="${field}-value">${Math.round(value * 100)}%</small></span><input aria-label="${name}" type="range" id="${field}" min="${min}" max="${max}" value="${Math.round(value * 100)}"></label>`;
  return `${heading('画质')}<div class="radio">${qualityNames.map((s, i) => chip(`quality.${i}`, s, p.quality === i)).join('')}</div><span id="rate" class="sub"></span>${range(
    'volume',
    '音量',
    0,
    100,
    p.volume,
  )}${toggler('music', '灯塔音乐', p.songs)}${range('sensitivity', '镜头速度', 40, 200, p.sensitivity)}${toggler(
    'invert',
    '反转上下视角',
    p.invert,
  )}${toggler('freeLook', '移动鼠标转动视角', p.freeLook, '开启', '按住拖动')}${toggler('touch', '触屏按钮', p.touch)}${toggler('motion', '减少镜头特效', p.less)}${toggler(
    'tags',
    '旅人名字',
    p.tags,
  )}${SUMMIT_ONLINE ? toggler('chatView', '显示队员文字', p.chat) : ''}${toggler(
    'tips',
    '文字提示与地名',
    p.tips,
  )}${go('close', '完成', 'check', 'yellow block')}`;
}
function about() {
  return (
    `<p class="text">山顶见！</p><p>收拾好行囊，去山顶赴一场野餐。听说每逢灯塔亮起，独角鲸就会从云里探出头来。</p>` +
    `<div class="card">“山上那桌留给我们！”<br>有人订了七百杯奶茶，有人把八个蛋挞藏进了风衣。只剩负责送鸡的那位，一直没来。</div>` +
    `<p>3D 由 Three.js 渲染。环境声、猪鼻哨和灯塔音乐由 Sound 生成。其余提示音在设备上合成。</p>${
      SUMMIT_ONLINE
        ? '<p>房间只在当前服务器内有效。游戏不访问麦克风与摄像头，散场后房号失效，领队可用本机记录续开。存档不包含聊天或玩家名单。</p>'
        : '<p>当前是本地单机版。</p>'
    }`
  );
}
function journal(s: Session, p: Profile) {
  const { t } = s;
  const { me } = s;
  const play = s.playing;
  const stamps = keepsakes.filter((_, i) => has(p.stamps, i));
  const stories = namesOfSnacks.filter((_, i) => has(p.food, i));
  let body = play
    ? `<div class="connection"><strong>${region(me.body.z)}</strong>${icon('boot')}${Math.round(me.body.travel)} m${icon('clock')}${fmtTime(t.lit ? t.finish : t.elapsed)}</div>`
    : '';
  if (play && t.trek) {
    if (wild(t.trek)) body += itinerary(s, true);
    if (t.trek.previous.length) body += `${heading('走过的路', 'boot')}<div class="traveled">${t.trek.previous
        .map((v, j) => `<span>${icon('check')}${sectionNames[j]} · ${doneCount(v)}/3</span>`)
        .join('')}</div>`;
    if (!wild(t.trek) && !t.lit) body += '<p>六段山路都走过了。最后一程，带上猪鼻哨，一起去望鲸灯塔。</p>';
  }
  if (play && t.lit) {
    body +=
      '<div class="card"><strong>灯塔亮了！</strong><p class="sub">经过山巅的独角鲸会绕岛飞一圈。在灯座旁就能搭乘。</p></div>';
  }
  if (play && t.drafted) {
    body +=
      heading(`望鲸灯塔 · ${count(t.sent)} / ${t.need} 只猪鼻哨`, 'snout') +
      marker
        .map((m, i) => {
          if (!has(t.drafted, i)) {
            return '';
          }
          const held = s.players.find((q) => q.hand?.item === 'snout' && q.hand.n === i);
          const dropped = t.drops.find((v) => v.item === 'snout' && v.n === i);
          const label = has(t.sent, i)
            ? '已送达灯塔'
            : held
              ? `在 ${esc(held.name)} 手里`
              : dropped && has(t.shipped, i) && dropped.z > 585 && dropped.z < 597
                ? '在雪线驿站等人来取'
                : dropped
                  ? `留在${region(dropped.z)}`
                  : '在路上';
          return `<div class="row">${m}<span>${label}</span></div>`;
        })
        .join('');
  }
  if (stories.length) {
    body +=
      heading('同桌旧事', 'food') +
      stories.map(([a, b]) => `<div class="card"><strong>${a}</strong><span class="sub">${b}</span></div>`).join('');
  }
  if (stamps.length) {
    body += `${heading('旅途印记', 'note')}<div class="memo">${stamps.map((a) => `<span title="${a.hint}" class="stamp">${a.name}</span>`).join('')}</div>`;
  }
  if (!stamps.length && !stories.length && !wild(s.t.trek)) {
    body +=
      '<div class="card"><strong>一页空着的手记</strong><span class="sub">路边尝过的吃食、偶然盖下的纪念戳，都会留在这里。</span></div>';
  }
  body +=
    `${divider}<p>这一台设备 · 走过 ${Math.round(p.walked)} 米 · 点亮灯塔 ${p.trips} 次</p>` +
    `<p>${p.writable ? '名字、造型和手记保存在这个浏览器。' : '当前浏览器不允许保存手记。'}</p>`;
  return body;
}
function menu(s: Session) {
  const active = s.playing;
  const list = [];
  if (active) {
    if (s.remote) {
      list.push(action('team', '队伍与邀请', 'team'));
    }
    list.push(action('camps', wild(s.t.trek) ? '行程与歇脚处' : '路标', 'flag'), action('photo', '拍张照片', 'camera'));
    if (s.leader) list.push(action('checkpoint', '保存进度', 'clock', 'yes'));
  } else {
    list.push(action('identity', '我的造型', 'smile'));
    if (bookmarks().length) list.push(action('saves', '继续旅程', 'clock'));
  }
  list.push(
    action('book', '旅行手记', 'note'),
    action('help', '怎么玩', 'help'),
    action('gear', '设置', 'gear'),
    action('full', '切换全屏', 'full'),
  );
  if (!active) {
    list.push(action('info', '关于小岛', 'hill'));
  } else {
    list.push(action('eye', '切换视角', 'eye'));
    if (s.leader && s.t.lit) {
      list.push(action('reset', '再走一趟', 'swap', 'yes'));
    }
    list.push(action('leave', s.remote ? '离开队伍' : '回到标题', 'exit', 'danger'));
  }
  return `${
    active
      ? `<div class="connection"><strong>${region(s.me.body.z)}</strong>${s.remote ? '联机中，时间继续流动' : '已暂停'}</div>`
      : ''
  }<div class="menuItems"> ${list.join('')}</div>${active ? saveLine(s) : ''}${go('close', active ? '继续散步' : '返回', 'arrow', 'yellow block')}`;
}
function camps(s: Session) {
  const w = s.t.trek;
  const stops = wild(w)
    ? w.day === 7
      ? stopTitles
      : ['出发处', ...landscapeNames[w.day].slice(1, -1), '山腰歇脚处', stopNames[w.day]]
    : shelterNames;
  const nodes = stops.flatMap((name, i) => (has(wild(w) ? w.found : s.t.camps, i) ? [action(`warp.${i}`, name, 'tent')] : []),);
  if (!s.leader && s.remote) {
    nodes.push(action('warp.-1', '赶上领队', 'flag', 'yes'));
  }
  if (s.t.flare && s.t.flare.end > s.t.elapsed) {
    nodes.push(action('warp.-2', '到信号处', 'flare', 'yes'));
  }
  return `${itinerary(
    s,
    true,
  )}<p>${s.me.hand ? `手上还拿着${labelOf(s.me.hand)}，放下它才能赶路。` : '去过的地方都有路标，可以空手赶回去。'}</p>${divider}<div class="menuItems">${nodes.join('')}</div>`;
}
function emote(s: Session) {
  const symbols = ['use', 'tent', 'swap', 'heart', 'point', 'clock', 'check', 'flag'];
  return `<div class="menuItems">${emotes.map((name, i) => action(`mood.${i}`, i === 1 && s.me.mood === 1 ? '起身' : name, symbols[i])).join('')}</div>${
    s.remote
      ? `${go('perch', s.me.body.ride === 4 ? '从小鸟塔下来' : '叠小鸟', 'team', 'yellow block')}<span class="sub">先蹲下来，附近的朋友就能跳到你头上。最多叠八只，走动就能离开。</span>`
      : ''
  }<span class="sub">指路时，手会朝向画面正前方。手里有东西时，可以举起来给大家看。</span>`;
}

function roster(s: Session) {
  const { t } = s;
  const label = heading(`队伍 · ${s.present.length} / ${capacity}`, 'team');
  const people = s.players
    .map((q) => {
      const mine = s.me.id === q.id;
      const lead = q.id === s.host;
      const item = q.hand ? itemNames[q.hand.item] : '空手';
      const title = esc(q.name) + (mine ? '（我）' : '');
      const prefix = lead ? icon('flag') : '';
      const where = q.here
        ? mine
          ? item
          : `${region(q.body.z)} · ${item} · ${Math.round(distance(s.me.body, q.body))} m`
        : '重连中';
      const cmd = s.leader && !mine ? action(`member.${q.id}`, wild(t.trek) ? '分工' : '管理', '', 'plain') : '';
      const job = wild(t.trek) && q.job >= 0 ? ` · ${jobName(t.trek.day, q.job)}` : '';
      return `<div class="row whoRow ${q.here ? '' : 'offline'}">${face(q.color, q.hat, q.wing, q.down)}<div class="playerCard"><span>${prefix}${title}</span><small>${where}${job}</small></div>${cmd}</div>`;
    })
    .join('');
  const lead = s.leader
    ? toggler('lock', '允许新人加入', !t.locked, '开放', '锁定') +
      toggler('quiet', SUMMIT_BOX ? '允许队员发短句' : '允许队员打字', !t.quiet, '允许', '仅领队')
    : buttons(
        action('follow', s.following ? '停止跟队' : '跟着领队', 'flag', 'plain'),
        action('warp.-1', '赶上领队', 'walk', 'plain'),
      );
  return lead + divider + itinerary(s, false) + divideButton(s) + label + people;
}
function online(s: Session, nic: number) {
  if (SUMMIT_BOX) {
    return `<div class="roomTicket"><span>房间号</span><strong class="bigNum">${s.code}</strong></div><p>朋友点「输入房号」，按这六个数字就能进来。</p>${divider}<div id="roster">${roster(s)}</div>`;
  }
  const address = s.lan[nic] || window.location.origin;
  const base = new URL('.', window.location.href).pathname;
  const href = `${address}${base}?room=${s.code}`;
  const local = /^https?:\/\/(localhost|127\.|\[::1\])/.test(address);
  const privateLan = /^https?:\/\/(192\.168\.|10\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(address);
  const qr = qrcode(0, 'M');
  qr.addData(href);
  qr.make();
  const code = local ? '' : `<div class="image">${qr.createSvgTag({ margin: 5, cellSize: 3, scalable: true })}</div>`;
  const guidance = local
    ? '仅本机可用。开启局域网服务才能用手机加入。'
    : privateLan
      ? '同一局域网内用浏览器扫码。'
      : '扫码加入这支队伍。';
  const sel =
    s.lan.length > 1
      ? `<select aria-label="局域网地址" id="ip">${s.lan.map((url, i) => `<option value="${i}" ${i === nic ? 'selected' : ''}>${esc(url)}</option>`).join('')}</select>`
      : '';
  return (
    `<div class="qr">${code}<div><div class="sub">房间号</div><div class="bigNum">${s.code}</div>${buttons(go('copy', '复制邀请', 'link', 'yellow'))}</div></div>${
      sel
    }<p>${guidance} 加入前可以调整名字和颜色。</p>` +
    `<input aria-label="邀请链接" class="copyline" readonly id="inviteLink" value="${esc(href)}">${divider}<div id="roster">${roster(s)}</div>`
  );
}
export class Panels {
  page = '';
  nic = 0;
  history: Bookmark[] = [];
  private previous: string[] = [];
  private s: Session;
  private p: Profile;
  private tag = '';
  enter: () => void;
  constructor(s: Session, p: Profile, enter: () => void) {
    this.s = s;
    this.p = p;
    this.enter = enter;
  }
  close() {
    document.body.classList.remove('fitting');
    this.page = '';
    this.previous = [];
    byId('overlay').hidden = true;
    byId('inside').replaceChildren();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }
  back() {
    const back = this.previous.pop();
    if (back) {
      this.open(back, true);
    } else {
      this.close();
    }
  }
  refreshSave() {
    if (this.page === 'leave' && this.s.saved === 'error') this.open(this.page, true);
    const line = byId('inside')?.querySelector('.saveLine');
    if (line) line.outerHTML = saveLine(this.s);
  }
  refresh() {
    if (this.page === 'campfire' || this.page === 'plan' || this.page === 'camps') this.open(this.page, true);
    if (this.page === 'team' && byId('roster')) {
      put(byId('roster'), roster(this.s));
    }
  }
  open(page: string, redraw = false) {
    const { s, p } = this;
    if (page === 'team' && !s.remote) {
      page = 'camps';
    }
    if (this.page && !redraw && this.page !== page) {
      this.previous.push(this.page);
    }
    this.page = page;
    this.enter();
    const [tab, id] = page.split('.');
    const show = (name: string, body: string, style = '') => {
      const inside = byId('inside');
      const top = redraw && page === this.tag ? inside.scrollTop : 0;
      document.body.classList.toggle('fitting', tab === 'identity');
      byId('overlay').hidden = false;
      byId('heading').textContent = name;
      byId('back').style.visibility = this.previous.length ? 'visible' : 'hidden';
      byId('sheet').className = style;
      inside.innerHTML = body;
      inside.scrollTop = top;
      this.tag = page;
    };
    switch (tab) {
      case 'routes':
        show(id === 'host' ? '联机建队' : '独自散步', choose(id === 'host'));
        break;
      case 'saves':
        this.history = bookmarks().filter((v) => SUMMIT_ONLINE || !v.remote);
        show('继续旅程', savedRoutes(this.history));
        break;
      case 'campfire':
        show('围着火塘歇一会儿', campfire(s));
        break;
      case 'plan':
        show('队伍分工', itinerary(s, true) + divideButton(s) + assign(s, s.me.id));
        break;
      case 'menu':
        show('山顶见！', menu(s));
        break;
      case 'gear':
        show('设置', settings(p));
        break;
      case 'identity':
        show('我的造型', drape(p), 'dressing');
        break;
      case 'info':
        show('关于小岛', about());
        break;
      case 'help':
        show('散步指南', help(p.touch, p.freeLook), 'wide');
        break;
      case 'how':
        if (!SUMMIT_BOX) {
          show(
            '和朋友玩',
            `<p class="text">这个文件可以独自散步。</p><div class="card">联机包里的「启动联机.cmd」会打开一个营地。在同一网络下，手机和电脑用浏览器访问窗口中的地址。</div><p>队长创建队伍，再把房号或邀请链接告诉朋友。异地游玩需要把联机包放在大家能访问的服务器上。</p>${go('close', '知道了', 'check', 'yellow block')}`,
          );
        }
        break;
      case 'book':
        show('旅行手记', journal(s, p), 'wide');
        break;
      case 'emote':
        show('打个招呼', emote(s));
        break;
      case 'camps':
        show(s.t.trek?.day === 7 ? '原野地图' : '沿途路标', camps(s));
        break;
      case 'calls':
      case 'shout': {
        const loud = tab === 'shout';
        const scope = loud
          ? '扩音器 · 整支队伍都能看到'
          : s.me.hand?.item === 'radio'
            ? '附近的人和对讲机另一端'
            : s.remote
              ? '附近 29 米可见'
              : '显示在头顶';
        show(
          loud ? '全队喊话' : '常用短句',
          `<p class="sub">${scope}</p><div class="menuItems calls">${calls.map((message, i) => action(`call.${i}`, message)).join('')}</div>`,
        );
        break;
      }
      case 'join':
        if (SUMMIT_BOX) {
          const pad = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => action(`digit.${k}`, String(k))).join('');
          show(
            '加入队伍',
            `<form id="enterCode"><input id="code" type="hidden">
            <div class="roomTicket"><span>房间号</span><strong id="digits" class="bigNum" aria-live="polite">······</strong></div>
            <div class="menuItems pad">${pad}${action('erase', '退格')}${action('digit.0', '0')}<button type="submit" class="yes">加入</button></div></form>`,
          );
          break;
        }
        show(
          '加入队伍',
          `<form id="enterCode" autocomplete="off"><label for="code">输入朋友的六位房间号</label><input id="code" type="tel" inputmode="numeric" enterkeyhint="go" class="code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required><button type="submit" class="button block yellow">${icon('join')}加入队伍</button></form>`,
        );
        byId('code').focus();
        break;
      case 'team':
        show('邀请与队伍', online(s, this.nic));
        break;
      case 'member': {
        const q = s.players.find((v) => v.id === id);
        if (!q) {
          this.back();
          break;
        }
        show(
          q.name,
          `${assign(
            s,
            q.id,
          )}<p>交出领队后，对方会获得一份独立的进度。手里的道具要另外交接。</p>${buttons(action(`lead.${id}`, '交给他领队', 'flag', 'button'), go(`boot.${id}`, '移出队伍', 'exit', 'danger'))}`,
        );
        break;
      }
      case 'leave':
        show(
          s.remote ? '离开队伍？' : '结束散步？',
          `<p>${s.leader && s.saved === 'error' ? '存档未成功，退出可能会丢失这趟旅程。' : s.remote ? (s.leader ? '进度会保存在你的领队档中。还有队员时，由下一位接过领队，拿着的道具会留在他们那边的原地。' : '你手里的东西会留在原地，领队可以继续带队。') : '已在本机存档，回到标题后可以继续。'}</p>${buttons(go('back', '继续玩'), go('quit', '离开', 'exit', 'danger'))}`,
        );
        break;
      case 'reset':
        show(
          '重新出发？',
          `<p>整支队伍回到${s.t.trek ? '追潮岬' : '潮汐营地'}，食物和猪鼻哨也会复原。手记里的回忆会保留。</p>${buttons(go('back', '留下'), go('again', '再走一趟', 'walk', 'yellow'))}`,
        );
        break;
      case 'photo':
        show(
          '旅行明信片',
          `<div id="capture"></div>${buttons(action('againPhoto', '取景', 'camera', 'plain'), action('portrait', '合影', 'smile', 'plain'), SUMMIT_BOX ? go('close', '收起', 'check', 'yellow') : go('download', '保存', 'photo', 'yellow'))}<span class="sub">${SUMMIT_BOX ? '可以用设备截图，留住这段旅程。' : '照片只在你的设备上生成。手机也可以长按图片保存。'}</span>`,
          'album',
        );
        break;
      case 'dial':
        show('正在连接', `<p class="center">正在和营地联络…</p>${go('cancel', '取消', '', 'block')}`);
        break;
      default:
        this.close();
    }
  }
}

function choose(remote: boolean) {
  const cmd = remote ? 'startTeam' : 'startWalk';
  const hasSave = bookmarks().some((b) => b.remote === remote);
  return `<p class="sub">选一条路${remote ? '，再把六位房号发给朋友' : ''}。</p>
    <div class="trailChoices">
      ${action(`${cmd}.2`, `<span>环山原野<small>开放世界 · 六地相通，随处歇脚</small></span>${icon('arrow')}`, 'hill', 'choice chief')}
      ${action(`${cmd}.1`, `<span>穿山长途<small>六段山路 · 每段约 20 分钟</small></span>${icon('arrow')}`, 'hill', 'choice')}
      ${action(`${cmd}.0`, `<span>灯塔短线<small>从潮汐营地出发 · 约 10 分钟</small></span>${icon('arrow')}`, 'flag', 'choice')}
    </div>
    <p>途中自动存档。${remote ? '领队下次续开新房，队友可以换。' : '在这台设备上随时接着走。'}</p>
    ${hasSave ? go('saves', '继续旅程', 'clock', 'block') : ''}`;
}
function savedRoutes(list: Bookmark[]) {
  if (!list.length) return '<p>暂时没有保存在这台设备上的旅程。</p>';
  return `<div class="trailChoices">${list
    .map((v, i) => {
      const title =
        v.day === 7
          ? '环山原野'
          : v.day < 0
            ? '灯塔短线'
            : v.day === 6
              ? '长途终章'
              : `第 ${v.day + 1} 段 · ${sectionNames[v.day]}`;
      const date = new Date(v.time);
      const stop = v.lit ? (v.day === 7 ? '已唤来独角鲸' : '已点亮灯塔') : esc(v.zone);
      const line = `${date.getMonth() + 1} 月 ${date.getDate()} 日 · ${stop} · ${fmtTime(v.elapsed)}`;
      return action(
        `continue.${i}`,
        `<span>${v.remote ? '联机 · ' : '单人 · '}${title}<small>${line}</small></span>${icon('arrow')}`,
        v.remote ? 'team' : 'walk',
        `choice${i === 0 ? ' chief' : ''}`,
      );
    })
    .join('')}</div><p class="sub">单人和领队进度分开保存，每条路线各保留最近六次。${
    SUMMIT_ONLINE ? '联机续玩会使用本机保存的凭据，生成新的六位房号。' : ''
  }</p>`;
}
function saveLine(s: Session) {
  const text = !s.leader
    ? '领队保管全队进度'
    : s.saved === 'error'
      ? '存档失败，请检查设备存储和网络'
      : s.saved === 'pending'
        ? '正在保存…'
        : `${new Date(s.savedTime).toTimeString().slice(0, 8)} · ${s.remote ? '领队档已保存，用本机续开' : '已保存在本机'}`;
  return `<p class="sub saveLine" role="status">${icon(s.leader && s.saved === 'error' ? 'cross' : s.leader && s.saved === 'pending' ? 'clock' : 'check')}${text}</p>`;
}
function jobName(day: number, i: number) {
  return i < 0
    ? '自由行动'
    : day === 7
      ? i === 18
        ? '带哨子去望鲸峰'
        : places[i]
      : i === 3
        ? '带哨子去营地'
        : namesOfSites[kinds[day][i]];
}
function divideButton(s: Session) {
  if (!s.leader || !s.remote) return '';
  const countFree = distribute(s.t, s.players, s.host).size;
  if (!countFree) return '';
  return `<div class="divide">${go('split', `给 ${countFree} 位空闲队员分工`, 'team', 'block')}<small>优先安排送哨和还没人去的地方。已认领的分工会保留，队员随时能换。</small></div>`;
}
function jobIcon(day: number, i: number) {
  return i < 0 ? 'walk' : i === (day === 7 ? 18 : 3) ? 'snout' : jobIcons[kinds[day][i]];
}
function assign(s: Session, id: string) {
  const w = s.t.trek;
  const person = s.players.find((v) => v.id === id);
  if (!wild(w) || !person) return '';
  return `${heading(id === s.me.id ? '我去帮忙' : '请这位队友帮忙', 'team')}<div class="menuItems assignments">${[
    ...w.tasks.map((_, i) => i),
    w.tasks.length,
    -1,
  ]
    .map((i) => action(`job.${i}.${id}`, jobName(w.day, i), jobIcon(w.day, i), person.job === i ? 'yes' : ''))
    .join('')}</div>${divider}`;
}
function itinerary(s: Session, more: boolean) {
  const w = s.t.trek;
  if (!wild(w)) return '';
  const { day } = w;
  if (day === 7) return fieldMap(s, more);
  const progress = walkedDay(w, s.me.body);
  const n = doneCount(w.marks);
  const porter = s.players.find((p) => p.hand?.item === 'snout');
  const porters = s.present.filter((q) => q.job === 3);
  const ready = campReady(w);
  const assigned = s.me.job >= 0 ? jobName(day, s.me.job) : '分工';
  const trailer = w.docked
    ? '哨子已到营地'
    : porter
      ? `${esc(porter.name)} 拿着哨子`
      : porters.length
        ? `${esc(porters[0].name)}${porters.length > 1 ? `等 ${porters.length} 人` : ''} 负责送哨`
        : '带一只哨子去火塘';
  const rows = kinds[day]
    .map((kind, i) => {
      const named = s.present.filter((q) => q.job === i);
      const finished = isSolved(w, i);
      const active = hereBit(w.found, i * 2 + 1);
      const label = named.length
        ? ` · ${named
            .slice(0, 3)
            .map((q) => esc(q.name))
            .join('、')}${named.length > 3 ? ` 等 ${named.length} 人` : ''}`
        : '';
      const info = more && !finished ? `<small>${clues[kind]}</small>` : '';
      const title = more
        ? namesOfSites[kind]
        : active || named.length
          ? namesOfSites[kind]
          : landscapeNames[day][i * 2 + 1];
      return `<div class="jobLine${finished ? ' done' : ''}">${icon(finished ? 'check' : jobIcons[kind])}<span>${
        title
      }${label}${info}</span></div>`;
    })
    .join('');
  return `<div class="itinerary">
    <div class="headingLine"><strong>${day + 1} / 6 · ${sectionNames[day]}</strong>${s.remote ? action('plan', assigned, 'team', 'plain') : ''}</div>
    <div class="progressLine"><i style="width:${Math.round(progress * 100)}%"></i></div>
    <div class="routeMeta"><span>${fmtTime(s.t.elapsed - w.started)}</span>${icon('tent')}${stopNames[day]}</div>
    ${rows}
    <div class="jobLine goal">${icon(ready ? 'check' : 'snout')}<span>${ready ? '火塘已点亮 · 等领队集合' : `${n >= 2 ? '花已开' : `唤醒任意两朵花 · ${n}/2`} · ${trailer}`}</span></div>
    ${more && n && !w.docked ? '<small>哨子掉远了，可以空手回开过的花旁唤回。</small>' : ''}
    </div>`;
}
function campfire(s: Session) {
  const w = s.t.trek;
  if (!wild(w)) return '';
  const ready = campReady(w);
  if (w.day === 7) return (
      fieldMap(s, true) +
      saveLine(s) +
      buttons(
        action('camps', '去别处', 'flag', 'plain'),
        s.leader ? action('checkpoint', '存档', 'clock', 'plain') : '',
        action('close', '继续走', 'walk', 'yes'),
      )
    );
  const next = sectionNames[w.day + 1] || '望鲸灯塔';
  const together = s.present.filter((v) => distance(v.body, campsites[w.day]) < 24).length;
  return `<div class="connection"><strong>${stopNames[w.day]}</strong>${s.remote ? `${together} / ${s.present.length} 人在火塘边` : '已暂停'}</div>
    ${itinerary(s, false)}
    <p>${ready ? (s.leader ? '出发会把所有队友带到下一程。手上的东西会留在这一段。' : '等领队带大家一起出发。') : '先唤醒两朵花，再放一只猪鼻哨到火塘旁。'}</p>
    ${saveLine(s)}
    ${buttons(action('book', '查看手记', 'note', 'plain'), s.remote ? action('team', '队伍', 'team', 'plain') : '', s.leader ? action('checkpoint', '存档', 'clock', 'plain') : '')}
    ${ready && s.leader ? go('depart', `下一程 · ${next}`, 'arrow', 'yellow block') : go('close', '回到火塘', 'tent', 'yellow block')}`;
}

function fieldMap(s: Session, more: boolean) {
  const w = s.t.trek!;
  const p = s.me.body;
  type Pin = { x: number; z: number };
  const x = (q: Pin) => Math.round(210 + q.x / 10);
  const y = (q: Pin) => Math.round(310 - (q.z - baseZ) / 10);
  const goal = s.me.job === 18 ? fires[5] : sites[s.me.job];
  const svg = more
    ? `<svg role="img" aria-label="环山原野，北朝上" viewBox="0 0 420 535" style="display:block;width:100%;height:min(44vh,410px);margin:8px auto">
 <rect width="420" height="535" rx="28" fill="#96d5cb"/>
 <path fill="#e8d8a1" stroke="#eaffd8" stroke-width="5" d="M22 194Q12 144 30 94T107 26Q166 37 210 18T345 28Q405 27 393 119T396 273L391 431Q412 520 342 517L138 521Q0 535 26 446T22 194"/>
 <path fill="#afd081" d="M29 378Q73 312 35 248L29 201 161 206 207 262 247 390Q192 414 155 487L94 510Q7 530 29 378"/>
 <path fill="#dca372" d="M30 202L23 137 77 85 168 105 210 235Q157 209 30 202"/>
 <path fill="#91b6aa" d="M391 392Q330 424 284 400L225 327 247 278 360 245 389 270"/>
 <path fill="#8a9fb0" d="M393 193L389 270 236 304 210 230 267 134 386 102"/>
 <path fill="#f6f4dc" d="M40 117L46 63 106 31Q164 43 212 21T340 32Q396 28 386 103L304 123 214 231 154 111 108 84Z"/>
 <g stroke="#664f37" stroke-width="2" stroke-dasharray="3 3" opacity=".78" fill="none">${paths
   .map(
     (path) => `<polyline points="${path
         .filter((_, i) => i % 3 === 0 || i === path.length - 1)
         .map((q) => `${x(q)},${y(q)}`)
         .join(' ')}"/>`,
   )
   .join('')}</g>
 ${sites.map((q, i) => `<circle cx="${x(q)}" cy="${y(q)}" r="5" stroke="#fff9da" stroke-width="2" fill="${isSolved(w, i) ? '#1e8865' : hereBit(w.found, i + 7) ? '#f39243' : '#745f52'}"/>`).join('')}
 ${fires.map((q, i) => `<g transform="translate(${x(q)},${y(q)})"><path d="M-10 6L0 -10 10 6Z" fill="#c45131" stroke="#fff2ce" stroke-width="2"/><text y="-14" font-size="16" text-anchor="middle" font-weight="bold" fill="#214a40" stroke="#fff7d9" stroke-width="4" paint-order="stroke">${hearths[i]}</text></g>`).join('')}
 ${s.present
   .filter((v) => v !== s.me)
   .map((v) => `<circle cx="${x(v.body)}" cy="${y(v.body)}" r="6" fill="#2377b3" stroke="white" stroke-width="2"/>`)
   .join('')}
 ${goal ? `<circle cx="${x(goal)}" cy="${y(goal)}" r="12" fill="none" stroke="#ffdc34" stroke-width="6"/><circle cx="${x(goal)}" cy="${y(goal)}" r="15" fill="none" stroke="#784f23" stroke-width="2"/>` : ''}
 <path transform="translate(${x(p)},${y(p)}) rotate(${(p.facing * 180) / Math.PI})" d="M0 -13L9 9 0 5 -9 9Z" stroke="white" stroke-width="3" fill="#d43e28"/></svg>`
    : '';
  const nearest = sites
    .map((q, i) => ({ i, d: distance(q, p) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3);
  return `<div class="itinerary"><div class="headingLine"><strong>环山原野 · ${doneCount(w.marks)} / 18</strong>${s.remote ? action('plan', s.me.job >= 0 ? jobName(7, s.me.job) : '分工', 'team', 'plain') : ''}</div>${svg}${goal ? `<div class="jobLine goal">${icon('flag')}<span>${jobName(7, s.me.job)} · ${Math.round(distance(p, goal))} 米</span></div>` : ''}
 ${nearest.map(({ i, d }) => `<div class="jobLine">${icon(isSolved(w, i) ? 'check' : jobIcon(7, i))}<span>${places[i]} · ${Math.round(d)} 米${s.present.some((v) => v.job === i) ? ' · 有人接手' : ''}</span></div>`).join('')}
 <div class="jobLine goal">${icon('snout')}<span>${s.t.lit ? '独角鲸在望鲸峰等你' : campReady(w) ? '望鲸峰可以点灯了' : '想见独角鲸？唤醒任意两朵花，把一只猪鼻哨送到望鲸峰。'}</span></div></div>`;
}
