import { Session, priorRoom, recoveryKey } from './session';
import { foodCargo } from './supper';
import { Profile, qualityNames } from './profile';
import { Soundscape } from './audio';
import { Hands } from './controls';
import { Panels, showIdentity, showTitle, inviteFromAddress } from './panels';
import { Lens } from './world';
import { Display, safeArea } from './screen';
import { toast, Journal, pickupAt } from './hud';
import { inktips, feathers, palette, clean, calls, callSigns, Notice, step, idle, Hiker, count, prices } from './walk';
import { distance, region, clamp, ground, shelters } from './island';
import { serving, preferences, throwPower } from './things';
import { dropSpot } from './drift';
import { byId, icon, put } from './icons';

function start() {
  for (const i of document.querySelectorAll<HTMLElement>('[data-icon]')) {
    i.innerHTML = icon(i.dataset.icon || 'plus');
  }
  const profile = new Profile();
  const display = new Display(profile);
  const lens = new Lens();
  const audio = new Soundscape();
  const s = new Session(notify, change);
  const journal = new Journal(s, profile, lens);
  const panels = new Panels(s, profile, () => {
    hands.mouse.suspend();
    hands.clear();
  });
  const typing = byId('typing') as HTMLFormElement;
  const entry = byId('say') as HTMLInputElement;
  const active = () => s.playing && s.status !== 'offline' && !panels.page && typing.hidden && !lost;
  const tray = byId('paintTray');
  const hands = new Hands(
    lens,
    command,
    active,
    () => audio.unlock(),
    (x, y) => {
      if (!panels.page && display.overBird(x, y)) {
        panels.open('identity');
      } else {
        display.pose();
      }
    },
  );
  let lost = false;
  let picture = '';
  let horn = false;
  let hero = '';
  let then = performance.now();
  let debt = 0;
  let newRoom = false;
  let checkAt = -1;
  function apply() {
    hands.speed = profile.sensitivity;
    hands.mouse.enabled = profile.freeLook;
    document.body.classList.toggle('free-look', profile.freeLook);
    hands.invert = profile.invert ? -1 : 1;
    audio.volume = profile.volume;
    audio.songs = profile.songs;
    audio.setMute(profile.quiet);
    document.body.classList.toggle('touch', profile.touch);
    document.body.classList.toggle('less', profile.less);
    document.body.classList.toggle('immersive', !profile.tips);
    put(byId('sound'), icon(audio.off ? 'mute' : 'sound'));
    byId('sound').title = audio.off ? '打开声音' : '静音';
  }
  function screen(play: boolean) {
    document.body.dataset.screen = play ? 'play' : 'title';
    byId('title').hidden = play;
    byId('hud').hidden = !play;
    byId('camera').hidden = !play;
    byId('eye').hidden = !play;
    put(byId('menu'), icon('menu'));
    byId('menu').title = '菜单';
    if (!play) {
      showTitle(profile);
    }
    apply();
  }
  function hideChat() {
    entry.blur();
    entry.value = '';
    typing.hidden = true;
    document.body.classList.remove('writing');
    hands.clear();
  }
  function showChat(loud = false) {
    if (!active()) {
      return;
    }
    if (loud && (!s.leader || s.me.hand?.item !== 'horn')) {
      toast(s.leader ? '先拿一只扩音器' : '只有领队可以向全队喊话', true);
      return;
    }
    if (!loud && s.t.quiet && !s.leader) {
      toast('现在只有领队能发言');
      return;
    }
    if (SUMMIT_BOX) {
      panels.open(loud ? 'shout' : 'calls');
      return;
    }
    horn = loud;
    hands.mouse.suspend();
    hands.clear();
    document.body.classList.add('writing');
    typing.hidden = false;
    entry.placeholder = loud
      ? '向整个队伍喊话…'
      : !s.remote
        ? '写一句话，留在头顶…'
        : s.me.hand?.item === 'radio'
          ? '附近和拿对讲机的朋友能看到…'
          : '附近 29 米能看到…';
    entry.focus({ preventScroll: true });
  }
  function notify(n: Notice) {
    const q = s.players.find((v) => v.id === n.who);
    if (n.kind === 'say' && q && q !== s.me && q.id !== s.host && !profile.chat) {
      return;
    }
    const audible =
      !q ||
      q === s.me ||
      distance(q.body, s.me.body) < 29 ||
      ['light', 'horn', 'flare', 'say', 'festival'].includes(n.kind);
    if (audible) {
      audio.react(n);
    }
    if (n.kind === 'find') remember();
    journal.message(n);
  }
  function remember(leaving = false) {
    if (!s.playing) {
      return;
    }
    const unlocked = profile.record(s.t, s.me, leaving);
    if (unlocked) {
      if (profile.tips) toast(`新造型 · ${unlocked}`);
    }
  }
  function change(k: string) {
    if (k === 'dial') {
      panels.close();
      panels.open('dial');
      return;
    }
    if (k === 'began' || k === 'back' || k === 'new') {
      if (k === 'began') profile.continuing(s.t, s.me);
      panels.close();
      hideChat();
      lens.reset(s.me.body.facing);
      journal.reset();
      display.prepare();
      hero = s.host;
      checkAt = -1;
      debt = 0;
      screen(true);
      if (k === 'began' && s.remote && profile.freeColor) {
        profile.wing = s.me.wing;
        profile.down = s.me.down;
        if (SUMMIT_BOX || callSigns.includes(profile.name)) {
          profile.name = s.me.name;
        }
        profile.applyColor(s.me.color);
      }
      if (k === 'began' && newRoom && s.remote && s.leader) {
        panels.open('team');
      }
      if (k === 'back') {
        toast('已回到队伍');
      }
      if (
        profile.tips &&
        k === 'began' &&
        s.remote &&
        !s.leader &&
        s.captain &&
        distance(s.captain.body, s.me.body) > 29
      ) {
        toast('领队已经出发。左上角可以跟队。', false, 4800);
      }
      hands.mouse.sync();
      then = performance.now();
      return;
    }
    if (k === 'saved') {
      panels.refreshSave();
      return;
    }
    if (k === 'roster') {
      panels.refresh();
      if (hero !== s.host) {
        hero = s.host;
        if (panels.page === 'team') {
          panels.open('team', true);
        }
      }
      return;
    }
    if (k === 'warp') {
      lens.reset(s.me.body.facing);
      hands.clear();
      return;
    }
    if (k === 'retry') {
      hands.mouse.suspend();
      hands.clear();
      toast('正在重连，先为你留着位置');
      return;
    }
    if (k === 'title') {
      hands.mouse.suspend();
      panels.close();
      hideChat();
      journal.reset();
      screen(false);
      newRoom = false;
      if (SUMMIT_ONLINE && inviteFromAddress()) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    }
  }
  function connect(code = '', token = '', long: boolean | 'open' = true, resume = '') {
    if (!SUMMIT_ONLINE) {
      return;
    }
    panels.nic = 0;
    newRoom = !code;
    s.join(profile, code, token, long, resume);
  }
  function enterRoom() {
    const field = byId('code') as HTMLInputElement;
    const c = field.value.trim();
    if (!/^\d{6}$/.test(c)) {
      toast('房间号是六位数字', true);
      return;
    }
    connect(c);
  }
  function tool() {
    if (!active()) {
      return;
    }
    const h = s.me.hand;
    if (!h) {
      if (profile.tips) toast('现在空着手');
      return;
    }
    const kind = h.item;
    if (serving.includes(kind)) {
      // Beside an unsatisfied table both buttons have the same effect.
      const target = s.nearby();
      if (target && s.acceptsHand(target)) s.act('use', target.index, target.kind);
      else s.act('eat');
      return;
    }
    if (kind === 'flare') {
      s.act('flare');
    }
    if (kind === 'horn') {
      showChat(true);
    }
    if (kind === 'radio') {
      showChat();
    }
    if (kind === 'lens') {
      lens.scope = !lens.scope;
    }
    if (kind === 'map' && !s.me.body.ride && !s.me.body.fly) {
      lens.cinematic = -1;
      lens.reading = !lens.reading;
    }
    if (kind === 'cloud') {
      s.act('puff', lens.yaw);
    }
    if (kind === 'stone') s.act('discard', lens.yaw);
    if (kind === 'egg' || kind === 'ember' || foodCargo(kind)) {
      const o = s.nearby();
      if (o?.kind === 'wild' && s.acceptsHand(o)) s.act('use', o.index, o.kind);
      else if (kind === 'egg') s.act('discard', lens.yaw);
    }
    if (kind === 'pearl' || kind === 'cone') {
      s.act('discard', lens.yaw, '', throwPower(hands.takeCharge()));
    }
    if (kind === 'snout') {
      s.act('oink', 0, '', lens.yaw);
    }
  }
  const maximize = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else {
        toast('这个浏览器可以通过添加到主屏幕全屏游玩');
      }
    } catch {
      toast('当前页面不允许全屏', true);
    }
  };
  const copy = async () => {
    if (SUMMIT_BOX) {
      return;
    }
    const field = byId('inviteLink') as HTMLInputElement;
    if (!field) {
      return;
    }
    const text = field.value;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      field.focus();
      field.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
    }
    toast(ok ? '邀请链接已复制' : '长按下方链接复制', !ok);
  };
  const saveName = () => {
    const input = byId('nick') as HTMLInputElement;
    if (!SUMMIT_BOX && input) {
      const name = clean(input.value, 10);
      if (name) {
        profile.name = name;
      }
    }
    profile.save();
    showIdentity(profile);
  };
  const close = () => {
    if (panels.page === 'dial') {
      s.leave();
      return;
    }
    if (panels.page === 'identity') {
      saveName();
    }
    if (panels.page === 'photo') {
      picture = '';
    }
    panels.close();
    hands.clear();
    then = performance.now();
  };
  const photograph = (portrait = false, seaside = false) => {
    if (!s.playing) {
      return;
    }
    picture = display.snap(s, lens, portrait, seaside);
    panels.open('photo', true);
    const img = new Image();
    img.className = 'postcard';
    img.alt = seaside ? '海边开饭 · 一起指着大海' : `山顶见 · ${region(s.me.body.z)}`;
    img.src = picture;
    byId('capture').appendChild(img);
    const pick = portrait ? 'portrait' : 'againPhoto';
    byId('inside').querySelector(`[data-do="${pick}"]`)?.classList.add('chosen');
  };
  const toggle = (key: 'less' | 'songs' | 'tags' | 'tips' | 'invert' | 'freeLook' | 'chat' | 'touch') => {
    profile[key] = !profile[key];
    if (key === 'tips' && !profile.tips) byId('toast').hidden = true;
    apply();
    profile.save();
    panels.open('gear', true);
  };
  function command(raw: string, amount = 0) {
    const [cmd, id] = raw.split('.');
    const i = Number(id);
    if (cmd === 'turn') {
      display.turn(amount);
      return;
    }
    if (cmd !== 'part') {
      tray.classList.remove('expanded');
    }
    if (cmd === 'escape') {
      if (!typing.hidden) {
        hideChat();
      } else if (panels.page) {
        close();
      } else if (lens.reading) {
        lens.reading = false;
      } else if (lens.scope) {
        lens.scope = false;
      } else if (s.playing && lens.cinematic >= 0) {
        lens.cinematic = -1;
      } else {
        panels.open('menu');
      }
      return;
    }
    switch (cmd) {
      case 'back':
        if (panels.page === 'identity') {
          saveName();
        }
        panels.back();
        break;
      case 'close':
        close();
        break;
      case 'cancel':
        s.leave();
        break;
      case 'solo':
      case 'host':
        if (!s.playing) panels.open(`routes.${cmd}`);
        break;
      case 'startWalk':
      case 'startTeam':
        if (!s.playing) {
          if (cmd === 'startWalk') s.solo(profile, i === 2 ? 'open' : !!i);
          else connect('', '', i === 2 ? 'open' : !!i);
        }
        break;
      case 'continue': {
        const record = panels.history[i];
        if (!s.playing && record) {
          if (record.remote) connect('', '', record.day >= 0, record.id);
          else s.solo(profile, record.day >= 0, record.id);
        }
        break;
      }
      case 'seal':
        panels.inspectStamp(i);
        break;
      case 'checkpoint':
        s.save();
        break;
      case 'job':
        s.act('job', i, raw.split('.')[2]);
        panels.back();
        break;
      case 'split':
        if (s.leader && s.remote) s.act('split');
        break;
      case 'depart':
        s.act('depart');
        break;
      case 'invite':
        if (inviteFromAddress()) {
          connect(inviteFromAddress());
        }
        break;
      case 'resume': {
        const r = priorRoom();
        if (r) {
          connect(r.code, r.token);
        } else {
          showTitle(profile);
          toast('席位已过期，重新输入房号试试');
        }
        break;
      }
      case 'forget':
      case 'other':
        if (!SUMMIT_BOX) {
          window.history.replaceState(null, '', window.location.pathname);
        }
        if (cmd === 'forget') {
          const prior = priorRoom();
          if (prior) {
            try {
              sessionStorage.removeItem(recoveryKey);
            } catch {
              /* optional */
            }
          }
        }
        showTitle(profile);
        break;
      case 'quit':
        remember(true);
        s.leave();
        break;
      case 'full':
        maximize();
        break;
      case 'sound':
        if (!profile.volume) {
          profile.volume = 0.74;
        } else {
          profile.quiet = !profile.quiet;
        }
        apply();
        if (!audio.off) {
          audio.unlock();
          audio.button();
        }
        profile.save();
        break;
      case 'reverse':
        display.turn(Math.PI);
        break;
      case 'part':
        if (!s.playing && !panels.page) {
          const expand = tray.dataset.part !== id || !tray.classList.contains('expanded');
          tray.dataset.part = id;
          tray.classList.toggle('expanded', expand);
          showIdentity(profile);
        }
        break;
      case 'defaultDye':
      case 'shuffle':
      case 'wing':
      case 'down': {
        if (s.playing) {
          return;
        }
        profile.freeColor = false;
        if (cmd === 'wing' && inktips[i]) {
          profile.wing = i;
        }
        if (cmd === 'down' && feathers[i]) {
          profile.down = i;
        }
        if (cmd === 'shuffle' || cmd === 'defaultDye') {
          const pick = (length: number) => (cmd === 'shuffle' ? Math.floor(Math.random() * length) : 0);
          profile.wing = pick(inktips.length);
          profile.down = pick(feathers.length);
          saveName();
          profile.applyColor(pick(palette.length));
          showIdentity(profile);
        } else {
          saveName();
        }
        if (panels.page === 'identity') {
          panels.open('identity', true);
        }
        display.pose();
        break;
      }
      case 'alias':
        if (SUMMIT_BOX && panels.page === 'identity') {
          profile.name = callSigns[(callSigns.indexOf(profile.name) + 1) % callSigns.length];
          saveName();
          panels.open('identity', true);
        }
        break;
      case 'digit':
      case 'erase': {
        if (!SUMMIT_BOX || panels.page !== 'join') {
          return;
        }
        const code = byId('code') as HTMLInputElement;
        code.value = cmd === 'erase' ? code.value.slice(0, -1) : (code.value + id).slice(0, 6);
        byId('digits').textContent = code.value.padEnd(6, '·');
        break;
      }
      case 'swatch':
        if (panels.page === 'identity') {
          saveName();
        }
        profile.applyColor(i);
        showIdentity(profile);
        if (panels.page === 'identity') {
          panels.open('identity', true);
        }
        display.pose();
        break;
      case 'hat':
        if (!profile.open(i)) {
          toast(`再盖 ${prices[i] - count(profile.stamps)} 枚不同的纪念戳就能戴上`);
          return;
        }
        profile.hat = i;
        saveName();
        panels.open('identity', true);
        display.pose();
        break;
      case 'save':
        saveName();
        close();
        display.pose();
        break;
      case 'quality':
        profile.quality = i;
        profile.save();
        display.preset();
        panels.open('gear', true);
        break;
      case 'freeLook':
      case 'invert':
      case 'touch':
      case 'tips':
      case 'tags':
        toggle(cmd);
        break;
      case 'chatView':
        toggle('chat');
        break;
      case 'motion':
        toggle('less');
        break;
      case 'music':
        toggle('songs');
        break;
      case 'quiet':
      case 'lock':
        s.act(cmd);
        break;
      case 'lead':
      case 'boot':
        s.act(cmd, 0, id);
        panels.back();
        break;
      case 'copy':
        if (!SUMMIT_BOX) {
          copy();
        }
        break;
      case 'again':
        close();
        remember(true);
        s.act('again');
        break;
      case 'eye':
        close();
        lens.reading = false;
        lens.scope = false;
        lens.first = !lens.first;
        lens.pitch = 0.265;
        break;
      case 'photo':
      case 'againPhoto':
        photograph();
        break;
      case 'portrait':
        photograph(true);
        break;
      case 'download': {
        if (SUMMIT_BOX || !picture) {
          return;
        }
        const a = document.createElement('a');
        a.href = picture;
        a.download = `山顶见-${region(s.me.body.z)}-${Date.now()}.jpg`;
        a.click();
        break;
      }
      case 'follow':
        if (s.leader || !s.remote) {
          toast('队员可以跟随领队');
          break;
        }
        close();
        s.follow(!s.following);
        if (profile.tips) toast(s.following ? '跟队中，移动可恢复自由行走' : '自由散步');
        break;
      case 'warp':
        if (s.me.hand) {
          toast('赶路前先放下手里的东西', true);
          break;
        }
        close();
        s.follow(false);
        s.act('warp', i);
        break;
      case 'quick':
        if (!typing.hidden) {
          hideChat();
          panels.open(horn ? 'shout' : 'calls');
        }
        break;
      case 'call': {
        if (!calls[i] || (panels.page !== 'calls' && panels.page !== 'shout')) {
          return;
        }
        const loud = panels.page === 'shout';
        close();
        s.act(loud ? 'horn' : 'chat', 0, calls[i]);
        break;
      }
      case 'chat':
        showChat();
        break;
      case 'horn':
        showChat(true);
        break;
      case 'hideChat':
        hideChat();
        break;
      case 'perch':
        close();
        s.follow(false);
        s.act('perch');
        break;
      case 'mood':
      case 'point':
      case 'wave':
        close();
        lens.reading = false;
        s.act('mood', cmd === 'mood' ? i : cmd === 'point' ? 4 : 0, '', lens.yaw);
        break;
      case 'use': {
        if (!active()) {
          return;
        }
        if (lens.reading) {
          lens.reading = false;
          break;
        }
        const o = s.nearby();
        if (o && s.gatedLight(o) && !profile.tips) break;
        if (s.me.hand && pickupAt(o)) {
          journal.handsFull();
          break;
        }
        if (o?.kind === 'perch') {
          s.follow(false);
          s.act('perch', 0, o.base);
          break;
        }
        if (o?.kind === 'wild' && o.icon === 'camera') {
          photograph(true, true);
          break;
        }
        if (o?.kind === 'wild' && o.icon === 'tent') {
          s.follow(false);
          if (s.t.trek?.day === 7) s.act('mood', 1, '', lens.yaw);
          else panels.open('campfire');
          if (s.leader) s.save();
          break;
        }
        if (o) {
          s.act('use', o.index, o.kind, lens.yaw);
        } else if (profile.tips) {
          toast('再靠近一点');
        }
        break;
      }
      case 'flare':
        s.act('flare');
        break;
      case 'tool':
        tool();
        break;
      case 'give': {
        const give = byId('give');
        if (s.remote && s.me.hand && !give.hidden && give.dataset.to) {
          s.act('pass', lens.yaw, give.dataset.to);
        } else if (profile.tips) {
          toast('靠近空手的朋友，朝对方看');
        }
        break;
      }
      case 'discard':
        if (s.me.hand) {
          lens.reading = false;
          s.act('discard', lens.yaw, '', Math.max(0, amount));
        }
        break;
      case 'look':
        lens.reset(s.me.body.facing);
        break;
      default:
        panels.open(raw);
        break;
    }
  }

  document.addEventListener('pointerdown', (e) => {
    if (e.target instanceof Element && !tray.contains(e.target)) {
      tray.classList.remove('expanded');
    }
  });
  document.addEventListener('click', (e) => {
    const { target } = e;
    if (!(target instanceof Element)) {
      return;
    }
    if (target === byId('overlay')) {
      close();
      return;
    }
    const node = target.closest<HTMLElement>('[data-do]');
    if (!node) {
      return;
    }
    if (node.dataset.do !== 'sound') {
      audio.button();
    }
    command(node.dataset.do || '');
  });
  if (SUMMIT_BOX && SUMMIT_ONLINE) {
    document.addEventListener('keydown', (e) => {
      if (panels.page !== 'join' || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) {
        return;
      }
      if (/^\d$/.test(e.key)) {
        command(`digit.${e.key}`);
      } else if (e.key === 'Backspace') {
        command('erase');
      } else if (e.key === 'Enter') {
        enterRoom();
      } else {
        return;
      }
      e.preventDefault();
    });
  }
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    if (!(f instanceof HTMLFormElement)) {
      return;
    }
    if (f.id === 'saveName') {
      command('save');
    }
    if (f.id === 'enterCode') {
      enterRoom();
    }
    if (!SUMMIT_BOX && f === typing) {
      if (entry.value.trim()) {
        s.act(horn ? 'horn' : 'chat', 0, entry.value);
      }
      hideChat();
    }
  });
  document.addEventListener('input', (e) => {
    const input = e.target;
    if (input instanceof HTMLSelectElement && input.id === 'ip') {
      panels.nic = input.selectedIndex;
      panels.open('team', true);
    }
    if (!(input instanceof HTMLInputElement)) {
      return;
    }
    if (input.id === 'code') {
      input.value = input.value.replace(/\D/g, '').slice(0, 6);
    }
    if (input.id === 'volume' || input.id === 'sensitivity') {
      profile[input.id] = Number(input.value) / 100;
      if (input.id === 'volume') {
        profile.quiet = false;
        audio.unlock();
      }
      byId(`${input.id}-value`).textContent = `${input.value}%`;
      apply();
      profile.save();
    }
  });
  const canvas = byId('landscape');
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    hands.mouse.suspend();
    hands.clear();
    byId('loading').textContent = '正在恢复画面';
    byId('curtain').hidden = false;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    display.preset();
    then = performance.now();
    byId('curtain').hidden = true;
  });
  window.addEventListener('resize', () => display.size());
  document.addEventListener('visibilitychange', () => {
    audio.asleep(document.hidden);
    then = performance.now();
    if (document.hidden) {
      remember(true);
      s.save();
    }
  });
  window.addEventListener('pagehide', () => {
    remember(true);
    if (s.status === 'solo') s.save();
  });
  window.visualViewport?.addEventListener('resize', () => {
    const visual = window.visualViewport;
    const h = visual ? window.innerHeight - visual.height - visual.offsetTop : 0;
    typing.style.bottom = h > 80 ? `${h + 8}px` : '';
  });
  function simulate() {
    if (s.playing && !(s.status === 'solo' && panels.page)) {
      const input = active() ? hands.sample(lens.yaw) : idle();
      if (input[0] || input[1] || input[2]) {
        lens.cinematic = -1;
      }
      s.advance(input);
      if (lens.cinematic >= 0 && s.t.elapsed - lens.cinematic > 10.7) {
        lens.cinematic = -1;
      }
      if (s.t.elapsed >= checkAt) {
        checkAt = s.t.elapsed + 0.32;
        remember();
      }
    }
  }
  let rate = 0;
  // Menus and typing release the cursor. Resume in the same activation
  // as the button click / Enter, including within a permitted iframe.
  for (const event of ['click', 'submit', 'keydown'] as const) {
    window.addEventListener(event, () => hands.mouse.sync());
  }
  function render(dt: number) {
    hands.mouse.sync();
    if (lost) {
      return;
    }
    const now = performance.now();
    const msg = byId('toast');
    if (!msg.hidden && now > Number(msg.dataset.end)) {
      msg.hidden = true;
    }
    if (s.playing) {
      const pause = s.status === 'solo' && !!panels.page;
      const project = display.world(s, lens, pause ? 0 : dt, hands.power);
      journal.draw(project, hands.power);
      audio.play(s.t, s.me);
    } else {
      display.menu(dt, panels.page === 'identity');
      audio.play(undefined, undefined);
    }
    if (panels.page === 'gear' && now > rate) {
      const el = byId('rate');
      const { width, height, quality, fps } = display.info;
      if (el) {
        el.textContent = `${qualityNames[quality + 1]} · ${width} × ${height}${fps ? ` · ${fps} 帧/秒` : ''}`;
      }
      rate = now + 480;
    }
  }
  function frame(startTime: number) {
    if (!document.hidden && !lost) {
      const elapsed = Math.max(0, (startTime - then) / 1000);
      then = startTime;
      const dt = clamp(elapsed, 0, 0.235);
      if (!panels.page) {
        display.performance(Math.min(elapsed, 0.8), s.playing);
      }
      debt += dt;
      while (debt >= step) {
        simulate();
        debt -= step;
      }
      render(dt);
    } else {
      then = startTime;
    }
    requestAnimationFrame(frame);
  }
  function state() {
    const rounded = (v: number) => Math.round(v * 100) / 100;
    const who = (q: Hiker) => ({
      id: q.id,
      name: q.name,
      color: q.color,
      wing: q.wing,
      down: q.down,
      hat: q.hat,
      here: q.here,
      host: s.host === q.id,
      x: rounded(q.body.x),
      z: rounded(q.body.z),
      y: rounded(q.body.y),
      facing: rounded(q.body.facing),
      holding: q.hand,
      mood: q.until > s.t.elapsed ? q.mood : -1,
      ride: q.body.ride,
      seat: q.body.vehicle,
      air: q.body.air,
      distance: rounded(q.body.travel),
      gliding: q.body.fly,
      ate: q.ate,
      job: q.job,
      rush: rounded(Math.max(q.body.rush - s.t.elapsed, 0)),
    });
    const { t, me } = s;
    const text = (id: string) => (byId(id).hidden ? undefined : byId(id).textContent);
    return JSON.stringify({
      mode: s.status,
      kind: SUMMIT_BOX ? (SUMMIT_ONLINE ? 'box-rooms' : 'box') : SUMMIT_ONLINE ? 'rooms' : 'offline',
      panel: panels.page,
      typing: !typing.hidden,
      mouse: hands.mouse.mode,
      toast: text('toast'),
      screen: display.info,
      audio: { loaded: audio.ready, mute: audio.off },
      touch: profile.touch,
      identity: { name: profile.name, color: profile.color, hat: profile.hat, wing: profile.wing, down: profile.down },
      ...(s.playing
        ? {
            coordinates: 'metres x east, y up, z north, yaw radians from +z toward +x',
            room: s.code,
            saved: s.leader ? s.saved : undefined,
            trek: t.trek && {
              day: t.trek.day,
              previous: t.trek.previous,
              marks: t.trek.marks,
              pressedLeaves: t.trek.pressedLeaves,
              docked: t.trek.docked,
              relays: t.trek.orchard,
              supper: t.trek.supper,
              found: t.trek.found,
              tasks: t.trek.tasks.map((q) => [q.bits, ...q.state]),
            },
            leader: s.leader,
            ping: s.ping,
            following: s.following,
            now: rounded(t.elapsed),
            yaw: rounded(lens.yaw),
            pitch: rounded(lens.pitch),
            eye: lens.eye,
            scope: lens.scope,
            reading: lens.reading,
            paperHost: lens.paperHost || undefined,
            zone: region(me.body.z),
            support: rounded(ground(me.body.x, me.body.z)),
            self: who(me),
            peers: s.players.filter((q) => q !== me).map(who),
            nearby: s.nearby(),
            cue: byId('clue').hidden ? undefined : byId('clue').dataset.cue,
            imprint: !byId('imprint').hidden,
            use: text('use'),
            heldButton: me.hand ? text('tool') : undefined,
            passTo: me.hand ? byId('give').dataset.to : undefined,
            drops: t.drops.map((v) => {
              const at = dropSpot(t, v);
              return [v.item, v.n, v.uid, rounded(at.x), rounded(at.z)];
            }),
            power: hands.power,
            camps: t.camps,
            shelters: shelters.length,
            stamps: count(t.finds),
            meal: t.dishes,
            cups: t.cups,
            plates: t.plates,
            fruit: me.body.z > -1000 && me.body.z < 102 ? t.fruit : undefined,
            sharedWith: t.diners.length,
            vote: t.crowd,
            ticket:
              me.body.z > 207 && Math.hypot(me.body.z - 216, me.body.x + 37) < 16 ? preferences(t.seed) : undefined,
            tables: t.tables,
            rails: t.rails,
            teaFlag: t.elapsed - t.flagAt < 6 ? t.flag : -1,
            earned: t.drafted,
            shipped: t.shipped,
            delivered: t.sent,
            need: t.need,
            lit: t.lit,
            elapsed: rounded(t.finish),
            locked: t.locked,
            quiet: t.quiet,
            signal: t.flare && t.flare.end > t.elapsed ? t.flare : null,
            horn: t.horn && t.horn.end > t.elapsed ? t.horn.text : '',
            chat: byId('recent').textContent,
            rescue: me.body.rescue,
            hop: me.body.hops,
            flyers: t.puffs.length,
            festival: t.festival,
          }
        : {}),
    });
  }
  const hooks = window as Window & {
    render_game_to_text?: () => string;
    advanceTime?: (ms: number) => void;
  };
  hooks.render_game_to_text = state;
  hooks.advanceTime = (ms: number) => {
    if (!Number.isFinite(ms)) {
      return;
    }
    const amount = clamp(ms, 0, s.remote ? 83 : 180000);
    const n = Math.round(amount / (step * 1000));
    for (let j = 0; j < n; j++) {
      simulate();
    }
    render(Math.max(1 / 60, Math.min(amount / 1000, 1.5)));
    then = performance.now();
    debt = 0;
  };
  safeArea();
  screen(false);
  render(step);
  byId('curtain').hidden = true;
  then = performance.now();
  requestAnimationFrame(frame);
}
try {
  start();
} catch (err) {
  console.error(err);
  byId('loading').textContent = /webgl/i.test(String(err))
    ? '画面没有加载成功。\n请使用支持 WebGL 的浏览器，开启硬件加速后刷新。'
    : '小鸟没能出发。\n请刷新页面，或重新打开游戏。';
}
