import { defaultFrameLimit, FrameClock, frameLimits, readFrameLimit } from './frame-rate';
import { TouchControls, touchLabel } from './touch';
import { compact, detail, recoveryGraphics, settleEntry, touch, watchEntry } from './mobile-profile';
import { besidePress } from './lianhua-plan';
import { PrintRoom } from './print-room';
import { chargeRing, releaseRing } from './night-plan';
import { tastings } from './tastings';
import { LivingMenu } from './living-menu';
import { Pantry, mealBadge, mealButton, initMeals, applyFoodSheet } from './pantry';
import { dishes, recovery, specialty } from './provisions';
import { description, epithet, prefix, report as findReport } from './finds';
import { FittingRoom } from './fitting';
import { looks, missingGear, signature } from './loadout';
import { fans, species } from './fans';
import { displayFans } from './fan-cards';
import { FanStage } from './fan-stage';
import { fanSkin } from './fan-sculptures';
import { Passage, afterPaint, streetScene, type Journey } from './passage';
import { altitude } from './relief';
import { dateGesture, dateHint } from './stroll';
import { postcard } from './postcard';
import { dawn, phoneMenu } from './square-menu';
import { dial, canCall, inSquare, available } from './dispatch';
import { createOuting, outingUse } from './outing';
import { joinFinale } from './finale';
import { cityCredits } from './city-credits';
import { roam, beginStroll, advanceStroll, strollLabel } from './roam';
import { isBasement } from './river-ground';
import { headline, readTicket, copyField, decode, dayInfo } from './itinerary';
import { nearbyChoice, downed } from './capture';
import { introduction, celebrating, recoveredAlloy, settlementNote } from './arrival';
import { Portrait } from './portrait';
import { Look } from './look';
import { brochure, departTour, followTour } from './tour';
import { encounters } from './wild-stages';
import { practice, coach, exercises } from './practice';
import { behind } from './awareness';
import { routeHint } from './zip';
import { rideHint } from './mobility';
import { Dossier } from './dossier';
import { nameplate } from './hunt';
import { mines } from './tunnel';
import { plungeCost } from './plunge';
import { liveTime, musicGoal, noteTime, raceFeedback, scoreStrip, splitTable } from './octave';
import { leapKeys, spaceJumps } from './jump';
import { dreamStart, dreamMap, compass, dreamGoal, objectiveText } from './dream';
import { availableRole, services } from './support';
import { pending, goals, choices, select, stampsHTML, summary, has } from './stamps';
import { arts } from './arts';
import { Receiver } from './telephone';
import { StreetAudio } from './audio';
import { agendas } from './intent';
import { Tactical } from './tactics';
import { onDeck } from './voyage';
import { tourSeconds } from './voyage-path';
import { original, Role, roster, suiTeam } from './entity';
import { external } from './resources';
import { appearance, wildlife } from './wildlife';
import { missing, preload, models } from './models';
import { HomeSound } from './home-sound';
import { HomeStudio } from './home-studio';
import { FloorPlan } from './home-planner';
import { Renovation } from './home-preview';
import { House, present } from './house';
import { gallery, gallerySize, selectPrint, erasePrint, backupPrint } from './home-album';
import { invitation, type Story } from './home-stories';
import { showCards } from './home-cards';
import { furnish } from './furnish';
import { Workshop } from './workshop';
import { rates } from './industry';
import { Journal } from './storage';
import { watchSave } from './save-notice';
import { Archive } from './archive';
import { load } from './actors';
import { Game, Mode, clock, names, weapons, title } from './game';
import { View } from './view';
import { range, zone, stores } from './world';

