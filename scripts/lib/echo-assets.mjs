// Deployment representation of the portable Echo page. All URLs are
// relative to play.html, including when a game lives under a path prefix.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const marker = '<script data-echo="4">const scans=';
const maxPart = 768 * 1024;

// Keep choices made in the same scene together. Addressing an audio cue
// by key stays independent of chapter order, branches and old saves.
const scenes = [
  'landlord washFace dinner',
  'uncle aunt toast second dad cousin hurry seat seatHome',
  'firstOmen home wholeYear one',
  'benchPhone benchDeal benchFace benchDone benchDown benchFine benchShiver firstRumor firstOther hiss deskBoss deskAfter deskPaper deskTake deskKeep freeFilm keepFilm',
  'two reelHello reelHere reelLaugh reelAsk reelNo reelQuiet secondRumor saleMom saleDad loanWarning saleTake saleKeep saleCount',
  'three flowerHi flowerAsk flowerPrivate flowerNo flowerFine flowerLeft thirdRumor hallAunt hallPaper hallPlea hallTake hallKeep hallMark forkMom lastFerry missFilm',
  'shoreLine shoreOpen shoreWatch shoreAnswer shoreBench shoreLight shoreSoup lastFree chase stop running meet take both share seeYou gateBoundary gateReply myReply',
  'lobby bulb yourSide holdDoor twin floor safeNow waitLift signalLift signalTwo passBack passLeave passLook passSorry already cat closer duckIn tilt noOnion',
  'teaTwice teaTwo teaLaugh teaAway teaSend ourPicture station otherWay twoShoes kindness signalRide platformQuiet platformGoodbye msg laterText quiet nextMorning trainHome stationDad',
  'homeLate loanReply loanReady loanGone quietMom quietReply loopAsk loopChild loopReply',
  'seatAgain yrDoorFrame yrBoots yrHotSoup yrRaiseCup yrPickFish yrOfferHelp yrPinned yrSavedBoots desk overtime lanterns nursery savings quilt height stitch tickets pullLight',
  'moveIn renew buy arrival clockIn choice understand lightOff threeBowls',
  'yrMom01 yrMom02 yrMe01 yrDad01 yrAunt01 yrCaller01 yrMe06 yrMom06 yrDad09 yrDad02 yrDad03 yrDad04 yrDad11 yrMom03 yrDad05 yrDad06 yrDad12 yrDad13 yrMe13 yrMe14',
  'yrMe07 yrMe08 yrMe09 yrMe11 yrCaller02 yrCaller03 yrDad10 yrMom07 yrMe02 yrNurse01',
  'yrMom04 yrMom05 yrDad07 yrDad08 yrMe15 yrMom11 yrDadGuest yrDadSolo yrGuest yrSolo yrBrother',
  'yrSeventhA yrSeventhB yrMe10 yrMom10 yrMe12 yrMe16 yrMe17 yrMe18 yrMom12 yrMom08 yrMe03 yrMom09 yrMe04 yrMe05 yrMom13 yrMom14 yrFriend01 yrFriend02',
  /^yr(?:Coach|Dad|Me)/, /^studio/, /^coffee/,
];

function unpack(data, key) {
  const bytes = Buffer.from(data, 'base64');
  if (!bytes.length || bytes.toString('base64') !== data) throw new Error(`Invalid Echo asset: ${key}`);
  return bytes;
}

function voices(bank, emit) {
  const left = new Set(Object.keys(bank).sort());
  const table = {};
  // The final group keeps newly recorded lines playable without a
  // simultaneous change to this list.
  for (const group of [...scenes, /./]) {
    const keys = typeof group === 'string' ? group.split(' ') : [...left].filter(key => group.test(key));
    let parts = [];
    let total = 0;
    const flush = () => {
      if (total === 0) return;
      const url = emit(Buffer.concat(parts.map(part => part.bytes)), 'bin');
      for (const { key, start, bytes } of parts) table[key] = [url, start, bytes.length, total];
      parts = [];
      total = 0;
    };
    for (const key of keys) {
      if (!left.delete(key)) continue;
      const bytes = unpack(bank[key], key);
      if (bytes.length > maxPart) throw new Error(`Oversized Echo speech clip: ${key}`);
      if (total + bytes.length > maxPart) flush();
      parts.push({ key, start: total, bytes });
      total += bytes.length;
    }
    flush();
  }
  return table;
}

