const paths: Record<string, string> = {
  egg: 'M20 14a8 8 0 1 1-16 0C4 9 8 2 12 2s8 7 8 12M5 12l4 2 3-2 3 2 4-2',
  stone: 'M2 15l3-7 8-4 6 3 3 8-2 4-10 1-6-2zM5 12l5-3 3 1',
  plus: 'M5 12h14M12 5v14',
  team: 'M13 20v-1.5c0-3.2-2.2-5-5.5-5S2 15.3 2 18.5V20m12.8-6.5c4.2-.3 7.2 1.3 7.2 5V20m-11-13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0m4-3.3a3.4 3.4 0 1 1 0 6.6',
  exit: 'M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m6-13 5 5-5 5m5-5H9',
  join: 'M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5m-4-13 5 5-5 5m5-5H3',
  walk: 'M15 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0M6 12l1-3 4-2 3 1 2 3 3 1m-8-4-1 6 4 2 1 5m-5-7-2 4-4 2',
  bag: 'M5 10a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM9 5a3 3 0 0 1 6 0M5 15H2v4h3m14-4h3v4h-3m-11-5h8v7m-5-11h2',
  edit: 'M16 4l4 4M4 20l4.5-.9L21 6.5a1.4 1.4 0 0 0 0-2l-2-2a1.4 1.4 0 0 0-2 0L4.5 15.1zM13 20h7',
  up: 'M5 14l7-7 7 7M12 7v14M5 3h14',
  flag: 'M5 22V4c5-4 9 4 15 0v10c-6 4-10-4-15 0',
  send: 'M2 10 21 3l-6 18-4-8-9-3Zm9 3L21 3',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  note: 'M4 5a3 3 0 0 1 3-3h12v20H7a3 3 0 0 1-3-3zm0 14a3 3 0 0 1 3-3h12M9 7h6m-6 4h4',
  sound: 'M3 9h4l6-5v16l-6-5H3zM17 9a4 4 0 0 1 0 6m2-10a9 9 0 0 1 0 14',
  mute: 'M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5-5 5',
  stop: 'M5 5h14v14H5z',
  eye: 'M2 12Q6 5 12 5t10 7q-4 7-10 7T2 12m13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  full: 'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5',
  menu: 'M4 5h16M4 12h16M4 19h16',
  cross: 'M6 6l12 12M6 18 18 6',
  help: 'M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.02M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  gear: 'M6 5h15M3 5h0m15 7h3m-18 0h10M9 19h12m-18 0h1M8 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0m10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-9 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  back: 'M21 12H4m6-6-6 6 6 6',
  check: 'M4 12l5 5L20 6',
  heart: 'M12 21 3.6 12.3c-4.9-6.5 2.7-13.8 8.4-7 5.7-6.8 13.3.5 8.4 7z',
  chat: 'M8 19H6a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-5l-5 3zm-1-8h.1m4.9 0h.1m4.9 0h.1',
  smile: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 14q4 5 8 0M9 9v1m6-1v1',
  horn: 'M3 10h5l12-5v13L8 14H3zM8 10v4l3 6H8l-3-6',
  flare: 'm6 19 9-9m-5 9H6v-4m5-4-2-2m6 5 1 3m-2-9-2-4m5 3 2-4m-1 7 4-1M3 22l1-1',
  snout:
    'M2 12C2 6.8 6.2 4 12 4s10 2.8 10 8-4.2 8-10 8-10-2.8-10-8Z M7 12a1.3 2.6 0 1 0 2.6 0 1.3 2.6 0 1 0-2.6 0 M14.4 12a1.3 2.6 0 1 0 2.6 0 1.3 2.6 0 1 0-2.6 0',
  camera:
    'M8 6l2-3h4l2 3h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  photo: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  use: 'M5 12V8a1.7 1.7 0 0 1 3.4 0v3-6.6a1.7 1.7 0 0 1 3.4 0V11 6a1.7 1.7 0 0 1 3.4 0v5-3a1.8 1.8 0 0 1 3.6 0v5.6c0 5.1-2.7 8.1-7 8.1-3 0-4.6-1.1-6.4-3.9L2 13.4c-.9-2.1.9-3.8 3-1.4l2 2',
  throw: 'M12 3v13m-6-6 6 6 6-6M4 18v3h16v-3',
  point: 'M8 18c-2-3-5-5-4-7 1-1 2-1 5 2V4a2 2 0 1 1 4 0v6l6 2v5l-3 4H9z',
  swap: 'M3 8h16l-4-4m6 12H5l4 4',
  leaf: 'M4 20Q7 12 16 8M6 16C1 6 12 3 21 3c-1 10-3 18-15 13',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  boot: 'M4 4h6l2 7 3 2 5 1a2 2 0 0 1 1 2v2H4zM4 21h17M10 8H8m3 3H9',
  target: 'M3 12h18M12 3v18m7-9a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
  copy: 'M9 8h11v13H9zM5 17H3V3h11v2',
  hill: 'M2 19 9 6l4 6 3-4 6 11zM6 12l3 2 3-3',
  tent: 'm3 20 11-17m7 17L10 3M2 20h20m-13 0 3-6 3 6',
  food: 'M4 12h16c0 5-3 8-8 8s-8-3-8-8zm3 9h10M8 9c-3-3 3-3 0-6m4 6c-3-3 3-3 0-6m4 6c-3-3 3-3 0-6',
  ride: 'M2 14q10-20 20 0H2m2 0 8 7 8-7m-12 0 4 7 4-7',
  lens: 'M4 9l3-6h3l1 13M20 9l-3-6h-3l-1 13M9 9h6m-4 7a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0m11 0a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0',
  cloud: 'M7 18H5a4 4 0 1 1 0-8 7 7 0 0 1 14-1 4.5 4.5 0 1 1 0 9h-2m-9-3 4-4 4 4m-4-4v10',
  tea: 'M4 7h16M6 7l2 14h8l2-14m-7 0 1-5h4M8 16h8',
  lock: 'M5 10h14v11H5zm3 0V7a4 4 0 0 1 8 0v3m-4 5v2',
  link: 'm9 15 6-6M9 7l2-2A5 5 0 1 1 18 12l-2 2m-8-4-2 2a5 5 0 1 0 7 7l2-2',
};
export function icon(name: string) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.22" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name] || paths.plus}"/></svg>`;
}
export function byId(id: string) {
  return document.getElementById(id)!;
}
export function esc(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
export function put(el: HTMLElement, html: string) {
  if (el.dataset.html !== html) {
    el.innerHTML = html;
    el.dataset.html = html;
  }
}