initMeals();
const sound = new StreetAudio();
const homeSound = new HomeSound(sound);
const receiver = new Receiver();
const $ = (id: string) => document.getElementById(id)!;
const journal = new Journal();
const archive = new Archive(journal);
let stagePreview: FanStage | undefined;
let fitting: FittingRoom | undefined;
let fromMirror = false;
let pantry: Pantry | undefined;
let living: LivingMenu | undefined;
function closePantry(apply = false) {
  if (!pantry) return;
  if (apply) {
    pantry.apply();
    persist();
  }
  menu(pantry.eating ? 'house' : g.mode);
}
const save = journal.data;
const frames = new FrameClock();
const frameOptions = frameLimits.map((fps) => {
  const name = fps ? `${fps} 帧` : '不限';
  return `<option value="${fps}">${name}${fps === defaultFrameLimit ? '（默认）' : ''}</option>`;
});
const frameControl = `<label class="frameRate">帧率上限<select id="frameLimit">${frameOptions.join('')}</select></label>`;
const offlineSeconds = journal.away;
const persist = () => journal.commit();
const g = new Game(save, persist);
const desk = new Workshop(save, persist);
let house: House | undefined;
let printIndex = -1;
function openPrint(i:number) {
  if (!gallerySize()) return;
  printIndex = (i + gallerySize()) % gallerySize();
  overlay.innerHTML = `<section>${gallery(printIndex)}</section>`;
  overlay.querySelector('.roll .chosen')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
let renovation: Renovation | undefined;
let plan: FloorPlan | undefined;
let studio: HomeStudio | undefined;
let shutter = -1;
let changeActivity = -1;
function openStudio() {
  if (!house || waiting) return;
  if (g.mode === 'house') menu('base');
  studio = new HomeStudio(house);
  studio.open(overlay);
}
let invited: { role: Role; local: boolean; scroll:number } | undefined;
function invite(role:Role, local = false) {
  if (!save.owned.includes(role) || save.hiddenResidents.includes(role)) return;
  const scroll = document.querySelector('.staff')?.scrollTop || 0;
  const near = house?.staff.get(role);
  const d = house?.together.active;
  const current = d && d.worker === near && !d.onFoot && !Number.isFinite(d.end) ? d : undefined;
  const offer = current?.offer || (near && house?.offers.suggested(near));
  if (local) menu('base');
  invited = { role, local, scroll };
  overlay.innerHTML = `<section>${invitation(save, role, local, offer, current?.plan.key)}</section>`;
}
function backFromInvite() {
  if (!invited) return;
  const { local, scroll } = invited;
  menu(local ? 'house' : 'base');
  if (!local) document.querySelector('.staff')?.scrollTo(0, scroll);
}
function refreshDesign() {
  if (!renovation) return;
  const scroll = document.querySelector('.finishCard')?.scrollTop || 0;
  overlay.innerHTML = `<section>${renovation.html()}</section>`;
  document.querySelector('.finishCard')?.scrollTo(0, scroll);
  renovation.render(0.001);
}
let press: PrintRoom | undefined;
let reply = '';
let sparFromHome = false;
let dossier: Dossier | undefined;
let fromCollection = false;
let portrait: Portrait | undefined;
const playing = () => g.mode === 'raid' || g.mode === 'house';
window.addEventListener('pagehide', () => {
  if (g.mode !== 'title' && !g.roaming) persist();
});
let v: View;
let ready = false;
let look: Look;
let pad: TouchControls | undefined;
const defaultGuide = $('guide').textContent || '';
const overlay = $('overlay');
watchSave(journal, overlay, () => menu('archive'));
const adjustView = (e: PointerEvent) => {
  renovation?.drag(e);
  plan?.pointer(e);
  studio?.pointer(e);
};
for (const key of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'] as const) {
  overlay.addEventListener(key, adjustView);
}

const hud = $('hud');
const button = (id: string, t: string, main = false, disabled = false) => `<button id="${id}" class="${main ? 'primary' : ''}" ${disabled ? 'disabled' : ''}>${t}</button>`;
const controls = () => (touch ? '<div class="keys">左侧摇杆移动，推到底奔跑 · 滑动画面转向 · 点右上角小地图查看撤离点</div>' : `<div class="keys"><kbd>WASD</kbd> 移动\u3000<kbd>Shift</kbd> 奔跑\u3000鼠标环视\u3000<kbd>Q</kbd> 锁定 / 滚轮切换\u3000<kbd>Space</kbd> ${spaceJumps(g) ? '跳跃' : '翻滚'}\u3000<kbd>Z</kbd> ${spaceJumps(g) ? '翻滚' : '跳跃'}<br>左键连击\u3000右键重击 / 蓄力 / 空中下砸\u3000<kbd>F</kbd> 弹反 / 长按防御\u3000<kbd>C</kbd> 战技\u3000<kbd>R</kbd> 治疗\u3000<kbd>E</kbd> 拾取 / 俘获 / 撤离<br><kbd>1 / 2</kbd> 换武器\u3000<kbd>M</kbd> 地图\u3000<kbd>Tab</kbd> 背包\u3000<kbd>Y</kbd> 放下干员\u3000<kbd>V</kbd> 集章\u3000<kbd>Esc</kbd> 暂停\u3000<kbd>Alt</kbd> 释放鼠标</div>`);
const stats = (pairs: [string, string | number][]) => `<div class="stat">${pairs.map(([name, num]) => `<div><small>${name}</small><b>${num}</b></div>`).join('')}</div>`;
const tactical = new Tactical(g);
const passage = new Passage();
const visited = new Set<Journey>();
let warmingRoom: Promise<unknown> | undefined;
let waiting: Promise<void> | null = null;
let requestNo = 0;
function prepare(roles: Role[], destination?: 'raid' | 'house') {
  const stamp = ++requestNo;
  const needs = missing(roles);
  const blocker = $('wardrobe');
  blocker.hidden = true;
  if (waiting) passage.close();
  waiting = null;
  const firstVisit = destination === 'house' && !house;
  const scene = destination === 'raid' ? streetScene(g) : destination;
  // A cached replay, map hop or menu return takes only one frame. Don't
  // flash a full-screen illustration for it, or for an in-place reinforcement.
  const crossing = scene && (!visited.has(scene) || (needs.length && (scene === 'house' || v.last !== g.player)))
    ? scene : undefined;
  // A cold transition can survive decoding and still exhaust graphics
  // memory during the first upload. Check cached replays here as well.
  const firstFrame = compact && destination === 'raid' && g.deploying;
  if (firstFrame) watchEntry(true);
  if (!needs.length && !crossing && !firstFrame) return;
  const total = new Set(roles).size;
  let timer: number | undefined;
  // Dossier changes can be made in quick succession. Only a true scene
  // transition covers the screen. In-place requests keep the compact notice.
  if (crossing) passage.open(crossing, g);
  else {
    timer = window.setTimeout(() => {
      if (stamp === requestNo) blocker.hidden = false;
    }, 125);
    blocker.textContent = needs.length ? `干员就位 · ${needs.map((r) => names[r]).join('  ')}` : '走入街区';
  }
  const loadScene = async () => {
    if (crossing || firstFrame) await afterPaint();
    if (stamp !== requestNo) return;
    const report = (n: number) => {
      if (crossing && stamp === requestNo) {
        passage.stage(`${destination === 'house' ? '住客' : '干员'}就位\u3000${total - needs.length + n} / ${total}`);
      }
    };
    if (needs.length) report(0);
    const people = preload(needs, report, () => stamp === requestNo);
    // If the player skipped the title, finish only the skins in this raid
    // while the street illustration is up. Roaming and dates need none.
    if (crossing && destination === 'raid' && !g.roaming && !g.dream) {
      for (const a of g.actors) if (a.fan) fanSkin(a.fan);
    }
    if (firstVisit) {
      // Start building only once the illustration has actually painted.
      // Residents decode while the driver works on the room shaders.
      house = new House(g, v);
      house.prepare(roles);
      house.enter();
      warmingRoom = house.prime().finally(() => {
        warmingRoom = undefined;
      });
    }
    await Promise.all([people, destination === 'house' ? warmingRoom : undefined]);
    if (stamp !== requestNo) return;
    if (scene === 'dream' && !v.room) {
      await v.primeDream();
      if (stamp !== requestNo) return;
    }
    if (crossing) {
      passage.stage(destination === 'house' ? '推开家门' : g.dream ? '进入梦境' : '走入街区');
      await afterPaint();
      if (stamp !== requestNo) return;
      if (!compact && destination === 'raid') {
        await v.prepareFrame(() => stamp === requestNo);
        if (stamp !== requestNo) return;
      }
    }
    if (firstFrame) {
      // Render under the loading card without ticking combat or committing
      // provisions. Yield a frame for WebKit to present it or signal loss.
      const gl = v.renderer.getContext();
      if (document.hidden) {
        menu('pause');
        return;
      }
      if (gl.isContextLost()) throw new Error('画面已中断');
      v.render(0);
      await afterPaint();
      if (stamp !== requestNo) return;
      if (gl.isContextLost()) throw new Error('画面已中断');
      // A driver can report more than one error flag for the first upload.
      // Only drain on entry, never in the steady-state render loop.
      for (let i = 0; i < 8; i++) {
        const error = gl.getError();
        if (error === gl.NO_ERROR) break;
        if (error === gl.OUT_OF_MEMORY) throw new Error('图形内存不足');
      }
      if (document.hidden) {
        menu('pause');
        return;
      }
    }
    clearTimeout(timer);
    blocker.hidden = true;
    waiting = null;
    if (destination === 'raid') g.deploy();
    if (firstFrame) settleEntry();
    advance(destination === 'house' ? 0.01 : needs.length ? 0.001 : 0);
    if (crossing && stamp === requestNo) {
      visited.add(crossing);
      frames.reset(performance.now());
      passage.close(true);
    }
  };
  waiting = loadScene().catch((error: unknown) => {
    clearTimeout(timer);
    if (requestNo !== stamp) return;
    waiting = null;
    passage.close();
    // A failed reinforcement must not throw away the ongoing raid. The
    // pause menu can retry the same request, without packing a second time.
    const start = g.mode === 'raid' && g.deploying;
    const resume = g.mode === 'raid' && !start && !g.dream && !g.roaming && !g.practice;
    if (start) g.reset();
    menu(resume ? 'pause' : 'title');
    const hint = resume ? '已暂停 · 继续行动可重试' : start ? '未消耗补给，请重试' : '请重试';
    blocker.textContent = `载入失败，${hint} · ${String(error)}`;
    blocker.hidden = false;
  });
}

function visitReport() {
  if (!g.visited.length) return '';
  return `<div class="trip48"><small>今日探店\u3000${g.visited.length} / ${stores.length}</small>${g.visited.map((i) => {
    const s = stores[i];
    return `<span style="color:${s.color}" title="${s.bonus}">${s.name}</span>`;
  }).join('')}</div>`;
}
function menu(mode: Mode) {
  pad?.clear();
  press = undefined;
  pantry = undefined;
  living = undefined;
  house?.seats.cancel();
  if (fitting) {
    fitting.dispose();
    fitting = undefined;
    fromMirror = false;
    if (mode === 'base' && house) {
      house.puppet.dress?.(save.guise, save.jacket, save.body, save.suit, save.shirt);
      house.render();
    } else if (mode === 'title') v.render(0);
  }
  if (stagePreview) {
    stagePreview.dispose();
    stagePreview = undefined;
    if (mode === 'archive') v.render(0);
  }
  printIndex = -1;
  renovation = undefined;
  shutter = -1;
  changeActivity = -1;
  studio = undefined;
  plan?.close();
  plan = undefined;
  invited = undefined;
  const old = g.mode;
  if (old === 'house' && mode !== 'house') {
    homeSound.leave();
    house?.games.tv.suspend();
  }
  if (mode !== 'house' && mode !== 'base') {
    house?.together.reset();
    house?.games.tv.clearFile();
  }
  if (mode !== 'phone' && mode !== 'raid') receiver.stop();
  if (old === 'house' && mode !== 'house') house?.cancelThrow();
  if (mode !== 'base') desk.upgraded = false;
  g.mode = mode;
  if (!playing() && mode !== 'hunt') prepare([]);
  // WebKit can blur the frame immediately before discarding it. A pause
  // isn't a cancellation: keep the loading marker through that transition.
  if (mode === 'title' || mode === 'result' || mode === 'house') watchEntry(false);
  g.outing.pressed = -1;
  g.hoops.since = -1;
  g.keys.clear();
  if (mode !== 'raid') g.clearCombatInput();
  look.resetAlt();
  overlay.hidden = playing();
  hud.classList.toggle('roaming', g.roaming);
  hud.classList.toggle('aboard', !!g.deckVisit);
  hud.hidden = mode !== 'raid' || g.photo;
  $('marks').hidden = !playing() || g.photo;
  $('homeHud').hidden = mode !== 'house';
  $('vignette').style.boxShadow = '';
  if (mode === 'title') {
    // A visit under seven seconds can end before the next production save.
    if (old === 'base' || old === 'house') persist();
    fromCollection = false;
    g.dream = null;
    archive.j.pending = null;
    archive.j.notice = '';
  }
  if (mode === 'house') {
    const residents = present(save);
    if (house) {
      house.prepare(residents);
      if (old !== 'base') house.enter();
    }
    prepare(residents, 'house');
    sound.start();
    sound.volume(save.volume * 0.42);
    if (!pad) look.capture();
    advance(0.01);
    return;
  }
  if (mode === 'raid') {
    const active = g.actors.filter((a) => !a.fan).map(appearance);
    if (g.dream) active.push('sui');
    if (!g.dream && !g.practice) {
      if (g.outing.role) active.push(g.outing.role);
      if (!g.roaming) {
        active.push(...g.parcel.reserve, ...g.called);
        if (g.finale.active || (!compact && !external('cookie'))) active.push(...save.dates);
      }
      const helper = availableRole(g);
      if (helper) active.push(helper);
    }
    prepare(active, 'raid');
    if (!waiting) g.deploy();
    const race = !!g.dream?.music.race;
    hud.classList.toggle('race', race);
    $('guide').textContent = race
      ? `W 向前\u3000${leapKeys(g)}\u3000T 重跑\u3000Esc 暂停`
      : g.practice
        ? `${leapKeys(
            g,
          )}\u30001 至 9 切武器\u3000G 切陪练模式\u3000T 重置\u3000F 弹反\u3000E 追击\u3000C 战技\u3000Esc 退出陪练`
        : g.dream
          ? `${leapKeys(g)}\u3000Shift 奔跑\u3000Q 锁定\u3000F 弹反 / 长按抗风\u3000C 战技\u3000R 治疗\u3000E 交互\u3000T 回存梦点\u3000M 地图`
          : defaultGuide.replace('空格 翻滚', leapKeys(g));
    if (g.roaming) $('guide').textContent =
        `M 地图与换点\u3000E 互动\u3000N 清除导航\u3000Shift 奔跑\u3000${leapKeys(g)}\u3000H 骑行或滑索\u3000P 隐藏界面\u3000Esc 退出`;
    if (g.outing.role) $('guide').textContent = 'Caps Lock 切换慢走\u3000Shift 奔跑\u3000E 一起互动\u3000P 隐藏界面\u3000Esc 结束约会';
    $('radar').hidden = !!g.practice || race;
    sound.start();
    sound.volume(save.volume);
    if (!pad) look.capture();
    return;
  }
  if (mode === 'result') {
    sound.chime(g.won ? [440, 554, 659, 880, 1108] : [277, 246, 164], 0.105);
  }
  sound.volume(mode === 'result' ? save.volume * 0.6 : 0);
  look.release();
  if (mode === 'printRoom') {
    overlay.className = 'center';
    press = new PrintRoom();
    press.render(overlay);
    return;
  }
  overlay.className =
    mode === 'hunt'
      ? 'selectHero'
      : mode === 'phone' || mode === 'map' || mode === 'base' || mode === 'album' || mode === 'archive' || mode === 'book'
        ? 'center'
        : '';
  const launch = button('launch', save.runs ? '再次出击\u3000↗' : '进入五星街\u3000↗', true);
  const home = button('base', '我的出租屋');
  const resume = button('resume', '继续行动\u3000↗', true);
  const p = g.player;
  const preview = document.body.hasAttribute('data-showroom');
  const dream = button('dream', save.owned.includes('sui') ? '岁己的房间' : '梦境试玩');
  let body = '';
  if (mode === 'phone') body = phoneMenu(g, reply);
  if (mode === 'title') body = `<small>01\u3000/\u3000LIUZHOU\u3000\u3000\u3000柳州 · 五星街</small>${frameControl}<h1>猛攻<em>我推</em></h1><p>${save.clears ? `人民广场\u3000·\u3000已通关 ${save.clears} 次` : '今夜，带谁回家？'}<br>赶上末班车，或去街北的人民广场，战到天亮。</p><div class="actions">${
      launch
    }${button('hunt', '点名追猎')}${home}${preview ? button('tryFinale', '试玩广场决战') : ''}${dream}${button('archive', archive.label())}</div><div class="shortcut"><button id="outfitter">主角换装</button>${mealButton(save)}<button id="suiLooks">岁己小队</button><button id="book">推荐路线${touch ? '' : '\u3000F1'}</button><button id="roam" title="无敌人，无时限，不消耗物资。可在地图选择地标换起点。">自由逛街</button>${document.fullscreenEnabled ? button('full', '全屏') : ''}${headline(save)}</div>${controls()}${cityCredits}`;
  if (mode === 'title' && recoveryGraphics) body += '<div class="entryNotice">上次出击载入中断，这次已进一步降低画质。</div>';
  if (mode === 'pause') body = `<small>暂停\u3000/\u3000${zone(p)}</small><h2>稍息片刻</h2>${controls()}<p>${touch ? '转向' : '鼠标'}灵敏度\u3000<input id="sens" type="range" min="0.25" max="2.5" step=".05" value="${
      save.sensitivity
    }"><br>游戏音量\u3000<input id="volume" type="range" min="0" max="1" step=".05" value="${
      save.volume
    }"><br><span class="keyboardHint">空格操作\u3000<select id="jumpMode"><option value="1">空格跳跃 / Z 翻滚</option><option value="2">空格翻滚 / Z 跳跃</option></select><br></span>画面质量\u3000<select id="quality"><option value="2">精细 · 光晕和动态灯光</option><option value="1">均衡 · 动态灯光</option><option value="0">流畅 · 关闭实时倒影</option></select><br>${frameControl}<br><label><input type="checkbox" id="motion" ${save.cameraMotion ? 'checked' : ''}> 镜头震动、骑行倾斜和追击特写</label><br><label><input type="checkbox" id="arrows" ${save.arrows ? 'checked' : ''}> 显示导航箭头、跳跃落点和竞速音符</label><br><label><input type="checkbox" id="showPack" ${save.showPack ? 'checked' : ''}> 显示主角的背包和挂件</label></p>${
      resume
    }${document.fullscreenEnabled ? button('full', '全屏') : ''}${g.roaming ? button('endRoam', g.outing.role ? '结束约会 · 回家' : '结束逛街') : g.practice ? button('endPractice', g.practice.fan ? '返回应援怪' : g.practice.site ? '返回街区异兽' : '结束陪练') : button('retire', compact && g.deploying ? '取消出击' : '放弃本局')}`;
  if (mode === 'archive') body = archive.html();
  if (mode === 'book') body = brochure();
  if (mode === 'hunt') {
    if (!dossier) {
      dossier = new Dossier(g);
      dossier.select(0);
    }
    prepare(dossier.group ? suiTeam : [dossier.role]);
    body = dossier.html();
    dossier.render(v.renderer, 0.02);
  }
  if (mode === 'album') body = stampsHTML(g);
  if (mode === 'bag') body = `<small>LOADOUT\u3000/\u3000${zone(p)}</small><h2>作战背包</h2>${stats([
      ['手持', weapons[p.weapon]],
      ['备用', weapons[g.spare]],
      [dishes[p.ration].name, p.med],
      ['矿石', p.bag],
      ['俘获', g.captive ? g.passengers.map((r) => names[r]).join('、') : '无'],
    ])}<p><kbd>C</kbd>\u3000${arts[p.weapon].name}\u3000${arts[p.weapon].tip}<br><small>备用\u3000${
      arts[g.spare].name
    }\u3000${
      arts[g.spare].tip
    }</small></p><div class="findBag"><div><kbd>R</kbd>\u3000${dishes[p.ration].name} · ${recovery(g).seconds} 秒 · 生命 +${recovery(g).hp}\u3000${specialty(recovery(g))}</div>${([[p.weapon, g.held], [g.spare, g.reserve]] as const).map(([n, drop], i) => `<div><b>${i ? '备用' : '手持'}\u3000${prefix(drop)}${weapons[n]}</b>\u3000${description(drop)}${!save.unlock.includes(n) && !g.dream?.trial ? '\u3000<em>带回解锁</em>' : ''}</div>`).join('')}<span>武器效果仅限本局。切换时随武器保留。</span></div>${visitReport()}${findReport(g)}<p>命中、弹反和极限闪避为战技充能。蓝光可以弹反，红光需要翻滚。弹反或破势后靠近按 E 追击。</p>${summary(g)}${g.ticket ? `<p>路线码 ${copyField(g.ticket)}</p>` : ''}${resume}`;
  if (mode === 'map') {
    if (old !== 'map') tactical.reset();
    body = g.dream ? dreamMap(g) : tactical.full();
  }
  if (mode === 'result' && !g.dream && !celebrating(g)) body = `<small>五星街\u3000/\u3000${clock(g.time)}\u3000\u3000${g.raidName} → ${zone(p)}</small><h2>${
      g.reason
    }</h2>${stats([
      ['带回矿石', g.earned],
      ['合金', recoveredAlloy(g)],
      ['命中', g.hitCount],
      ['带回干员', g.won && g.captive ? g.passengers.map((r) => names[r]).join('、') : '无'],
      ['库存', save.bank],
    ])}<p>${
      settlementNote(g)
    }</p><div class="slip">路线码 ${copyField(g.ticket)}${g.daily ? `<span>今日追猎 · ${g.extraDaily ? '首胜已含 2 合金 · ' : ''}${dayInfo(save, g.daily)}</span>` : '点击全选 · Ctrl+C 复制'}</div>${launch}<button id="again" data-replay="${g.ticket}">同路线再战</button>${g.hunt ? button('hunt', '点名追猎') : ''}${home}${button('archive', archive.label())}${button('title', '主菜单')}`;
  if (mode === 'result' && g.finale.won && !celebrating(g)) body = dawn(g) + body.slice(body.indexOf('<div class="stat">'));
  if (celebrating(g) && g.captive) {
    if (!portrait) portrait = new Portrait(g);
    portrait.start(g.captive);
    portrait.draw(v.renderer, 0.02);
    overlay.className = `homecoming${save.cameraMotion ? ' motion' : ''}`;
    const returnHome = button('base', '回出租屋看看\u3000↗', true);
    body = introduction(
      g,
      g.captive,
      `${returnHome}${button('launch', '再次出击')}<button id="again" data-replay="${g.ticket}">同路线再战</button>${button('hunt', '点名追猎')}<div>${button('archive', archive.label())}${button('title', '主菜单')}</div>`,
    );
  }
  if (g.mode === 'result' && g.finale.won) {
    if (celebrating(g)) body = dawn(g) + body;
    body += button('postcard', '保存通关合影');
  }
  if (mode === 'result' && g.dream?.music.race) {
    const r = g.dream.music;
    const last = r.previous[7];
    const msg = !g.won
      ? '从起点出发，按顺序跳完八块琴键。'
      : last
        ? '下方为各键累计时间及与原纪录的差值，单位为秒。'
        : save.arrows
          ? '下次挑战时，金色音符会重走你这次的路线。'
          : '路线已记录，可在暂停菜单打开竞速音符。';
    body = `<small>岁己的房间\u3000/\u3000八音盒竞速</small><h2>${r.record ? '个人新纪录' : g.reason}</h2>
    ${stats([
      ['本次用时', `${noteTime(liveTime(g))} s`],
      ['上次最佳', last ? `${noteTime(last)} s` : '—'],
      ['点亮琴键', `${r.splits.length} / 8`],
      ['掉落次数', g.dream.respawns],
    ])}
    ${splitTable(r)}<p>${msg}</p>${button('octave', '再跑一次\u3000T', true)}${button('rehearse', '键盘练习')}${button('dream', '完整梦境')}${button('title', '主菜单')}`;
  } else if (mode === 'result' && g.dream) {
    const d = g.dream;
    const gain = d.rehearsal
      ? '键盘练习结束。完整梦境从地毯开始，需要先夺回电池和 U 盘。练习不结算。'
      : d.trial
        ? '试玩不结算。把岁己带回家，就能在出租屋的床边开启正式梦境。'
        : g.won
          ? `已解锁星光挂件 · 在五星街永久增加 12 生命。${
              d.music.finish >= 0 ? '八音齐鸣奖励已计入，额外获得 40 矿石、2 合金。' : ''
            }`
          : '梦境结束，出租屋库存不受影响。';
    body = `<small>五厘米历险\u3000/\u3000岁己的房间${d.trial ? '\u3000·\u3000试玩' : ''}</small><h2>${g.reason}</h2>${stats(
      [
        ['用时', clock(g.time)],
        ['点亮按键', `${d.lit} / 3`],
        ['回梦次数', d.respawns],
        ['矿石', g.earned],
        ['合金', g.bonus],
      ],
    )}<p>${gain}</p>${button('dream', d.rehearsal ? '进入完整梦境\u3000↗' : '再做一次梦\u3000↗', true)}${button('rehearse', '键盘练习')}${home}${button('title', '主菜单')}`;
  }
  if (mode === 'result') body += visitReport() + findReport(g);
  if (mode === 'result' && g.won && g.discovered.length) {
    const count = 3 - missingGear(save).length;
    const bonus = !g.discovered.some(signature) ? '' : count === 3 ? '霓虹外套已解锁' : `霓虹外套 · 收藏 ${count}/3`;
    body += `<div class="foundGear">${bonus ? `<div class="foundCoat">${bonus}</div>` : ''}新武器入库\u3000<b>${g.discovered.map(i => weapons[i]).join('、')}</b></div>`;
  }
  if (mode === 'base') body = desk.html(house ? (r) => house!.whereabouts(r) : undefined);
  if (mode === 'title' && preview) body = document.getElementById('flatWelcome')?.innerHTML || body;
  if (mode === 'title' && offlineSeconds > 0 && save.belt > 0) body += `<small>离线生产 ${clock(offlineSeconds)}\u3000${journal.report}</small>`;
  if (touch && mode === 'result') body = touchLabel('result', body);
  overlay.innerHTML = `<section>${body}</section>`;
  const limit = overlay.querySelector<HTMLSelectElement>('#frameLimit');
  if (limit) {
    limit.value = String(save.frameLimit);
    limit.onchange = () => {
      save.frameLimit = readFrameLimit(Number(limit.value));
      persist();
    };
  }
  if (mode === 'archive' && archive.tab === 5) displayFans(v.renderer);
  if (mode === 'base' && desk.tab === 5)showCards(v.renderer, furnish);
  if (mode === 'pause') {
    const jump = $('jumpMode') as HTMLSelectElement;
    jump.value = spaceJumps(g) ? '1' : '2';
    jump.onchange = () => {
      save.jumpMode = Number(jump.value);
      persist();
      menu('pause');
    };
    const pack = $('showPack') as HTMLInputElement;
    pack.onchange = () => {
      save.showPack = pack.checked;
      persist();
    };
    const arrows = $('arrows') as HTMLInputElement;
    arrows.onchange = () => {
      save.arrows = arrows.checked;
      persist();
    };
    const motion = $('motion') as HTMLInputElement;
    motion.onchange = () => {
      save.cameraMotion = motion.checked;
      persist();
    };
    const q = $('quality') as HTMLSelectElement;
    q.value = String(detail(save.quality));
    if (compact) {
      q.selectedOptions[0].textContent = recoveryGraphics ? '省内存 · 恢复模式' : '省内存 · 适配移动设备';
      q.disabled = true;
    }
    q.onchange = () => {
      save.quality = Number(q.value);
      persist();
      v.resize();
      if (!missing(g.actors.filter((a) => !a.fan).map(appearance)).length) v.render(0);
    };
  }
  if (mode === 'pause') $('volume').oninput = (e) => {
      save.volume = Number((e.target as HTMLInputElement).value);
      persist();
    };
  if (mode === 'pause') $('sens').oninput = (e) => {
      save.sensitivity = Number((e.target as HTMLInputElement).value);
      persist();
    };
}
overlay.addEventListener('pointerdown', (e) => {
  if (g.mode !== 'map' || g.dream) return;
  const svg = (e.target as Element).closest<SVGSVGElement>('#atlas');
  if (svg) tactical.pan(svg, e);
});
overlay.addEventListener(
  'wheel',
  (e) => {
    if (studio) {
      e.preventDefault();
      studio.wheel(e.deltaY);
      return;
    }
    if (g.mode !== 'map' || g.dream) return;
    const svg = (e.target as HTMLElement).closest('svg');
    if (!svg) return;
    e.preventDefault();
    tactical.scale(svg, e.clientX, e.clientY, e.deltaY);
  },
  { passive: false },
);
overlay.onchange = async (e) => {
  if (g.mode === 'archive' && e.target instanceof HTMLInputElement && e.target.files?.[0]) {
    await journal.inspect(e.target.files[0]);
    if (g.mode === 'archive') menu('archive');
    return;
  }
  if (g.mode === 'base' && e.target instanceof HTMLSelectElement) {
    desk.setRole(e.target);
    refreshStaff();
  }
};
function refreshStaff(reset = false) {
  const list = document.querySelector('.staff')?.scrollTop || 0;
  const outer = document.querySelector('.workshop')?.scrollTop || 0;
  menu('base');
  if (!reset) {
    document.querySelector('.staff')?.scrollTo(0, list);
    document.querySelector('.workshop')?.scrollTo(0, outer);
  }
}
function choose(i: number) {
  if (!choices(g)[i]) return;
  select(g, i);
  menu(pending(g.album) ? 'album' : 'raid');
}
overlay.oninput = (e) => {
  if (g.mode === 'base' && e.target instanceof HTMLInputElement && e.target.id === 'homeVolume') {
    save.volume = Number(e.target.value);
    persist();
    return;
  }
  if (!(e.target instanceof HTMLInputElement) || e.target.id !== 'routeInput') return;
  const text = e.target.value;
  $('routeMsg').textContent = readTicket(text);
  ($('customStart') as HTMLButtonElement).disabled = !decode(text);
};
function openOutfitter() {
  const mirror = g.mode === 'house' && !!house?.atMirror;
  if (!mirror && g.mode !== 'title' && g.mode !== 'base') return;
  if (mirror) menu('base');
  fromMirror = mirror;
  const stored = journal.stored && !document.body.hasAttribute('data-showroom');
  fitting = new FittingRoom(overlay, v.renderer, save, stored, mirror);
}
function closeOutfitter() {
  menu(fromMirror ? 'house' : g.mode);
}
overlay.onclick = (e) => {
  if (playing() && waiting) return;
  const b = e.target as HTMLButtonElement;
  if (press) {
    if (b.id === 'leavePress') menu('raid');
    else press.action(overlay, b);
    return;
  }
  if (living) return living.click(b);
  if (pantry) {
    const item = b.closest<HTMLElement>('button');
    if (item?.hasAttribute('data-mealback')) closePantry();
    else if (item?.hasAttribute('data-surprise')) pantry.surprise();
    else if (item?.hasAttribute('data-mealapply')) closePantry(true);
    else if (item?.dataset.dish !== undefined) pantry.choose(Number(item.dataset.dish));
    else if (item?.dataset.joinmeal) pantry.invite(item.dataset.joinmeal);
    return;
  }
  if (b.closest('#pantry') && (g.mode === 'title' || g.mode === 'base')) {
    pantry = new Pantry(overlay, save);
    return;
  }
  if (fitting) {
    const result = fitting.action(b);
    if (result === 'apply') persist();
    if (result) closeOutfitter();
    return;
  }
  if (b.id === 'outfitter') {
    openOutfitter();
    return;
  }
  if (studio) {
    const action = b.closest<HTMLElement>('[data-shot]')?.dataset.shot;
    if (action && studio.action(action) === 'exit') menu('house');
    return;
  }
  if (b.id === 'sourceInfo') {
    ($('citySources') as HTMLDialogElement).showModal();
    return;
  }
  if (b.id === 'studio' && g.mode === 'base') {
    openStudio();
    return;
  }
  if (b instanceof HTMLInputElement && b.classList.contains('ticket')) {
    b.select();
    return;
  }
  if (g.mode === 'phone') {
    const recipient = b.closest<HTMLElement>('[data-call]')?.dataset.call as Role | 'all' | undefined;
    if (recipient) {
      const contacts = recipient === 'all' ? available(g) : [recipient];
      const local = contacts.length && contacts.every(role => inSquare(g, role)) ? contacts[0] : null;
      reply = dial(g, recipient);
      if (!reply || reply.includes("宿舍")) receiver.talk(sound, g, local || recipient, !!reply, !!local);
      if (reply) menu('phone');
      else {
        if (g.finale.wait > 1 && g.save.cameraMotion) {
          g.yaw = Math.atan2(-g.player.x, g.player.z + 174);
          g.pitch = 0.14;
        }
        g.say(local ? '“我就在广场，马上来帮你！”' : recipient === 'all' ? '“马上到，给我们留个停车位！”' : '“等我，我骑车过来！”');
        menu('raid');
      }
      return;
    }
  }
  const card = b.closest<HTMLElement>('[data-walk]');
  if (g.mode === 'book' && card) {
    departTour(g, Number(card.dataset.walk));
    menu('raid');
    return;
  }
  if ((b.id === 'suiLooks' && g.mode === 'title') || (b.id === 'allSui' && g.mode === 'hunt')) {
    if (!dossier) dossier = new Dossier(g);
    dossier.select(0);
    dossier.group = true;
    menu('hunt');
    return;
  }
  if (b.id === 'roam' && g.mode === 'title') {
    roam(g);
    menu('raid');
    return;
  }
  const stroll = g.roaming && g.mode === 'map' ? b.closest('button[data-stroll]')?.getAttribute('data-stroll') : null;
  if (stroll != null) {
    if (g.stroll?.line !== Number(stroll)) beginStroll(g, Number(stroll));
    menu('raid');
    return;
  }
  const hop = b.closest<HTMLElement>('[data-hop]');
  if (g.roaming && g.mode === 'map' && hop) {
    roam(g, Number(hop.dataset.hop));
    menu('raid');
    return;
  }
  if (b.id === 'book') {
    menu('book');
    return;
  }
  if (b.closest('#routes')) {
    archive.tab = 2;
    menu('archive');
    return;
  }
  if ((g.mode === 'result' || g.mode === 'archive') && (b.dataset.replay || b.id === 'customStart')) {
    const spec = decode(b.dataset.replay || ($('routeInput') as HTMLInputElement).value);
    if (spec) {
      // The ticket determines the raid. Only a direct retry keeps the guided walk.
      const tour = g.mode === 'result' && b.id === 'again' && b.dataset.replay === g.ticket ? g.tour : -1;
      g.revisit(spec);
      if (tour >= 0) {
        g.tour = tour;
        followTour(g);
      }
      menu('raid');
    }
    return;
  }
  if (g.mode === 'hunt' && dossier && b.id === 'showSignature') {
    dossier.showGear = !dossier.showGear;
    menu('hunt');
    return;
  }
  if (g.mode === 'hunt' && dossier && b.dataset.face !== undefined) {
    dossier.select(Number(b.dataset.face));
    menu('hunt');
    return;
  }
  if (g.mode === 'archive') {
    const specimen = Number(b.closest<HTMLElement>('[data-preview]')?.dataset.preview);
    if (!stagePreview && species[specimen]) {
      stagePreview = new FanStage(overlay, v.renderer, specimen);
      return;
    }
    const fan = species[Number(b.closest<HTMLElement>('[data-fan]')?.dataset.fan)];
    if (fan) {
      sparFromHome = false;
      practice(g, 'imp', null, fan);
      menu('raid');
      return;
    }
    if (stagePreview) {
      if (stagePreview.action(b) === 'exit') menu('archive');
      return;
    }
    const site = encounters[Number(b.closest<HTMLElement>('[data-encounter]')?.dataset.encounter)];
    if (site) {
      sparFromHome = false;
      practice(g, site.role, site);
      menu('raid');
      return;
    }
    const choice = b.closest<HTMLElement>('[data-profile]');
    if (choice) {
      if (!dossier) dossier = new Dossier(g);
      dossier.select(Number(choice.dataset.profile));
      fromCollection = true;
      menu('hunt');
      return;
    }
    const scroll = document.querySelector('.medals')?.scrollTop || 0;
    if (archive.handle(b)) {
      menu('archive');
      document.querySelector('.medals')?.scrollTo(0, scroll);
      return;
    }
  }
  const pick = b.closest<HTMLElement>('[data-stamp]');
  if (g.mode === 'album' && pick) {
    choose(Number(pick.dataset.stamp));
    return;
  }
  if (g.mode === 'map' && !g.dream && tactical.handle(e)) {
    if (b.closest('[data-continue-tour],[data-delivery]')) {
      menu('raid');
      return;
    }
    if (g.stroll) advanceStroll(g);
    const changeList = b.closest('[data-explore],[data-layer],[data-detail],[data-reset]') || (tactical.browsing && b.closest('[data-pin]'));
    const scroll = changeList ? 0 : document.querySelector('.pins')?.scrollTop || 0;
    menu('map');
    document.querySelector('.pins')?.scrollTo(0, scroll);
    return;
  }
  if (g.mode === 'base' && house) {
    if (plan) {
      const target = b.closest('button');
      if (!target) return;
      const result = plan.handle(target);
      if (result)menu(result === 'apply' ? 'house' : 'base');
      return;
    }
    if (b.closest('#arrange')) {
      plan = new FloorPlan(house); plan.open(overlay); plan.render(0);
      return;
    }
    if (renovation) {
      const target = b.closest('button');
      if (!target) return;
      const action = renovation.handle(target);
      if (action === 'apply') menu('house');
      else if (action === 'cancel') menu('base');
      else refreshDesign();
      return;
    }
    if (b.closest('#openPrints')) { openPrint(0); return; }
    if (printIndex >= 0) {
      const at = b.closest<HTMLElement>('[data-print]')?.dataset.print;
      if (at !== undefined)openPrint(Number(at));
      if (b.closest('#exitPrints'))menu('base');
      if (b.closest('#selectPrint')) { selectPrint(printIndex); openPrint(printIndex); }
      if (b.closest('#backupPrint'))backupPrint(printIndex);
      const erase = b.closest<HTMLButtonElement>('#erasePrint');
      if (erase) {
         if (erase.dataset.confirm === 'yes') {
            erasePrint(printIndex);
            if (!gallerySize())menu('base');
            else openPrint(Math.min(printIndex, gallerySize() - 1));
         } else {
            erase.dataset.confirm = 'yes'; erase.textContent = '确认移除';
         }
      }
      return;
    }
    const stay = b.closest<HTMLElement>('[data-stay]')?.dataset.stay as Role | undefined;
    if (stay) { invite(stay); return; }
    if (invited) {
      if (b.closest('#endInvite')) { backFromInvite(); return; }
      if (b.closest('#takeWalk')) {
        house.together.stroll(invited.role);
        menu('house');
        return;
      }
      if (b.closest('#homeJobs')) { desk.tab = 1; menu('base'); return; }
      const key = b.closest<HTMLElement>('[data-evening]')?.dataset.evening as Story | undefined;
      if (key) {
         house.together.pending = { role: invited.role, key, nearby: invited.local };
         menu('house');
         return;
      }
    }
    if (b.closest('#renovate')) {
      renovation = new Renovation(house);
      refreshDesign();
      return;
    }
    const partner = b.closest<HTMLElement>('[data-date]')?.dataset.date as Role | undefined;
    if (partner && save.owned.includes(partner)) {
      persist();
      roam(g);
      Object.assign(g.player, { x: 0, z: -160, y: 0, yaw: 0 });
      g.yaw = 0;
      g.pitch = 0.075;
      g.outing = createOuting(partner);
      g.raidName = '人民广场';
      g.say(`和${names[partner]}一起逛逛吧\u3000·\u3000靠近设施按 E`, 4);
      menu('raid');
      return;
    }
    const role = b.closest<HTMLElement>('[data-meet]')?.dataset.meet as Role | undefined;
    if (role && save.owned.includes(role) && !save.hiddenResidents.includes(role)) {
      house.meet = role;
      house.decor.pick = -1;
      menu('house');
      return;
    }
    const shift = b.closest<HTMLElement>('[data-shift]')?.dataset.shift;
    if (shift !== undefined) {
      const i = Number(shift);
      const f = save.layout[i];
      if (!f) return;
      house.clearHands();
      house.decor.start(f.kind, i);
      house.ttl = 0;
      menu('house');
      return;
    }
    const item = b.closest<HTMLElement>('[data-decor]');
    if (item) {
      house.clearHands();
      house.decor.start(Number(item.dataset.decor));
      house.ttl = 0;
      menu('house');
      return;
    }
  }
  if (g.mode === 'base' && desk.handle(b)) {
    refreshStaff(!!b.closest('[data-tab],[data-duty]'));
    return;
  }
  switch (b.id) {
    case 'postcard':
      if (g.mode === 'result' && g.finale.won) postcard(v);
      break;
    case 'souvenir':
      if (celebrating(g)) portrait?.souvenir(v.renderer);
      break;
    case 'hunt':
      if (dossier?.group) dossier.select(0);
      fromCollection = false;
      menu('hunt');
      break;
    case 'spar':
      if (dossier) {
        practice(g, dossier.role);
        menu('raid');
      }
      break;
    case 'endRoam':
      if (g.outing.role) {
        persist();
        g.reset();
        menu('house');
        break;
      }
      g.reset();
      menu('title');
      break;
    case 'endPractice':
      if (g.practice?.site || g.practice?.fan) {
        g.reset();
        menu('archive');
        break;
      }
      g.reset();
      menu(sparFromHome ? 'house' : 'hunt');
      sparFromHome = false;
      break;
    case 'accept':
      if (dossier) {
        g.start(undefined, dossier.role);
        menu('raid');
      }
      break;
    case 'archive':
      archive.tab = 0;
      menu('archive');
      break;
    case 'backTitle':
      menu(g.mode === 'hunt' && fromCollection ? 'archive' : 'title');
      break;
    case 'octave':
    case 'rehearse':
    case 'dream':
      dreamStart(g, b.id !== 'dream', b.id === 'octave');
      menu('raid');
      break;
    case 'tryFinale':
      if (g.mode === 'title' && document.body.hasAttribute('data-showroom')) {
        g.start();
        Object.assign(g.player, { x: 10, y: 0, z: -149.25, yaw: Math.PI });
        g.yaw = Math.PI;
        g.raidName = '广场试战';
        menu('raid');
      }
      break;
    case 'launch':
      g.start();
      menu('raid');
      break;
    case 'house':
    case 'base':
      menu('house');
      break;
    case 'title':
      menu('title');
      break;
    case 'resume':
      menu('raid');
      break;
    case 'full':
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      else document.documentElement.requestFullscreen?.().catch(() => {});
      break;
    case 'retire':
      if (compact && g.deploying) {
        g.reset();
        menu('title');
        break;
      }
      if (b.textContent === '确认放弃') {
        g.mode = 'raid';
        g.finish(false, '主动撤退');
        menu('result');
      } else b.textContent = '确认放弃';
      break;
    default:
      break;
  }
};
const displayed = new Map<string, string>();
function show(id: string, html: string) {
  if (displayed.get(id) === html) return;
  $(id).innerHTML = touch ? touchLabel(id, html) : html;
  displayed.set(id, html);
}
function showText(id: string, value: string) {
  if (displayed.get(id) === value) return;
  $(id).textContent = touch ? touchLabel(id, value) : value;
  displayed.set(id, value);
}
function hide(id: string, flag: boolean) {
  const el = $(id);
  if (el.hidden !== flag) el.hidden = flag;
}
function meter(id: 'health' | 'energy', value: number) {
  const width = `${value}%`;
  if (displayed.get(id) === width) return;
  ($(id).firstElementChild as HTMLElement).style.width = width;
  displayed.set(id, width);
}
let lastMap = -1;
function hudUpdate() {
  const p = g.player;
  show(
    'feed',
    g.intel
      .filter((e) => e.life > 0)
      .slice(0, 2)
      .map((e) => `<div>${e.text}</div>`)
      .join(''),
  );
  // Select each final line once. A tour, a scan and a hold can all
  // contribute to the same line, but need not rebuild it every frame.
  let area = zone(p);
  let mission = '';
  let center = '';
  if (g.roaming) show('time', g.outing.role ? '约会中' : '自由逛街');
  else if (!g.dream && !g.practice) show('time', `<small>${['微雨', '暴雨', '江雾'][g.weather]}</small> ${clock(g.remaining)}`);
  const art = arts[p.weapon];
  const helper = g.dream || g.practice ? null : availableRole(g);
  if (!g.dream && !g.practice) show(
      'backup',
      helper
        ? `<kbd>G</kbd>\u3000${names[helper]}\u3000${
            g.help.protect > 0
              ? `坚守 ${Math.ceil(g.help.protect)}s`
              : g.help.left > 0
                ? `协战 ${Math.ceil(Math.min(g.help.left, 6))}s`
                : g.help.cool > 0
                  ? `${Math.ceil(g.help.cool)}s`
                  : services[helper]!.name
          }`
        : '',
    );
  if (!g.practice) show(
    'gear',
    `<div style="color:${art.color}"><kbd>C</kbd> ${art.name}\u3000${
      p.charge === 100 ? '就绪' : `${Math.floor(p.charge)}%`
    }</div>${prefix(g.held)}<b>${weapons[p.weapon]}</b>\u3000[${3 - g.slot}] ${g.reserve ? `${epithet(g.reserve)} ` : ''}${weapons[g.spare]}<br>矿石 ${p.bag}\u3000${p.ration ? mealBadge(p.ration, 27) : ''}${dishes[p.ration].name} ${
      p.med
    }\u3000${g.captive ? `俘获 ${g.passengers.map((r) => names[r]).join('、')} · Y 放下${g.handsFull ? ' · 双手占用' : ''}` : ''}`,
  );
  const b = g.album;
  if (!g.practice) show(
    'stampHint',
    `<kbd>V</kbd> ${
      pending(b)
        ? '<em>选择街章\u3000✦</em>'
        : b.stamps.length === goals.length
          ? '五星满册'
          : `集章 ${b.score} / ${goals[b.stamps.length]}`
    }${b.streak && has(g, 2) ? `\u3000连击 +${b.streak * 9}%` : ''}`,
  );
  showText('vital', `${looks[save.guise]}\u3000${p.hp} / ${p.max}${b.shield ? `\u3000护盾 ${b.shield}` : ''}`);
  const boss = g.actors.find(a => a.wild === 'xingsha' && a.alert > 0 && a.hp > 0 && range(p, a) < 25) ?? g.actors[1];
  const threat = boss && (boss.boss || boss.wild === 'xingsha') && boss.hp > 0 && range(p, boss) < 25 && boss.alert > 0;
  hide('boss', !threat);
  if (threat) show(
      'boss',
      `${title(boss)}\u3000${
        boss.wild === 'xingsha' ? (boss.phase === 2 ? 'Ⅱ\u3000逆时 · 外 → 内' : 'Ⅰ\u3000报时 · 内 → 外') :
        boss.machine
          ? boss.phase === 2
            ? 'Ⅱ\u3000强力吸尘'
            : 'Ⅰ\u3000自动清扫'
          : boss.phase === 2
            ? 'Ⅱ\u3000熄灯'
            : 'Ⅰ\u3000巡街'
      }\u3000${boss.hp} / ${boss.max}<i><u style="width:${(boss.hp * 100) / boss.max}%"></u></i>`,
    );
  const eating = p.act === 'heal';
  $('action').classList.toggle('mealTime', eating || g.hoops.since >= 0);
  if (p.ration || eating) applyFoodSheet(hud);
  const plate = tastings[p.tasting];
  if (eating) show('action', `${plate ? '' : mealBadge(p.ration)}<div>${plate?.dish ?? dishes[p.ration].name}<progress max="1" value="${Math.min(1, p.elapsed / (p.duration * 0.735)).toFixed(3)}"></progress></div>`);
  else if (g.hoops.since >= 0) show('action', `<div>投圈力度<progress max="1" value="${chargeRing(g.time - g.hoops.since).toFixed(3)}"></progress></div>`);
  else show('action', p.act === 'heavy' && p.hold > 0 && !p.landed
      ? `蓄力 ${Math.round((p.hold / 0.85) * 100)}%`
      : p.act === 'block'
        ? '防御中'
        : p.slow > 0
          ? `黏住 ${p.slow.toFixed(1)} s`
          : '');
  meter('health', (p.hp / p.max) * 100);
  meter('energy', p.stamina);
  const t = g.prompt(true);
  const pickups = nearbyChoice(g);
  show('downChoice', pickups);
  hide('prompt', !t || (!!pickups && t.startsWith('俘获 ')));
  show(
    'prompt',
    (g.extractAt < 0 &&
    g.unlock <= 0 &&
    !g.boat.boarding &&
    !(g.boat.called && g.boat.arrival > 0 && t.startsWith('水上巴士靠岸')) &&
    g.post.remaining <= 0 &&
    g.dig.ride <= 0 &&
    !t.startsWith('守住钻机')
      ? '<kbd>E</kbd>\u3000'
      : '') + t,
  );
  hide('notice', g.msgLife <= 0 || !!t);
  showText('notice', g.msg);
  let district = g.dream ? 'SUI\u3000/\u3000岁己的房间' : 'LIUZHOU\u3000/\u3000五星街';
  show('ambush', behind(g));
  if (g.practice) {
    const c = g.practice;
    district = c.fan ? '五星街 / 应援怪演练' : c.site ? `${c.site.place} / 异兽演练` : '五星街 / 免费陪练';
    area = c.fan ? `${fans[c.fan].name} · ${exercises[c.style]}` : c.site && c.style === 0 ? wildlife[c.site.role].name : `${names[c.role]} · ${exercises[c.style]}`;
    mission = `弹反 ${c.parries} 追击 ${c.ripostes} 总伤害 ${c.damage}`;
    center = coach(g);
    show('stampHint', 'T 重置本轮');
    show('time', `${c.wins} 胜 ${c.losses} 负`);
    show('gear', `<b>${weapons[p.weapon]}</b>\u3000C ${art.name} ${Math.floor(p.charge)}%<br>G 切换模式`);
    show('backup', '1–9 可试用全部武器');
  } else if (g.dream?.music.race) {
    const r = g.dream.music;
    area = '八音盒竞速';
    mission = raceFeedback(g);
    show('center', scoreStrip(r));
    showText('area', area);
    showText('district', district);
    showText('mission', mission);
    show(
      'time',
      `<small>计时</small> ${noteTime(liveTime(g))} s${r.previous.length ? `<br><small>个人最佳 ${noteTime(r.previous[7])} s</small>` : ''}`,
    );
    show('quarry', '');
    show('backup', '');
    return;
  } else if (g.dream) {
    const d = g.dream;
    center = compass(g);
    mission = touch ? '点地图查看路线' : `${leapKeys(g)}\u3000[M] 路线`;
    show('time', `<small>${d.rehearsal ? '键盘练习' : d.trial ? '梦境试玩' : '梦境'}</small> ${clock(g.remaining)}`);
    show('backup', !d.rehearsal && p.y > 17.6 && p.x < 534 ? `风力 ${Math.round(d.gust * 100)}%\u3000长按 F 站稳` : '');
    if (g.time - lastMap > 0.09 || g.time < lastMap || document.getElementById('dynamic')) {
      lastMap = g.time;
      $('radar').innerHTML = dreamMap(g, true);
    }
  } else {
    const hint = followTour(g);
    if (g.roaming) advanceStroll(g);
    tactical.refresh();
    v.trailPoints = tactical.route;
    const leaving = !g.roaming && g.markedDoor;
    const exit = g.doors[g.extractAt] || g.doorHere;
    const atExit = exit && (!g.focus || leaving === exit || g.extractAt >= 0);
    const atBoat = g.boat.boarding || (g.boat.called && !g.focus && onDeck(g));
    if (!g.outing.role) {
      center = tactical.hint || tactical.exitHint;
      if (atExit) center = `<em style="color:#7cf4d9">${exit.name} · ${g.extractAt >= 0 ? '撤离中' : '撤离点'}</em>`;
      else if (atBoat) {
        const action = g.boat.boarding ? '登船中' : g.boat.arrival > 0 ? '即将靠岸' : '已靠岸';
        center = `<em style="color:#7cf4d9">水上巴士 · ${action}</em>`;
      } else if (g.unlock > 0) center = '<em>天台金库 · 开启中</em>';
    }
    mission = g.open
      ? '金库已开 · 携带战利品撤离'
      : g.objective
        ? `可选 · ${g.powered ? '开柜' : '通电'}\u3000${g.objective.name}\u3000[M]`
        : 'N 导航撤离';
    if (g.boat.called) mission =
        g.boat.arrival > 0 ? `水上巴士\u3000${Math.ceil(g.boat.arrival)}s 后靠岸` : '客船已靠岸\u3000[M]';
    if (isBasement(p)) {
      const j = g.dig.site;
      const n = g.dig.cycles[j];
      mission =
        j < 0
          ? '地下街\u3000·\u3000M 查看出口和钻机'
          : `${mines[j].name}\u3000${
              n === 3
                ? '满载 · 按 E 回收'
                : g.dig.stopped
                  ? '离开范围 · 暂停'
                  : `${n + 1}/3\u3000${(7 - g.dig.seconds).toFixed(1)} s`
            }`;
    }
    if (hint) mission = hint;
    if (g.boat.boarding) mission = `留在甲板绿圈内 · 随身 ${p.bag} 矿石`;
    else if (atBoat) mission = g.boat.arrival > 0 ? '等船靠岸 · 警惕追兵' : '在甲板绿圈按 E 登船';
    else if (g.unlock > 0) mission = '留在警戒圈内 · 退到 6 米外会中断';
    else if (atExit) mission = `${g.extractAt >= 0 ? '留在绿圈内' : '已到绿圈'} · 随身 ${p.bag} 矿石`;
    else if (leaving) mission = '到绿圈按 E 撤离\u3000[N] 取消导航';
    if (g.roaming && !g.outing.role) {
      mission = strollLabel(g) || 'M 选择地标\u3000·\u3000P 隐藏界面';
      const wait = g.previewArrival === null ? 0 : g.previewArrival - g.time;
      const pier = wait > 0 && p.z > 145 && Math.abs(p.x) < 25;
      center = tactical.hint || (pier ? `水上巴士 · ${Math.ceil(wait)} 秒后靠岸` : '自由探索\u3000·\u3000不计时，不结算');
      if (g.deckVisit) {
        area = '柳江夜游';
        district = '水上巴士';
        mission = g.time - g.deckVisit.since < 7 ? (touch ? '滑动画面环视' : '鼠标环视　·　P 隐藏界面') : '';
        center = g.time - g.deckVisit.since >= tourSeconds ? '船已靠岸' : '';
      }
    }
    const rush = g.rushDoor;
    if (rush && !g.boat.boarding && !g.unlock && (atExit ? exit === rush : leaving === rush)) {
      mission = atExit
        ? `加急交货 · ${g.extractAt >= 0 ? '守住绿圈' : 'E 呼叫'} · 成功 +25 矿、1 合金`
        : '加急交货 · 带足 45 矿 · N 改为就近撤离';
    }
    if (g.express?.accepted && p.bag < 45 && !g.boat.boarding && !g.unlock && (leaving === g.express.door || exit === g.express.door)) {
      mission = `交货还差 ${45 - p.bag} 矿 · 当前仅普通撤离`;
    }
    if (g.scan > g.time) mission += `\u3000侦察 ${Math.ceil(g.scan - g.time)}s`;
  }
  if (g.outing.role) {
    mission = `和${names[g.outing.role]}的约会 · ${g.outing.bond === 'ride' ? '随行' : g.outing.slow ? '慢走' : '普通'}`;
    center = save.dates.includes(g.outing.role) ? '♥\u3000已留下共同回忆' : '一起体验一个项目，留下共同回忆';
  } else if (g.finale.active && p.z < -137 && p.y >= -0.2 && g.extractAt < 0 && !g.doorHere) {
    const f = g.finale;
    const wave = `<b class="wave">第 ${f.wave} / 3 轮\u3000${f.name}\u3000${f.wait > 0 ? `${Math.ceil(f.wait)} 秒后开战` : `余 ${f.left} 敌`}\u3000<span>援军 ${f.joined.length} 人</span></b>`;
    const leaving = Math.abs(p.x) > 53 || p.z < -215 || g.markedDoor;
    center = leaving ? tactical.hint || tactical.exitHint || 'N 导航撤离' : wave;
    mission = leaving ? `广场战 · 第 ${f.wave}/3 轮 · 余 ${f.left} 敌` : '人民广场 · 守到天亮';
  }
  if (g.roaming && hud.classList.contains('aboard') !== !!g.deckVisit) hud.classList.toggle('aboard', !!g.deckVisit);
  showText('area', area);
  showText('district', district);
  showText('mission', mission);
  show('center', center);
  if (center && center === tactical.hint) {
    const { turn } = tactical;
    if (Number.isFinite(turn)) {
      const arrow = $('center').querySelector('b')!;
      const rotation = `rotate(${turn}deg)`;
      if (arrow.style.transform !== rotation) arrow.style.transform = rotation;
    }
  }
  let jumpHint = '';
  if (p.jumping && p.act === 'idle') jumpHint = p.stamina >= plungeCost ? `右键 · 下落重击  -${plungeCost} 体力` : '体力不足 · 无法下砸';
  if (p.jumping && p.act === 'plunge') jumpHint = '下落重击';
  show('riding', g.outing.role ? dateHint(g) : pickups ? '' : jumpHint || routeHint(g) || rideHint(g));
  if (g.dream) {
    const d = g.dream;
    show(
      'quarry',
      `<div class="keyStatus"><span class="${g.boss ? 'lit' : ''}">电池</span><span class="${d.plug ? 'lit' : ''}">U 盘</span>${['S', 'U', 'I'].map((k, i) => `<b class="${d.switches[i] ? 'lit' : ''}">${k}</b>`).join('')}</div>${musicGoal(g) || (d.music.finish >= 0 && g.time - d.music.finish < 3) ? scoreStrip(d.music) : ''}`,
    );
  } else if (g.finale.active && p.z < -137 && p.y >= -0.2) {
    const chiefs = g.actors.filter(a => a.wave && a.chief && a.hp > 0 && a.act !== 'out');
    show('quarry', chiefs.map(a => `<b class="chiefBar">${a.chief}\u3000${Math.ceil(a.hp)}<i style="width:${(a.hp * 100) / a.max}%"></i></b>`).join(''));
  } else if (g.hunt) show('quarry', nameplate(g));
  else show('quarry', '');
  $('vignette').style.boxShadow = p.blink > 0 ? 'inset 0 0 120px #fb392d97' : p.hp < 40 ? 'inset 0 0 80px #b8121266' : '';
}
document.addEventListener('visibilitychange', () => {
  frames.reset();
  if (document.hidden) { pad?.clear(); house?.games.tv.suspend(); }
});
window.addEventListener('keydown', (e) => {
  if (!ready || e.defaultPrevented || e.isComposing) return;
  const k = e.code;
  // Holding Enter must not click through a newly opened dialog or confirm retirement.
  if (e.repeat && (k === 'Enter' || k === 'NumpadEnter')) {
    e.preventDefault();
    return;
  }
  if (living) {
    if (e.code.startsWith('Arrow')) e.preventDefault();
    if (!e.repeat) living.key(e.code);
    return;
  }
  if (pantry) {
    if (e.code === 'Escape') closePantry();
    else if (e.code === 'Enter' && !e.repeat && !(document.activeElement instanceof HTMLButtonElement)) closePantry(true);
    else pantry.key(e.code);
    if (e.code.startsWith('Arrow')) e.preventDefault();
    return;
  }
  if (fitting) {
    if (e.code === 'Escape') closeOutfitter();
    else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      e.preventDefault();
      fitting.turn(e.code === 'ArrowLeft' ? -0.2 : 0.2);
    }
    return;
  }
  if (g.mode === 'title' && document.getElementById('citySources')?.hasAttribute('open')) {
    if (e.code === 'F1') e.preventDefault();
    return;
  }
  if (press) {
    if (e.repeat) return;
    if (k === 'Escape') menu('raid');
    if (k === 'KeyE') document.getElementById('pullPlate')?.click();
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      const id = (press.index + (k === 'ArrowLeft' ? 2 : 1)) % 3;
      overlay.querySelector<HTMLButtonElement>(`[data-edition="${id}"]`)?.click();
    }
    return;
  }
  if (waiting && playing() && k !== 'Escape' && k !== 'AltLeft' && k !== 'AltRight') {
    if (k === 'Enter' || k === 'Tab' || k === 'Space') e.preventDefault();
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight'].includes(k)) g.keys.add(k);
    return;
  }
  if (studio) {
    if (e.repeat) return;
    if (k === 'Escape' || k === 'KeyB' || k === 'KeyF') menu('house');
    else if (k === 'KeyP') studio.action('take');
    return;
  }
  if (printIndex >= 0) {
    if (e.repeat) return;
    if (k === 'ArrowLeft' || k === 'ArrowRight')openPrint(printIndex + (k === 'ArrowRight' ? 1 : -1));
    if (k === 'Escape' || k === 'KeyB')menu('base');
    return;
  }
  if (invited) {
    if (e.repeat) return;
    if (k === 'Escape' || k === 'KeyB')backFromInvite();
    else if (k === 'Enter' && !(e.target instanceof HTMLButtonElement) && document.getElementById('takeWalk')) {
      e.preventDefault();
      document.querySelector<HTMLButtonElement>('[data-evening].wasInvited')?.click();
    } else if (/^Digit[0-9]$/.test(k))document.querySelectorAll<HTMLButtonElement>('[data-evening]')[(Number(k.slice(5)) || 10) - 1]?.click();
    return;
  }
  if (plan) {
    const result = plan.key(e);
    if (result)menu(result === 'apply' ? 'house' : 'base');
    return;
  }
  if (renovation) {
    if (e.repeat) return;
    if (k === 'Escape' || k === 'KeyB')menu('base');
    else if (k === 'ArrowLeft' || k === 'ArrowRight') {
      e.preventDefault();
      renovation.shift(k === 'ArrowLeft' ? -1 : 1);
      refreshDesign();
    }
    return;
  }
  if (g.mode === 'phone') {
    if (!e.repeat && (k === 'Escape' || k === 'KeyE')) menu('raid');
    return;
  }
  if (k === 'F1' && (g.mode === 'title' || g.mode === 'book')) {
    e.preventDefault();
    if (!e.repeat) menu(g.mode === 'book' ? 'title' : 'book');
    return;
  }
  if (g.mode === 'book') {
    if (k === 'Escape') menu('title');
    if (!e.repeat && /^Digit[1-6]$/.test(k)) {
      departTour(g, Number(k.slice(-1)) - 1);
      menu('raid');
    }
    return;
  }
  if (stagePreview) {
    if (e.repeat) return;
    if (k === 'Escape') menu('archive');
    else stagePreview.key(k);
    return;
  }
  if (g.mode === 'archive' && k !== 'Escape') {
    if (k === 'Enter' && (e.target as HTMLElement)?.id === 'routeInput') $('customStart').click();
    return;
  }
  if (k === 'Tab' && (playing() || g.mode === 'base' || g.mode === 'bag')) e.preventDefault();
  if (k === 'Space' && playing()) e.preventDefault();
  if (e.repeat) return;
  // Native controls own Enter. Only use the scene shortcut when no control has focus.
  if (k === 'Enter' && !playing() && e.target instanceof HTMLElement && e.target.matches('button, input, select, textarea, a[href]')) return;
  if (k === 'Enter' && g.mode === 'title') {
    e.preventDefault();
    if (document.body.hasAttribute('data-showroom')) {
      menu('house');
      return;
    }
    g.start();
    menu('raid');
    return;
  }
  if (g.mode === 'house' && (k === 'KeyB' || k === 'Escape' || k === 'Tab')) {
    if (house) house.decor.pick = -1;
    menu('base');
    return;
  }
  if (g.mode === 'base' && k === 'Enter') {
    e.preventDefault();
    menu('house');
    return;
  }
  if (g.mode === 'base' && (k === 'KeyB' || k === 'Escape' || k === 'Tab')) {
    menu('house');
    return;
  }
  if (g.mode === 'hunt' && dossier) {
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      e.preventDefault();
      dossier.select(dossier.cursor + (k === 'ArrowRight' ? 1 : -1));
      menu('hunt');
    }
    if (k === 'Enter' && !dossier.group) {
      e.preventDefault();
      $('accept').click();
    }
    if (k === 'Escape') menu(fromCollection ? 'archive' : 'title');
    return;
  }
  if (g.mode === 'archive' && k === 'Escape') {
    menu('title');
    return;
  }
  if (g.dream?.music.race) {
    if (g.mode === 'raid' && (k === 'KeyV' || k === 'Tab')) return;
    if (g.mode === 'result' && (k === 'KeyT' || k === 'Enter')) {
      $('octave').click();
      return;
    }
  }
  if (g.mode === 'raid' && g.outing.role && !waiting) {
    if (k === 'CapsLock') { g.outing.slow = !g.outing.slow; return; }
    if (!g.outing.site && (k === 'KeyF' || k === 'KeyR')) {
      dateGesture(g, k);
      return;
    }
  }
  if (g.mode === 'raid' && g.outing.site?.act === 'lap' && k === 'KeyF') {
    g.outing.restingHero = !g.outing.restingHero;
    g.outing.since = g.time;
    return;
  }
  if (g.mode === 'raid' && k === 'KeyE' && !waiting) {
    if (besidePress(g)) {
      menu('printRoom');
      return;
    }
    if (canCall(g)) {
      receiver.stop();
      reply = '';
      menu('phone');
      return;
    }
    if (outingUse(g, (role, pos) => {
      joinFinale(g, role, pos);
    })) return;
  }
  if (g.roaming && g.mode === 'raid') {
    if (g.outing.role && ['KeyM', 'KeyN', 'KeyH'].includes(k)) return;
    if (k === 'KeyP') {
      g.photo = !g.photo;
      hud.hidden = g.photo;
      $('marks').hidden = g.photo;
      return;
    }
    if (g.deckVisit && k === 'KeyM') return;
    if (k === 'KeyV' || k === 'Tab') return;
  }
  if (g.practice && g.mode === 'raid' && ['KeyV', 'Tab', 'KeyM'].includes(k)) return;
  if (k === 'KeyV') {
    if (g.mode === 'house' && !e.repeat) openOutfitter();
    else if (g.mode === 'raid' || g.mode === 'bag') menu('album');
    else if (g.mode === 'album') menu('raid');
    return;
  }
  if (g.mode === 'album' && /^Digit[123]$/.test(k)) {
    choose(Number(k.slice(-1)) - 1);
    return;
  }
  if (k === 'Escape') {
    if (g.mode === 'raid') menu('pause');
    else if (['map', 'bag', 'pause', 'album'].includes(g.mode)) menu('raid');
    else if (g.mode === 'base') menu('title');
    return;
  }
  if (k === 'KeyN' && g.mode === 'map' && !g.dream && !e.repeat) {
    g.navigateExit();
    tactical.reset();
    menu('map');
    return;
  }
  if ((k === 'KeyM' && g.mode !== 'house') || k === 'Tab') {
    const m = k === 'KeyM' ? 'map' : 'bag';
    if (g.mode === 'raid') menu(m);
    else if (g.mode === m) menu('raid');
    return;
  }
  if (!playing()) return;
  if (look.key(e)) return;
  g.keys.add(k);
  if (g.mode === 'house' && house) {
    if (k === 'KeyP' && house.decor.pick < 0) {
      shutter = 0;
      return;
    }
    const d = house.together.active;
    if (k === 'KeyF' && d && !d.onFoot && !Number.isFinite(d.end)) {
      changeActivity = 0;
      return;
    }
    if ((k === 'KeyE' && house.seats.panel) || (k === 'KeyM' && d?.plan.key === 'film' && !d.onFoot && !Number.isFinite(d.end))) {
      menu('base');
      living = new LivingMenu(overlay, house, () => menu('house'));
      return;
    }
    if (house.lounge.key(k) || house.together.key(k)) return;
    if (k === 'CapsLock' && !e.repeat && !house.spar?.manual && !house.player.riding) {
      house.slow = !house.slow;
      house.say(house.slow ? '慢走 · 按住 Shift 仍可快跑' : '普通步速');
      return;
    }
    if (house.player.riding) {
      if (k === 'KeyF') house.lifeKey(k);
      return;
    }
    if (house.finishKey(k)) return;
    if (house.spar?.manual) {
      if (k === 'KeyR') house.challenge();
      if (k === 'KeyJ' || k === 'Space') house.spar?.punch();
      return;
    }
    if (k === 'KeyU') {
      house.decor.pick = -1;
      desk.tab = 7;
      menu('base');
      return;
    }
    if (k === 'KeyR' && house.decor.pick < 0 && save.homeTech.spar && (house.companion || house.resident)) {
      if (!e.shiftKey) {
        house.challenge();
        return;
      }
      const partner = (house.companion || house.resident)!.actor.role;
      sparFromHome = true;
      practice(g, partner);
      menu('raid');
      return;
    }
    if (house.chores.key(k, e.repeat)) return;
    if (house.traversalKey(k)) return;
    if (k === 'KeyF' && !house.using && (house.companion || house.resident) && house.decor.pick < 0) {
      house.beginGesture();
      return;
    }
    if (k === 'KeyE' && house.canEat && !e.repeat) {
      menu('base');
      pantry = new Pantry(overlay, save, house);
      return;
    }
    if (house.lifeKey(k)) return;
    if (k === 'KeyR' && house.decor.pick >= 0) house.decor.turn = (house.decor.turn + 1) % 4;
    if (k === 'KeyX' && house.decor.pick < 0) house.say(house.decor.remove(house.player));
    if (k === 'KeyE') {
      const offer = !house.using && !house.holding && house.decor.pick < 0 && (house.companion || (!house.nearby && house.resident));
      if (offer) { invite(offer.actor.role, true); return; }
      const action = house.interact();
      if (action === 'bed') {
        dreamStart(g);
        menu('raid');
      } else if (action === 'door') {
        g.start();
        menu('raid');
      } else if (action === 'mine') sound.chime([379, 553], 0.13);
      else if (action) {
        desk.tab = action === 'staff' ? 1 : action === 'scout' ? 2 : 0;
        menu('base');
      }
    }
    return;
  }
  const returnToPier = g.deckVisit && k === 'KeyE';
  g.key(k);
  if (returnToPier && !g.deckVisit && g.save.cameraMotion) {
    $('vignette').animate?.([{ backgroundColor: '#0c2334' }, { backgroundColor: 'transparent' }], 405);
  }
  if ((g.mode as Mode) === 'result') menu('result');
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'KeyP' && shutter >= 0) {
    shutter = -1;
    if (house && g.mode === 'house' && house.decor.pick < 0 && !house.together.key('KeyP')) house.photo = true;
  }
  if (e.code === 'KeyF' && g.mode === 'raid' && g.outing.role) dateGesture(g, 'up');
  if (e.code === 'KeyT') house?.seats.cancel();
  if (e.code === 'KeyF' && g.mode === 'house') {
    if (changeActivity >= 0) {
      changeActivity = -1;
      house?.together.key('KeyF');
    } else house?.finishGesture();
  }
  if (e.code === 'KeyE') releaseRing(g);
  g.keys.delete(e.code);
  look?.key(e);
});
window.addEventListener('mousemove', (e) => {
  if (celebrating(g) && portrait && e.buttons === 1 && e.clientX > window.innerWidth * 0.52 && Math.abs(e.movementX) < 257) {
    portrait.facing -= e.movementX * 0.011;
    portrait.motion = -e.movementX * 0.155;
    return;
  }
  if (g.mode === 'hunt' && dossier && e.buttons === 1) {
    dossier.facing -= e.movementX * 0.012;
    dossier.movement = -e.movementX * 0.16;
    return;
  }
  look?.move(e);
});
window.addEventListener('wheel', (e) => {
  if (waiting) return;
  if (g.mode === 'house' && house) {
    if (house.decor.pick >= 0)house.decor.extend(e.deltaY);
    else house.together.zoom(e.deltaY);
  } else if (e.deltaY && g.mode === 'raid') g.cycle(Math.sign(e.deltaY));
});
window.addEventListener('mousedown', (e) => {
  if (!playing() || look.altHeld || waiting || (e.target instanceof Element && e.target.closest('#touchPad'))) return;
  if (!pad) look.capture();
  if (g.mode === 'house') {
    if (house?.spar?.manual) {
      if (e.button === 0) house.spar.punch();
      if (e.button === 2) g.keys.add('heavy');
      return;
    }
    if (e.button === 0 && house?.companion && house.holding) house.startThrow();
    else if (e.button === 0 && house?.using && house.games.game) house.lifeKey('Space');
    return;
  }
  const code = ['light', 'KeyQ', 'heavy'][e.button];
  if (!code) return;
  g.keys.add(code);
  g.key(code);
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 0 && g.mode === 'house') house?.releaseThrow();
  g.keys.delete(['light', 'KeyQ', 'heavy'][e.button]);
});
window.addEventListener('blur', () => {
  pad?.clear();
  shutter = -1;
  changeActivity = -1;
  house?.cancelThrow();
});
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement) house?.cancelThrow();
});
window.addEventListener('contextmenu', (e) => e.preventDefault());