function mapBank(bank, fn) {
  return Object.fromEntries(Object.entries(bank).map(([key, data]) => [key, fn(data, key)]));
}

// This small function is serialized into the page. The stylesheet and
// script start in parallel via declarative links. If the CSS fails, avoid
// mounting a partially interactive game over an unstyled document.
function startEcho() {
  const page = new window.URL(window.location.href);
  const nav = document.querySelector('#overlay nav');
  const skin = document.getElementById('echo-skin');
  // Reading sheet.cssRules throws on some CDNs and on local files.
  // Check actual rules on the cover and loading line.
  const styled = () => !!document.getElementById('initial-line') && window.getComputedStyle(document.getElementById('initial-line')).display === 'grid'
    && window.getComputedStyle(document.getElementById('first-view')).position === 'fixed';
  const fallback = node => {
    document.body.style.cssText = 'background:#08161b;color:#e4d6ad;display:grid;place-items:center;margin:0;min-height:100vh';
    node.style.cssText = 'padding:1em 2em;border:0;background:#c4673a;color:#121b17;font:16px sans-serif;cursor:pointer';
    document.body.replaceChildren(node);
  };
  if (page.protocol === 'file:') {
    const note = document.createElement('span');
    note.id = 'echo-local';
    note.textContent = '这是网站版。双击试玩请打开离线包里的 play.html。';
    if (!styled()) {
      fallback(note);
      return;
    }
    document.getElementById('desc').replaceChildren(note);
    document.getElementById('guide').style.display = 'none';
    nav.replaceChildren();
    if (/\/public\/games\/extra-seat-echo\/play\.html$/i.test(page.pathname)) {
      const local = document.createElement('button');
      local.textContent = '打开离线版';
      local.onclick = () => window.location.assign('../../../output/extra-seat/echo/play.html');
      nav.append(local);
      const help = document.createElement('span');
      help.textContent = '首次从源码试玩，请在仓库根目录运行 node toy/extra-seat/echo/standalone.cjs';
      help.style.cssText = 'font-size:.8em;line-height:1.8;max-width:30em;color:#bcc5ba';
      nav.append(help);
    }
    return;
  }

  const again = (slow = false) => {
    if (typeof window.render_game_to_text === 'function' || document.getElementById('echo-retry')) return;
    const retry = document.createElement('button');
    retry.id = 'echo-retry';
    retry.textContent = slow ? '载入较慢，点此重试' : '载入失败，重新入夜';
    retry.onclick = () => {
      page.searchParams.set('_retry', String(Date.now()));
      window.location.replace(page);
    };
    if (styled()) nav.replaceChildren(retry);
    else fallback(retry);
  };
  const stamp = page.searchParams.get('_retry');
  const query = /^\d{10,16}$/.test(stamp) ? `?_retry=${stamp}` : '';
  function play() {
    if (!styled()) {
      again();
      return;
    }
    const script = document.createElement('script');
    const timer = window.setTimeout(() => again(true), 15000);
    script.onerror = () => {
      window.clearTimeout(timer);
      again();
    };
    script.onload = () => {
      window.clearTimeout(timer);
      // A CDN can return HTTP 200 with an empty script. The game installs
      // its hooks inside beginNight, one event loop turn after execution.
      window.setTimeout(() => again(), 1500);
    };
    script.src = document.getElementById('echo-code').href + query;
    document.body.append(script);
  }
  if (query && !styled()) {
    // Do not let a queued error/load for the old link fire on this one.
    const fresh = document.createElement('link');
    fresh.rel = 'stylesheet';
    fresh.onload = play;
    fresh.onerror = () => again();
    fresh.href = skin.href + query;
    skin.replaceWith(fresh);
  } else play();
}

export function splitEcho(source, emit) {
  if (!source.includes(marker)) return null;
  // Git autocrlf must not invalidate a whole script on every OS switch.
  const html = source.replace(/\r\n?/g, '\n');
  const start = html.indexOf(marker);
  let pos = start + marker.length;
  const read = separator => {
    const end = html.indexOf(separator, pos);
    if (end < 0) throw new Error('Incomplete Echo media bank');
    const data = JSON.parse(html.slice(pos, end));
    pos = end + separator.length;
    if (!data || Array.isArray(data) || typeof data !== 'object') throw new Error('Invalid Echo media bank');
    return data;
  };
  const scans = read(';const speechBank=');
  const speech = read(';const scoreBank=');
  const music = read(';');
  const end = html.lastIndexOf('</script>');
  if (end <= pos) throw new Error('Missing Echo runtime');

  // Tiny source-matched mip levels let a room open on a slow connection.
  // Changing any image invalidates only its own old fallback.
  const quick = JSON.parse(readFileSync(new URL('../../toy/extra-seat/echo/panoramas/quick-view.json', import.meta.url), 'utf8'));
  const available = {};
  function image(data, key) {
    const match = /^data:image\/(jpeg|webp|png);base64,/.exec(data);
    if (!match) throw new Error(`Invalid Echo image: ${key}`);
    const bytes = unpack(data.slice(match[0].length), key);
    const url = emit(bytes, match[1] === 'jpeg' ? 'jpg' : match[1]);
    const id = url.split('/').pop().split('.')[0];
    if (quick[id]) available[id] = quick[id];
    return url;
  }
  // Group only surfaces needed together. The portrait studio uses
  // colour, the terrace also needs the concrete normal, and complete
  // districts add the other normal and roughness maps.
  const sets = new Map();
  const stills = mapBank(scans, (data, key) => {
    const menu = /^chapters\/(?!banquet\.|darkroom\.).+\.jpg$/.test(key);
    const layer = /_(diff|nor_gl|rough)_1k\.jpg$/.exec(key)?.[1];
    if (!menu && !layer) return image(data, key);
    const tag = 'data:image/jpeg;base64,';
    if (!data.startsWith(tag)) throw new Error(`Invalid Echo layer: ${key}`);
    const bytes = unpack(data.slice(tag.length), key);
    const group = menu ? 'menu' : layer === 'diff' ? 'colour'
      : key === 'concrete_floor_02_nor_gl_1k.jpg' ? 'stone' : 'detail';
    if (!sets.has(group)) sets.set(group, []);
    sets.get(group).push({ key, bytes });
    return null;
  });
  for (const [group, items] of sets) {
    const packed = Buffer.concat(items.map(item => item.bytes));
    const url = emit(packed, 'bin');
    let startAt = 0;
    for (const { key, bytes } of items) {
      const range = [url, startAt, bytes.length, packed.length];
      if (group !== 'menu') {
        const id = createHash('sha256').update(bytes).digest('hex').slice(0, 24);
        if (quick[id]) available[id] = quick[id];
        range.push(id);
      }
      stills[key] = range;
      startAt += bytes.length;
    }
  }
  const tracks = mapBank(music, (data, key) => {
    const bytes = unpack(data, key);
    return [emit(bytes, 'mp3'), 0, bytes.length, bytes.length];
  });
  const lines = voices(speech, emit);
  const app = emit(Buffer.from(html.slice(pos, end)), 'js');
  // Cache the CSS and its tiny masks independently of scripts and media.
  const head = html.slice(0, start);
  const style = /<style>([\s\S]+?)<\/style>/.exec(head);
  if (!style) throw new Error('Missing Echo stylesheet');
  const css = emit(Buffer.from(style[1]), 'css');
  const links = `<link rel="stylesheet" id="echo-skin" href="${css}"><link rel="preload" as="script" id="echo-code" href="${app}">`;
  const page = head.replace(style[0], links).replace(
/(<img\b[^>]*?\bsrc=")(data:image\/[^"]+)"/g,
    (_, tag, data) => {
      const src = /id="(shoe|wedding)"/.test(tag) ? tag.replace(/src="$/, 'data-photo="') : tag;
      return `${src}${image(data, tag)}"`;
    }
);
  const data = `const quickView=${JSON.stringify(available)};const scans=${JSON.stringify(stills)};const speechBank=${JSON.stringify(lines)};const scoreBank=${JSON.stringify(tracks)};`;
  return `${page}<script data-echo-web="4">${data}(${startEcho.toString().replace(/\r\n?/g, '\n')})();</script>${html.slice(end + 9)}`;
}