function advance(dt: number) {
  if (!ready || waiting || (compact && v.renderer.getContext().isContextLost())) return;
  if (fitting) {
    if (g.mode === 'base') desk.tick(dt);
    fitting.render(dt);
    return;
  }
  if (stagePreview) {
    stagePreview.render(dt);
    return;
  }
  if (celebrating(g) && portrait) {
    portrait.draw(v.renderer, dt);
    return;
  }
  if (g.mode === 'hunt' && dossier) {
    dossier.render(v.renderer, dt);
    return;
  }
  if (g.mode === 'base') {
    desk.tick(dt);
    renovation?.render(dt);
    plan?.render(dt);
    studio?.render();
    return;
  }
  const before = g.mode;
  if (g.mode === 'house' && house) {
    const n = Math.max(1, Math.ceil(dt * 60));
    if (changeActivity >= 0) {
      const d = house.together.active;
      if (!d || d.onFoot || Number.isFinite(d.end) || !g.keys.has('KeyF')) changeActivity = -1;
      else {
        changeActivity += dt;
        if (changeActivity >= 0.36) {
          invite(d.worker.actor.role, true);
          return;
        }
      }
    }
    if (shutter >= 0) shutter += dt;
    if (shutter >= 0.34) {
      openStudio();
      return;
    }
    for (let i = 0; i < n; i++) house.tick(dt / n);
    homeSound.tick(house);
    house.render();
    house.lounge.showFeed($('homeHud'));
    const current = house.nearby;
    show('homePlace', `<small>柳州\u3000/\u30001207</small><br><b>${house.zone()}</b>`);
    show(
      'homeWallet',
      `<em>${save.bank}</em> 矿石\u3000${save.alloy} 合金\u3000<small>+${Math.round(rates(save)[1] * 60)} 矿 / 分</small>`,
    );
    const evening = house.together.active;
    $('homeHud').classList.toggle('together', !!evening || house.lounge.hasScreen);
    const caption = house.lounge.caption() || house.together.caption();
    hide('homeCaption', !caption);
    show('homeCaption', caption);
    const hintAction = house.lifeTip();
    const { atMirror } = house;
    const life = atMirror ? [hintAction, '<kbd>V</kbd> 换装'].filter(Boolean).join('\u3000') : hintAction;
    pad?.mirror(atMirror);
    const help =
      house.decor.pick >= 0
        ? house.decor.tip(house.player)
        : life || (current ? `<kbd>E</kbd> ${current.label}` : house.decor.tip(house.player));
    hide('homeHint', house.chores.active || house.decor.pick >= 0 || !!evening || house.player.riding || !!house.using || !!house.spar?.manual);
    const spare = house.resident && !life.includes('<kbd>T</kbd>') ? house.option() : undefined;
    const hint = house.companion
      ? (house.holding ? (house.throwPower > 0 ? '绿圈落地后使用设施 · 金圈自由落地' : '长按左键抛远 · 对准家具可直接安置') : house.slow ? 'CapsLock 恢复步速 · 走近家具松手即可安置' : 'CapsLock 慢走 · 走近家具松手即可安置')
      : house.resident
        ? (save.homeTech.spar ? 'R 切磋 · Shift+R 街战\u3000' : '') +
          (current ? `E ${current.label}` : 'E 相约') +
          (spare ? `\u3000T ${spare.label}` : '')
        : life && current
          ? `E ${current.label}`
          : `WASD ${house.slow ? "慢走" : "走动"}\u3000CapsLock ${house.slow ? "恢复步速" : "慢走"}\u3000${leapKeys(g)}\u3000B 管理`;
    show('homeHint', hint);
    if (!touch) $('homeTip').style.bottom = house.using || evening ? '3%' : '16%';
    hide('homeTip', evening ? !life : !help && house.ttl <= 0);
    show('homeTip', evening || atMirror ? life : !house.player.riding && !house.testRide && house.ttl > 0 && !house.companion && !house.finish?.hint() ? house.msg : help);
    return;
  }
  if (g.mode === 'raid') {
    const atSquare = g.finale.active;
    const n = Math.ceil(dt * 60);
    for (let i = 0; i < n; i++) g.tick(dt / n);
    if (!atSquare && g.finale.active && g.mode === 'raid' && missing(save.dates).length) {
      prepare(save.dates);
      return;
    }
    if (g.mode !== before) menu(g.mode);
    else {
      hudUpdate();
      sound.tick(g);
    }
  }
  if (!celebrating(g)) v.render(dt);
}
function frame(now: number) {
  const active = playing() || fitting || stagePreview || celebrating(g) || g.mode === 'base';
  const preview = g.mode === 'title' || g.mode === 'hunt';
  if (!document.hidden && !waiting && (active || preview)) {
    const dt = frames.step(now, active ? save.frameLimit : 20);
    if (dt !== null) advance(dt);
  } else {
    frames.reset();
  }
  pad?.sync(playing() && ready && !waiting);
  requestAnimationFrame(frame);
}
Object.assign(window, {
  render_game_to_text: () => JSON.stringify(
      {
        ready,
        loading: !ready || !!waiting,
        decoded: models.size,

        rosterSize: roster.length,
        appearance: looks[save.guise],
        mode: g.mode,
        house: house?.text(),
        invitation: invited?.role,
        photos: gallerySize(),
        renovation: renovation?.text(),
        floorPlan: plan?.text(),
        fanPreview: stagePreview?.text(),
        fitting: fitting?.text(),
        pantry: pantry && { atHome: pantry.eating, choice: pantry.choice, hot: pantry.hot },
        provision: recovery(g),
        benefits: g.benefits,
        held: g.held,
        reserve: g.reserve,
        newWeapons: g.discovered,
        studio: studio?.text(),
        buff: g.buff,
        scan: g.scan,
        seed: g.seed,
        ticket: g.ticket,
        tour: g.tour,
        roaming: g.roaming,
        photo: g.photo,
        stepNo: g.stepNo,
        daily: g.daily,
        boat: g.boat,
        weather: g.weather,
        quality: detail(save.quality),
        frameLimit: save.frameLimit,
        touch,
        recoveryGraphics,
        graphics: compact ? 'compact' : 'standard',
        power: g.power,
        focus: g.focus,
        pathLength: !g.dream && !g.practice && g.focus ? tactical.route.length : 0,
        hiddenLanternParts: g.dream ? 0 : v?.concealed,
        landing:
          g.mode === 'raid' && v?.landing.visible
            ? {
                x: v.landing.position.x,
                y: v.landing.position.y,
                z: v.landing.position.z,
                range: v.landing.scale.x,
                color: v.landing.material.color.getHexString(),
              }
            : null,
        arrows: v?.trail.mesh.visible ? v.trail.mesh.count : 0,
        powered: g.powered,
        vault: g.open,
        unlock: g.unlock,
        zip: g.zip,
        mobility: g.mob,
        practice: g.practice,
        hunt: g.hunt,
        dream: g.dream,
        objective: g.dream ? dreamGoal(g) : g.objective,
        goal: g.dream ? objectiveText(g) : null,
        time: g.time,
        intel: g.intel,
        axes: 'm, east +x south +z up +y, yaw 0 north clockwise',
        yaw: g.yaw,
        pitch: g.pitch,
        lock: g.lock,
        dig: g.dig,
        post: g.post,
        help: g.help,
        bursts: g.bursts,
        parcel: g.parcel,
        bonus: g.bonus,
        album: g.album,
        choices: choices(g),
        art: arts[g.player.weapon],
        slot: g.slot,
        spare: g.spare,
        player: { ...g.player, altitude: altitude(g.player) },
        captive: g.captive,
        passengers: g.passengers,
        handsFull: g.handsFull,
        recovery: g.recovery,
        downChoice: downed(g).down?.role || null,
        celebrating: celebrating(g),
        stores,
        visited: g.visited,
        tasted: g.tasted,
        hoops: g.hoops,
        doors: g.doors,
        extract: g.extract,
        prompt: g.prompt(),
        date: g.outing.role,
        dates: save.dates,
        called: g.called,
        finale: g.finale,
        dispatch: g.dispatch,
        clears: save.clears,
        actors: g.actors.slice(1).map((a) => ({
          name: title(a),
          role: a.role,
          phase: a.phase,
          breed: a.breed,
          fan: a.fan,
          wild: a.wild,
          model: a.fan ?? appearance(a),
          weapon: a.weapon,
          cargo: a.cargo,
          mission: a.fan ? title(a) : a.wild ? wildlife[a.wild].name : agendas[a.role],
          tech: a.tech,
          x: a.x,
          y: a.y,
          z: a.z,
          hp: a.hp,
          act: a.act,
          elapsed: a.elapsed,
          target: a.target,
          bag: a.bag,
        })),
        loot: g.loot.filter((l) => !l.taken),
        save,
        reason: g.reason,
        locked: look?.locked ?? false,
        mouse: look?.status(),
      },
      (_, value) => (typeof value === 'number' ? Math.round(value * 100) / 100 : value),
    ),
  advanceTime: async (ms: number) => {
    if (waiting) await waiting;
    advance(ms / 1000);
    passage.settle();
    frames.reset(performance.now());
  },
});
// Bake one species per idle slice. All puppets share its fixed geometry,
// while their skeletons, animation clocks and materials stay independent.
function warmFans() {
  if (compact || typeof requestIdleCallback !== 'function') return;
  let i = 0;
  const warm = (idle: IdleDeadline) => {
    if (g.mode !== 'title' || waiting || document.hidden) return;
    if (idle.timeRemaining() >= 8) fanSkin(species[i++]);
    if (i < species.length) requestIdleCallback(warm);
  };
  requestIdleCallback(warm);
}
// WebKit may discard a canvas while the browser is in the background.
// Keep the save and simulation intact. Three rebuilds its own GL resources.
function guardGraphics() {
  const canvas = v.renderer.domElement;
  const curtain = document.createElement('div');
  curtain.id = 'graphicsLost';
  curtain.hidden = true;
  curtain.setAttribute('role', 'alert');
  const hint = document.createElement('b');
  const retry = document.createElement('button');
  retry.textContent = '重新载入页面';
  retry.onclick = () => window.location.reload();
  curtain.append(hint, retry);
  document.body.appendChild(curtain);
  let delayed = 0;
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    if (ready && playing()) menu(g.mode === 'house' ? 'base' : 'pause');
    hint.textContent = g.deploying ? '正在恢复画面，尚未扣除补给' : '画面暂时中断，正在恢复';
    curtain.hidden = false;
    retry.hidden = true;
    window.clearTimeout(delayed);
    delayed = window.setTimeout(() => {
      retry.hidden = false;
    }, 5000);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    window.clearTimeout(delayed);
    curtain.hidden = true;
    watchEntry(false);
    v.resize();
    frames.reset(performance.now());
  });
}

async function boot() {
  passage.open('title', g);
  await afterPaint();
  v = new View(g);
  if (compact) guardGraphics();
  await v.buildStreet();
  look = new Look(
    g,
    () => v.renderer.domElement,
    () => menu(g.mode === 'house' ? 'base' : 'pause'),
  );
  if (touch) {
    pad = new TouchControls(g, look, v.renderer.domElement, (code) => {
      if (code === 'throw') house?.cancelThrow();
      if (code === 'KeyT') house?.seats.cancel();
      if (code === 'KeyE') g.hoops.since = -1;
      if (code === 'KeyF') {
        changeActivity = -1;
        g.outing.pressed = -1;
      }
    });
  }
  const starters: Role[] = compact || external('cookie') ? ['cookie'] : ['cookie', 'imp', ...original];
  await Promise.all([
    load((n) => {
      passage.stage(`干员就位\u3000${n} / ${starters.length}`);
      $('progress').textContent = `干员就位 ${n} / ${starters.length}`;
    }, starters),
    compact ? v.night.prime(v.camera, g) : v.prepareFrame(() => true),
  ]);
  passage.stage('点亮街灯');
  await afterPaint();
  ready = true;
  menu('title');
  advance(0);
  passage.close(true);
  requestAnimationFrame(frame);
  warmFans();
}
boot().catch((e) => {
  passage.close();
  console.error(e);
  // The first title render replaces #progress. Keep a usable retry button
  // even if the renderer fails after that replacement.
  ready = false;
  const section = document.createElement('section');
  const message = document.createElement('p');
  message.id = 'progress';
  message.setAttribute('role', 'alert');
  message.textContent = `载入失败，请确认浏览器支持 WebGL 2，关闭其他标签页后重试。${String(e)}`;
  const reload = document.createElement('button');
  reload.textContent = '重新载入页面';
  reload.onclick = () => window.location.reload();
  section.append(message, reload);
  overlay.hidden = false;
  overlay.replaceChildren(section);
});
