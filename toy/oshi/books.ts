import * as T from 'three';
import { basic, paint, texture, soft } from './materials';
import { random, type Solid } from './world';
import { inBook } from './book-plan';
import type { mall } from './mall';

type M = T.Material;
type Label = (text: string, w: number, h: number, bg: string, ink: string, small?: string) => number;
const pi = Math.PI;

// Commercial signs, directional plaques and shop vinyls share one texture.
// Keep a gutter between cells so the signs can shrink across the square.
function graphics() {
  const sheet = paint(2048, 2048, () => {});
  const c = (sheet.image as HTMLCanvasElement).getContext('2d')!;
  const material = basic('#fff', sheet);
  let n = 0;
  const mapping = new Map<number, [number, number, number, number]>();
  function tile(draw: (c: CanvasRenderingContext2D) => void) {
    const id = n++;
    if (id > 31) throw Error('Bookstore sign atlas overflow');
    const x = 512 * (id % 4);
    const y = 256 * Math.floor(id / 4);
    c.save();
    c.translate(x + 6, y + 6);
    c.beginPath();
    c.rect(0, 0, 500, 244);
    c.clip();
    draw(c);
    c.restore();
    mapping.set(id, [(x + 8) / 2048, (2048 - y - 248) / 2048, 496 / 2048, 240 / 2048]);
    return id;
  }
  const label: Label = (text, w, h, bg, ink, small = '') => tile((ctx) => {
      const grad = ctx.createLinearGradient(0, 0, 0, 244);
      grad.addColorStop(0, bg);
      grad.addColorStop(1, bg);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 500, 244);
      const glow = ctx.createLinearGradient(0, 0, 0, 244);
      glow.addColorStop(0, '#0006');
      glow.addColorStop(0.28, '#fff1');
      glow.addColorStop(1, '#0003');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 500, 244);
      ctx.scale(500 / w, 244 / h);
      ctx.fillStyle = ink;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.shadowColor = ink;
      ctx.shadowBlur = 8;
      const size = Math.min(h * (small ? 0.57 : 0.65), (w * 0.94) / Array.from(text).length);
      ctx.font = `900 ${size}px "Microsoft YaHei", sans-serif`;
      ctx.fillText(text, w / 2, h * (small ? 0.39 : 0.53), w * 0.94);
      if (small) {
        ctx.font = `600 ${h * 0.146}px Arial, sans-serif`;
        ctx.shadowBlur = 0;
        ctx.fillText(small, w / 2, h * 0.813, w * 0.87);
      }
    });
  return { tile, label, mapping, material };
}

function shelfPrint() {
  const rnd = random(1975);
  return paint(1536, 1024, (c, w, h) => {
    const palette = [
      '#f0cd89',
      '#75b7cd',
      '#ca6b54',
      '#514a57',
      '#921b26',
      '#c7d9bf',
      '#faf8dd',
      '#184562',
      '#cfb4a6',
      '#568163',
      '#ffd990',
    ];
    const pick = () => palette[Math.floor(rnd() * palette.length)];
    c.fillStyle = '#4b3428';
    c.fillRect(0, 0, w, h);
    const titles = [
      '柳江',
      '山河',
      '三江',
      '南方',
      '无声书',
      '柳州',
      '故城',
      '古桥',
      '飞鸟',
      '百越',
      '长夏',
      '新月',
      '星图',
      '春山',
    ];
    for (let k = 0; k < 6; k++) {
      const y = 171 * k;
      for (let j = 0; j < 5; j++) {
        const x = j * 308;
        c.fillStyle = '#523627';
        c.fillRect(x, y, 308, 171);
        const ambient = c.createLinearGradient(0, y, 0, y + 165);
        ambient.addColorStop(0, '#ffd9ad');
        ambient.addColorStop(0.43, '#a0754f');
        ambient.addColorStop(1, '#583d2a');
        c.fillStyle = ambient;
        c.fillRect(x + 8, y + 7, 297, 156);
        let u = x + 13;
        const front = rnd() > 0.54;
        while (u < x + 289) {
          const a = front ? 78 + rnd() * 19 : 8 + rnd() * 11;
          if (u + a > x + 301) break;
          const b = 92 + rnd() * 45;
          const t = y + 158 - b;
          c.fillStyle = '#160e0b95';
          c.fillRect(u + 4, t + 3, a, b + 2);
          c.fillStyle = pick();
          c.fillRect(u, t, a, b);
          c.fillStyle = '#fff3';
          c.fillRect(u + 1, t, 1.7, b);
          if (front) {
            c.fillStyle = pick();
            c.fillRect(u + 5, t + 4, a - 8, b * 0.65);
            c.fillStyle = pick();
            c.beginPath();
            c.arc(u + a * 0.5, t + b * 0.34, a * 0.273, 0, 2 * pi);
            c.fill();
            c.fillStyle = '#241116';
            c.font = 'bold 19px serif';
            c.textAlign = 'center';
            c.fillText(titles[Math.floor(rnd() * titles.length)], u + a / 2, t + b * 0.87, a - 9);
            c.fillStyle = '#fff7';
            c.fillRect(u + 8, t + b * 0.92, a - 20, 2);
          } else {
            c.fillStyle = rnd() > 0.41 ? '#332222aa' : '#fff8cebb';
            for (let l = 0; l < 6; l++) c.fillRect(u + 3, t + 8 + l * 8, a - 5, 6);
            c.fillRect(u + 1, y - 26 + 171, a - 2, 4);
          }
          c.fillStyle = '#0002';
          c.fillRect(u + a - 2, t, 2, b);
          u += a + (front ? 4 : 1.2);
        }
        c.fillStyle = '#b9976e';
        c.fillRect(x, y, 8, 171);
      }
      const band = c.createLinearGradient(0, y, 0, y + 165);
      band.addColorStop(0, '#fff5c773');
      band.addColorStop(0.37, '#fff0b30c');
      band.addColorStop(0.9, '#16060416');
      band.addColorStop(1, '#18060397');
      c.fillStyle = band;
      c.fillRect(0, y, w, 161);
      c.fillStyle = '#b58962';
      c.fillRect(0, y + 159, w, 10);
      c.fillStyle = '#fff3cb';
      c.fillRect(0, y + 2, w, 5);
      c.fillStyle = '#fceab9';
      c.fillRect(0, y + 159, w, 1.6);
    }
  });
}

function fenestration() {
  const rnd = random(6081);
  return paint(1024, 1024, (c) => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) {
        const x = i * 128;
        const y = j * 205;
        const lit = rnd() > 0.57;
        const t = c.createLinearGradient(x, y, x + 12, y + 210);
        t.addColorStop(0, lit ? '#55778b' : '#225062');
        t.addColorStop(0.42, lit ? '#b2c6c3' : '#184962');
        t.addColorStop(0.84, lit ? '#61554a' : '#051b31');
        t.addColorStop(1, '#102031');
        c.fillStyle = t;
        c.fillRect(x, y, 128, 205);
        c.fillStyle = lit ? '#ffdda8' : '#6397a7';
        c.fillRect(x + 9, y + 43, 88, 4);
        c.fillRect(x + 25, y + 58, 79, 3);
        c.fillStyle = '#0d2431ba';
        c.fillRect(x + 14, y + 78, 11, 80);
        for (let k = 0; k < 15; k++) {
          c.fillStyle = rnd() > 0.5 ? '#2e1d1e83' : '#11223097';
          const high = 25 + rnd() * 49;
          c.fillRect(x + 5 + 7.6 * k, y + 165 - high, 7, high);
        }
        c.fillStyle = '#0f1a22';
        c.fillRect(x, y, 3, 205);
        c.fillRect(x, y + 165, 128, 6);
        c.fillRect(x, y + 13, 128, 3);
        c.fillStyle = '#78a0af';
        c.fillRect(x + 3, y, 2, 205);
        c.fillStyle = '#bddeec22';
        c.fillRect(x + 96, y + 2, 30, 201);
      }
    for (let i = 0; i < 22; i++) {
      const y = rnd() * 550 + 240;
      c.fillStyle = '#69c7ce16';
      c.fillRect(i * 48, y, 40, 1024);
      c.fillStyle = '#ede0b323';
      for (let j = y + 10; j < 1020; j += 21) if (rnd() > 0.42) c.fillRect(i * 48 + 5, j, 27, 5);
    }
  });
}

function curtainWall() {
  const rnd = random(531);
  const map = paint(1024, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 68, h);
    g.addColorStop(0, '#19414f');
    g.addColorStop(0.26, '#469296');
    g.addColorStop(0.49, '#255668');
    g.addColorStop(0.8, '#082936');
    g.addColorStop(1, '#1d3e45');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // Skyline reflected in subtly bowed panels of blue-green glass.
    for (let i = 0; i < 14; i++) {
      const x = i * 76;
      const top = 392 + rnd() * 344;
      c.fillStyle = rnd() > 0.5 ? '#062b35' : '#163744';
      c.fillRect(x, top, 77, h);
      for (let k = top + 10; k < h; k += 23) for (let j = 0; j < 4; j++) {
          c.fillStyle = rnd() > 0.8 ? '#eaca8875' : '#74a8b765';
          c.fillRect(x + j * 18, k, 12, 9);
        }
    }
    for (let i = 0; i < 18; i++) {
      const x = 57 * i;
      c.fillStyle = rnd() > 0.5 ? '#ceffff19' : '#aefafb0c';
      c.fillRect(x, 0, 57, h);
      c.fillStyle = '#061e3766';
      c.fillRect(x, 0, 3, h);
      c.fillStyle = '#8afaff66';
      c.fillRect(x + 3, 0, 1.5, h);
      for (let j = 0; j < 12; j++) {
        const y = j * 87;
        c.fillStyle = rnd() > 0.5 ? '#e0ffff0c' : '#00122a16';
        c.fillRect(x, y, 57, 87);
        c.fillStyle = '#02242e9e';
        c.fillRect(x, y, 57, 3);
        if (j > 4 && rnd() > 0.68) {
          c.fillStyle = rnd() > 0.55 ? '#ffe8acbb' : '#a8fbff99';
          c.fillRect(x + 9, y + 14, 36, 2.4);
          c.fillRect(x + 17, y + 23, 25, 1.6);
        }
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = 112 + i * 219;
      const t = c.createLinearGradient(x - 70, 0, x + 88, 0);
      t.addColorStop(0, '#bdffff00');
      t.addColorStop(0.48, '#b3fcfe40');
      t.addColorStop(1, '#c2fcff00');
      c.fillStyle = t;
      c.fillRect(x - 70, 0, 158, h);
    }
  });
  map.wrapT = T.RepeatWrapping;
  map.wrapS = T.RepeatWrapping;
  return basic('#defcff', map);
}

// Original dust jacket for the local-history collection. Flat spans across
// the Liu River, limestone hills and rows of lit windows run up the stair.
function jacket(c: CanvasRenderingContext2D) {
  const rnd = random(127);
  const g = c.createLinearGradient(0, 0, 0, 245);
  g.addColorStop(0, '#8e3230');
  g.addColorStop(0.36, '#ee7d50');
  g.addColorStop(0.696, '#f9bc75');
  g.addColorStop(0.7, '#136871');
  g.addColorStop(1, '#022c39');
  c.fillStyle = g;
  c.fillRect(0, 0, 500, 244);
  c.fillStyle = '#fff1b3';
  c.beginPath();
  c.arc(375, 82, 46, 0, 2 * pi);
  c.fill();
  for (let i = 0; i < 2; i++) {
    c.fillStyle = i ? '#386269' : '#b0603b';
    c.beginPath();
    c.moveTo(0, 174);
    for (let u = 0; u <= 500; u += 4) {
      const x = u + i * 120;
      const y = 145 - 29 * Math.sin(x * 0.018) - 22 * Math.cos(x * 0.033) - 24 * Math.sin(x * 0.036) - rnd() * 6;
      c.lineTo(u, Math.min(167, y));
    }
    c.lineTo(500, 174);
    c.fill();
  }
  for (let i = 0; i < 39; i++) {
    const x = i * 13;
    const y = 166 - rnd() * 29;
    c.fillStyle = '#184751';
    c.fillRect(x, y, 14, 176 - y);
    for (let k = y + 3; k < 172; k += 6) {
      c.fillStyle = rnd() > 0.76 ? '#ffdf92' : '#4c9e95';
      c.fillRect(x + 2, k, 4, 2);
      c.fillRect(x + 8, k, 3, 2);
    }
  }
  for (let i = 0; i < 150; i++) {
    c.fillStyle = i % 5 ? '#73c6ab66' : '#fedc6baa';
    c.fillRect(rnd() * 500, 176 + rnd() * 62, 4 + rnd() * 24, 1.4);
  }
  c.fillStyle = '#111f2c';
  c.fillRect(0, 188, 500, 5);
  c.fillStyle = '#ffecb7';
  c.fillRect(0, 186, 500, 2);
  for (let i = 0; i < 8; i++) {
    const x = i * 75;
    c.fillStyle = '#10232b';
    c.fillRect(x, 191, 9, 22);
    c.fillRect(x, 175, 2, 12);
    c.fillStyle = '#fff7da';
    c.fillRect(x, 174, 7, 2);
  }
  c.fillStyle = '#ffefd3';
  c.font = '900 48px KaiTi, serif';
  c.fillText('柳江入画', 29, 72);
  c.font = '600 12px Arial';
  c.fillText('L I U Z H O U      /      山 水 书 系', 34, 93);
}

export function books(
  ...[
    ,
    quad,
    pool,
    put,
    shops = basic('#ffefe5', texture('shops.png')),
    retail = basic('#fff5f0', texture('retail.png')),
  ]: [...Parameters<typeof mall>, M?, M?]
) {
  const { label, mapping, material, tile } = graphics();
  const mural = tile(jacket);
  const print = shelfPrint();
  print.wrapT = T.RepeatWrapping;
  print.wrapS = T.RepeatWrapping;
  const shelves = basic('#e5d1b8', print);
  const glazing = fenestration();
  glazing.wrapT = T.RepeatWrapping;
  glazing.wrapS = T.RepeatWrapping;
  const glass = basic('#cdeffa', glazing);
  const teal = curtainWall();
  const limited = basic('#fff4e6', texture('boutique.png'));

  const shadow = new T.MeshBasicMaterial({
    color: '#21110c',
    map: soft,
    transparent: true,
    depthWrite: false,
    opacity: 0.8,
  });
  function occlusion(x: number, z: number, y: number, w: number, d: number) {
    const span = Math.min(w + 3.64, 2 * Math.min(x - 9, 23 - x));
    const depth = Math.min(d + 3.64, 2 * Math.min(z - 10, 36 - z));
    put(new T.PlaneGeometry(span, depth).rotateX(-pi / 2).translate(x, y + 0.032, z), shadow);
  }
  const tileFloor = new T.MeshStandardMaterial({
    map: texture('concrete_floor_02_diff_1k.jpg'),
    color: '#c1bab1',
    roughness: 0.4,
    normalMap: texture('concrete_floor_02_nor_gl_1k.jpg', false),
    normalScale: new T.Vector2(0.14, 0.14),
  });
  // Only two solid-colour batches for both buildings. All geometry is static.
  const lit = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.54 });
  const unlit = new T.MeshBasicMaterial({ vertexColors: true });
  const finish = (hex: string, light = false) => ({ color: new T.Color(hex), m: light ? unlit : lit });
  type Finish = ReturnType<typeof finish>;
  const metal = finish('#192535');
  const slate = finish('#425869');
  const sand = finish('#d5bc95');
  const cream = finish('#efddd0');
  const brass = finish('#b77e46');
  const wood = finish('#ae6b37');
  const stone = finish('#925952');
  const lamp = finish('#ffe3b1', true);
  const scarlet = finish('#f7362e', true);
  const cool = finish('#9eeef2', true);
  const halo = new T.MeshBasicMaterial({
    map: soft,
    transparent: true,
    opacity: 0.44,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexColors: true,
  });
  const gold = finish('#ffb863', true);
  const pathLight = finish('#7ce9d0', true);
  function place(f: Finish, g: T.BufferGeometry) {
    const { r, g: green, b } = f.color;
    const colors = new Float32Array(g.getAttribute('position').count * 3);
    for (let i = 0; i < colors.length; i += 3) {
      colors[i] = r;
      colors[i + 1] = green;
      colors[i + 2] = b;
    }
    g.setAttribute('color', new T.BufferAttribute(colors, 3));
    put(g, f.m);
  }
  function bar(f: Finish, x: number, y: number, z: number, w: number, h: number, d: number, a = 0) {
    place(f, new T.BoxGeometry(w, h, d).rotateY(a).translate(x, y, z));
  }
  // Coordinates on a shopfront. u follows the lettering, o points out.
  function face(x: number, z: number, a: number) {
    const X = (u: number, o: number) => x + Math.cos(a) * u + Math.sin(a) * o;
    const Z = (u: number, o: number) => z - Math.sin(a) * u + Math.cos(a) * o;
    const beam = (f: Finish, u: number, y: number, o: number, w: number, h: number, d: number) => bar(f, X(u, o), y, Z(u, o), w, h, d, a);
    function panel(m: M, u: number, y: number, o: number, w: number, h: number, rx = 1, ry = 1, ox = 0, oy = 0) {
      quad(m, X(u, o), y, Z(u, o), w, h, a, rx, ry, ox, oy);
    }
    function mark(id: number, u: number, y: number, o: number, w: number, h: number) {
      const [ox, oy, rx, ry] = mapping.get(id)!;
      panel(material, u, y, o, w, h, rx, ry, ox, oy);
    }
    // Spill from the lamps, batched with all the other soft glows.
    function glow(f: Finish, u: number, y: number, o: number, w: number, h: number) {
      place({ color: f.color, m: halo }, new T.PlaneGeometry(w, h).rotateY(a).translate(X(u, o), y, Z(u, o)));
    }
    return { beam, panel, mark, glow };
  }
  const green = '#193435';
  const red = '#a01a1f';
  const ivory = '#fff6d6';
  const yellow = '#ffce74';
  const storeSign = label('新 华 书 店', 5.18, 1.09, red, ivory, 'LIUZHOU   /   XINHUA BOOKSTORE');
  const supply = ['#ff8d70', '#74f6ff'].map((color) => label('免费补给   ＋', 2.17, 0.493, '#112333', color));
  function shop(x: number, z: number, a: number, w: number, k: number, anchor = false) {
    const { panel, beam, mark } = face(x, z, a);
    if (anchor) {
      const light = k ? cool : scarlet;
      panel(shops, 0, 2.13, 0, w - 0.08, 4.26, 0.495, 0.495, k * 0.5 + 0.002, 0.502);
      for (const side of [-1, 1]) beam(light, (w / 2 - 0.1) * side, 2.13, 0.025, 0.072, 4.23, 0.045);
      beam(metal, 0, 0.534, 0.043, 2.37, 0.925, 0.082);
      beam(light, 0, 1.029, 0.047, 2.415, 0.068, 0.083);
      mark(supply[k], 0, 0.569, 0.092, 2.17, 0.493);
    } else panel(retail, 0, 2.13, 0, w - 0.08, 4.26, 0.323, 0.49, (k % 3) / 3 + 0.005, k < 3 ? 0.505 : 0.005);
    for (const side of [-1, 1]) beam(metal, (w / 2 - 0.036) * side, 2.13, 0.02, 0.065, 4.26, 0.048);
    beam(slate, 0, 4.32, 0, w, 0.17, 0.13);
    beam(lamp, 0, 4.236, 0.055, w - 0.2, 0.04, 0.046);
    beam(metal, 0, 0.09, 0.036, w, 0.18, 0.041);
  }
  function floor(x: number, z: number, y: number, w: number, d: number) {
    const g = new T.PlaneGeometry(w, d).rotateX(-pi / 2).translate(x, y, z);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < 4; i++) uv.setXY(i, (uv.getX(i) * w + x - w / 2) / 3, (uv.getY(i) * d - z - d / 2) / 3);
    put(g, tileFloor);
  }

  // Curved northwest bay, five storeys of fluted limestone and ribbon windows.
  // The roof lantern, like the square itself, can be spotted from both roads.
  function tower() {
    bar(sand, 17.1, 16.64, 23, 11.18, 15.96, 25.4);
    bar(metal, 16, 8.671, 23, 13.29, 0.105, 25.56);
    bar(sand, 10.42, 16.64, 24.1, 2.24, 15.96, 23.18);
    const drum = (f: Finish, r: number, y: number, h: number) => {
      place(f, new T.CylinderGeometry(r, r, h, 32).translate(11.53, y, 12.53));
    };
    drum(metal, 2.212, 16.64, 16.04);
    const rounded = new T.CylinderGeometry(2.235, 2.235, 15.55, 24, 1, true, pi, pi / 2);
    const uv = rounded.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.47);
    put(rounded.translate(11.53, 16.52, 12.53), glass);
    for (let j = 0; j <= 5; j++) {
      const y = 8.76 + j * 3.11;
      drum(sand, 2.36, y, 0.5);
      drum(brass, 2.39, y - 0.234, 0.097);
      drum(lamp, 2.367, y + 0.221, 0.042);
    }
    for (let i = 0; i < 16; i++) {
      const a = (2 * pi * i) / 16;
      bar(sand, 11.53 + 2.03 * Math.sin(a), 25.08, 12.53 + 2.03 * Math.cos(a), 0.119, 1.7, 0.18, a);
    }
    drum(metal, 2.44, 25.96, 0.22);
    drum(lamp, 2.436, 26.09, 0.064);
    drum(sand, 2.46, 26.16, 0.076);
    const bays = (x: number, z: number, a: number, w: number, n: number) => {
      const { beam, panel } = face(x, z, a);
      panel(glass, 0, 16.52, 0, w, 15.55, w / 12);
      for (let i = 0; i <= n; i++) {
        const u = (w - 0.202) * (i / n - 0.5);
        beam(sand, u, 16.53, 0.061, 0.69, 15.78, 0.26);
        if (i > 0 && i < n) beam(cream, u, 16.53, 0.044, 1.029, 15.63, 0.107);
        beam(brass, u - 0.165, 16.55, 0.194, 0.043, 15.46, 0.021);
        beam(lamp, u + 0.18, 16.55, 0.194, 0.037, 15.46, 0.021);
        if (i > 0 && i < n) {
          const plane = face(x, z, a);
          for (const y of [10.083, 22.693]) plane.glow(gold, u, y, 0.211, 1.859, 6.707);
          beam(brass, u, 9.098, 0.215, 0.329, 0.184, 0.031);
          beam(lamp, u, 9.17, 0.231, 0.245, 0.059, 0.021);
        }
      }
      for (let i = 0; i <= 5; i++) {
        const y = 8.76 + i * 3.11;
        beam(brass, 0, y, 0.064, w, 0.324, 0.112);
        beam(metal, 0, y + 0.213, 0.047, w, 0.095, 0.072);
      }
      beam(cream, 0, 24.32, 0.084, w + 0.16, 0.55, 0.342);
      beam(lamp, 0, 24.12, 0.242, w, 0.056, 0.036);
      beam(sand, 0, 23.73, 0.092, w, 0.18, 0.311);
    };
    bays(17.1, 10.263, pi, 11.18, 4);
    bays(9.263, 24.1, -pi / 2, 23.18, 8);
    bays(22.728, 23, pi / 2, 25.4, 8);
    bays(16, 35.73, 0, 13.4, 5);
    const vertical = tile((c) => {
      c.fillStyle = '#e3c999';
      c.fillRect(0, 0, 500, 244);
      c.fillStyle = '#b52019';
      c.font = '900 52px STKaiti, KaiTi, serif';
      c.textAlign = 'center';
      c.scale(8, 1);
      Array.from('新华书店').forEach((l, i) => c.fillText(l, 31, 53 + i * 59));
    });
    const spine = face(9.039, 15.42, -pi / 2);
    spine.beam(brass, 0, 16.76, 0, 2.23, 11, 0.044);
    spine.mark(vertical, 0, 16.76, 0.032, 2.14, 10.87);
    const western = face(9.046, 11.269, -pi / 2);
    western.beam(brass, 0, 6.411, 0, 1.16, 3.862, 0.081);
    western.mark(vertical, 0, 6.411, 0.043, 1.035, 3.718);
    const arc = (r: number, y: number, h: number) => new T.CylinderGeometry(r, r, h, 24, 1, true, pi + 0.012, pi / 2 - 0.024).translate(11.53, y, 12.53);
    place(brass, arc(2.37, 9.885, 1.277));
    const curved = arc(2.397, 9.885, 1.142);
    const vinyl = curved.getAttribute('uv');
    const centre = label('柳州购书中心', 3.69, 1.142, red, ivory, 'L I U Z H O U');
    const [u, v, w, h] = mapping.get(centre)!;
    for (let i = 0; i < vinyl.count; i++) vinyl.setXY(i, u + w * vinyl.getX(i), v + h * vinyl.getY(i));
    put(curved, material);
    for (const y of [9.271, 10.495]) place(gold, arc(2.404, y, 0.034));
  }

  function trade() {
    // A turquoise glass curtain and white streamline piers frame the monumental arch.
    bar(slate, -17.5, 11.95, 25.5, 16.5, 23.9, 28.5);
    const frontage = (x: number, z: number, a: number, w: number, n: number) => {
      const { panel, beam } = face(x, z, a);
      panel(teal, 0, 13.998, 0, w, 19.3, w / 16.5);
      // Split the shop fascia around the portal. Unbroken trims would cross
      // the arch and a vertical mullion would obscure the raised gold name.
      const spans =
        a === pi
          ? [
              [-6.78, 2.89],
              [6.78, 2.89],
            ]
          : [[0, w]];
      for (const [u, l] of spans) {
        beam(cream, u, 4.54, 0.05, l, 0.303, 0.214);
        beam(metal, u, 4.89, 0.091, l, 0.242, 0.204);
        beam(cool, u, 4.74, 0.142, l, 0.068, 0.117);
      }
      for (let i = 0; i <= n; i++) {
        const u = (w - 0.4) * (i / n - 0.5);
        beam(slate, u, 14, 0.022, 0.058, 18.14, 0.043);
        if ((i % 5 === 0 && a !== pi) || i === 0 || i === n) {
          beam(cream, u, 13.94, 0.064, 0.405, 18.89, 0.17);
          beam(cool, u - 0.102, 13.94, 0.155, 0.045, 18.89, 0.018);
          if (i > 0 && i < n) for (const y of [6.36, 21.62]) face(x, z, a).glow(cool, u, y, 0.166, 2.92, 7.46);
        }
      }
      for (let i = 1; i <= 2; i++) {
        const y = 4.348 + i * 7.72;
        beam(slate, 0, y, 0.028, w, 0.15, 0.054);
        beam(cream, 0, y + 0.18, 0.039, w, 0.161, 0.079);
      }
      beam(cream, 0, 23.78, 0.072, w, 0.459, 0.264);
      beam(cool, 0, 23.54, 0.179, w, 0.052, 0.084);
    };
    frontage(-17.5, 11.224, pi, 16.5, 9);
    frontage(-9.224, 25.5, pi / 2, 28.5, 15);
    frontage(-25.776, 25.5, -pi / 2, 28.5, 15);
    frontage(-17.5, 39.776, 0, 16.5, 9);
    for (const x of [-25.59, -9.41]) for (const z of [11.41, 39.59]) {
        place(cream, new T.CylinderGeometry(0.39, 0.39, 23.96, 16).translate(x, 11.98, z));
        for (let k = 1; k < 7; k++) place(brass, new T.CylinderGeometry(0.404, 0.404, 0.142, 16).translate(x, k * 3.862, z));
      }
    for (let i = 0; i < 4; i++) {
      const z = 14.625 + i * 7.25;
      shop(-9.104, z, pi / 2, 7.25, [3, 0, 2, 4][i], i === 1);
      shop(-25.896, z, -pi / 2, 7.25, [5, 1, 3, 0][i]);
    }
    for (let i = 0; i < 3; i++) shop(-26 + ((i + 0.5) * 17) / 3, 39.896, 0, 17 / 3, [2, 4, 1][i]);
    const gate = face(-17.5, 11.226, pi);
    gate.beam(stone, 0, 6.94, 0.085, 10.62, 13.88, 0.05);
    gate.beam(brass, 0, 14.08, 0.157, 11.37, 0.4, 0.085);
    gate.beam(cream, 0, 14.46, 0.097, 11.3, 0.36, 0.12);
    gate.beam(lamp, 0, 13.86, 0.186, 11.2, 0.068, 0.042);
    for (const side of [-1, 1]) {
      shop(-17.5 + side * 6.89, 11.096, pi, 3.1, side === 1 ? 2 : 1);
      gate.beam(cream, side * 5.09, 6.77, 0.168, 0.378, 13.36, 0.109);
      gate.beam(lamp, side * 4.81, 6.9, 0.17, 0.054, 13.64, 0.103);
    }
    const arch = tile((c) => {
      c.fillStyle = '#7c4840';
      c.fillRect(0, 0, 500, 244);
      for (let i = 0; i < 24; i++) {
        c.fillStyle = '#0002';
        c.fillRect(0, i * 10, 500, 1);
        for (let j = 0; j < 7; j++) c.fillRect(j * 81 + (i % 2) * 39, i * 10, 2, 10);
      }
      c.save();
      c.scale(1, 0.52);
      c.beginPath();
      c.arc(250, 224, 188, pi, 2 * pi);
      c.lineTo(438, 484);
      c.lineTo(62, 484);
      c.closePath();
      const g = c.createRadialGradient(250, 405, 12, 250, 250, 190);
      g.addColorStop(0, '#ffedb8');
      g.addColorStop(0.7, '#9c4429');
      g.addColorStop(1, '#581921');
      c.fillStyle = g;
      c.fill();
      for (const [stroke, lineWidth] of [
        ['#89533a', 54],
        ['#e1b590', 46],
        ['#684034', 22],
        ['#ffe4ac', 16],
        ['#af6e4b', 9],
      ] as const) {
        c.strokeStyle = stroke;
        c.lineWidth = lineWidth;
        c.stroke();
      }
      c.clip();
      for (let i = -5; i <= 5; i++) {
        c.fillStyle = '#1e2132';
        c.fillRect(248 + i * 44, 25, 4, 456);
        c.fillRect(50, 230 + i * 47, 400, 5);
      }
      c.fillStyle = '#e8b663';
      c.font = '900 128px serif';
      c.textAlign = 'center';
      c.shadowColor = '#fb692b';
      c.shadowBlur = 28;
      c.fillText('★', 250, 216);
      c.restore();
    });
    gate.mark(arch, 0, 4.64, 0.129, 9.58, 9.28);
    const name = tile((c) => {
      const wall = c.createLinearGradient(0, 0, 0, 244);
      wall.addColorStop(0, '#743f30');
      wall.addColorStop(0.44, '#a2674a');
      wall.addColorStop(1, '#6f342d');
      c.fillStyle = wall;
      c.fillRect(0, 0, 500, 244);
      for (let i = 0; i < 5; i++) {
        c.fillStyle = '#341e1929';
        c.fillRect(0, i * 49, 500, 2);
        for (let j = 0; j < 5; j++) c.fillRect(j * 126 + (i % 2) * 63, i * 49, 1, 49);
      }
      const foil = c.createLinearGradient(0, 45, 0, 192);
      foil.addColorStop(0, '#fff9ca');
      foil.addColorStop(0.44, '#fed989');
      foil.addColorStop(0.49, '#ffbb56');
      foil.addColorStop(1, '#ffdb82');
      c.scale(1, 2.25);
      c.textAlign = 'center';
      c.font = '900 66px KaiTi, STKaiti, serif';
      Array.from('五星商业大厦').forEach((l, i) => {
        const x = 56 + i * 77.5;
        c.fillStyle = '#421e14';
        c.shadowColor = '#180a02';
        c.shadowBlur = 8;
        c.fillText(l, x + 2, 84);
        c.fillStyle = foil;
        c.shadowColor = '#ffc451';
        c.shadowBlur = 6;
        c.fillText(l, x, 81);
      });
    });
    gate.mark(name, 0, 10.68, 0.133, 9.58, 2.01);
    gate.panel(glass, 0, 12.72, 0.13, 7.63, 1.43, 0.56, 0.1, 0.22, 0.67);
    for (const side of [-1, 1]) {
      gate.beam(sand, side * 3.749, 2.46, 0.17, 0.291, 4.92, 0.102);
      gate.beam(lamp, side * 3.746, 2.46, 0.203, 0.053, 4.92, 0.041);
    }
    for (let i = 0; i < 3; i++) place(
        i === 1 ? lamp : sand,
        new T.TorusGeometry(3.743 + 0.141 * (i - 1), 0.067, 6, 42, pi)
          .scale(1, 1, 0.56)
          .translate(-17.5, 4.92, 11.052),
      );
    gate.panel(limited, 0, 1.793, 0.151, 7.129, 3.534, 0.491, 0.373, 0.003, 0.502);
    for (const u of [-2.26, -1.088, 1.088, 2.26]) gate.beam(brass, u, 1.739, 0.18, 0.083, 3.478, 0.068);
    gate.beam(metal, 0, 3.626, 0.184, 7.16, 0.19, 0.069);
    gate.beam(lamp, 0, 3.51, 0.186, 7.16, 0.074, 0.064);
    gate.mark(label('五星商厦   /   中山中路 1 号', 4.46, 0.537, '#2e2522', yellow), 0, 3.698, 0.223, 4.46, 0.537);
    gate.glow(gold, 0, 6.694, 0.221, 8.668, 5.426);
    for (const u of [-4.886, 4.886]) gate.glow(gold, u, 4.212, 0.224, 2.52, 8.317);
    // Rounded pediment and a five-petal brass ornament over the curtain wall.
    gate.beam(cream, 0, 21.68, 0.08, 3.74, 3.64, 0.203);
    place(cream, new T.CircleGeometry(1.87, 32, 0, pi).rotateY(pi).translate(-17.5, 23.5, 11.059));
    place(gold, new T.TorusGeometry(1.8, 0.049, 6, 36, pi).scale(1, 1, 0.49).translate(-17.5, 23.5, 11.036));
    for (const s of [-1, 1]) gate.beam(gold, s * 1.8, 21.68, 0.19, 0.092, 3.64, 0.043);
    gate.beam(brass, 0, 19.81, 0.169, 4.21, 0.268, 0.11);
    for (let i = 0; i < 5; i++) {
      const theta = (i * 2 * pi) / 5;
      place(
        metal,
        new T.TorusGeometry(0.444, 0.097, 8, 22)
          .scale(0.76, 1.41, 0.28)
          .translate(0, 0.49, 0)
          .rotateZ(theta)
          .translate(-17.5, 22.86, 11.033),
      );
    }
    place(lamp, new T.CircleGeometry(0.206, 18).rotateY(pi).translate(-17.5, 22.86, 11.005));
    const east = face(-9.072, 15.66, pi / 2);
    east.beam(brass, 0, 6.611, 0, 7.988, 1.86, 0.099);
    east.mark(name, 0, 6.611, 0.052, 7.785, 1.724);
    east.beam(gold, 0, 5.697, 0.042, 7.93, 0.047, 0.048);
  }

  const bookWindow = tile((c) => {
    c.fillStyle = '#261f18';
    c.fillRect(0, 0, 500, 244);
    c.font = '900 32px serif';
    c.fillStyle = ivory;
    c.textAlign = 'center';
    c.fillText('读  书  看  柳  州', 250, 41);
    for (let i = 0; i < 3; i++) {
      const x = 14 + 159 * i;
      c.fillStyle = ['#78dcca', '#d73a28', '#fbd97a'][i];
      c.fillRect(x, 59, 147, 172);
      c.fillStyle = '#34736a';
      c.beginPath();
      c.arc(x + 86, 147, 29, 0, pi * 2);
      c.fill();
      for (let j = 0; j < 14; j++) {
        c.fillStyle = j % 2 ? '#073443' : '#094657';
        c.fillRect(x + 2, 162 + j * 5, 143, 3);
      }
      c.fillStyle = '#fff6de';
      c.font = '900 28px serif';
      c.fillText(['柳江', '古埠', '长夏'][i], x + 73, 108);
    }
  });

  function exterior() {
    // Two-way arcades under the reading room. Keep the window over the
    // front doors clear for a short jump down onto the square.
    const west = -pi / 2;
    const east = pi / 2;
    shop(9.102, 13.25, west, 6.5, 1, true);
    shop(9.102, 19.87, west, 6.74, 1);
    shop(9.102, 26.61, west, 6.74, 5);
    for (let i = 0; i < 3; i++) shop(22.898, 16 + ((i + 0.5) * 20) / 3, east, 20 / 3, [5, 1, 4][i]);

    for (const [z, a] of [
      [10.23, pi],
      [35.77, 0],
    ]) {
      const { beam, mark, panel } = face(16, z, a);
      for (const side of [-1, 1]) {
        const u = side * 4.86;
        panel(shelves, u, 2.03, 0.069, 3.83, 3.86);
        panel(glass, u, 6.51, 0.095, 3.81, 3.97, 0.32, 0.218, 0.118, 0.4);
        for (let i = -1; i < 2; i++) beam(brass, u + i, 6.354, 0.127, 0.068, 3.901, 0.057);
        beam(sand, u, 7.685, 0.128, 3.85, 0.129, 0.057);
        mark(bookWindow, u, 2.28, 0.092, 2.83, 1.88);
        for (const t of [2.716, 6.81]) {
          beam(sand, side * t, 4.43, 0.066, 0.344, 8.86, 0.244);
          beam(lamp, side * t, 4.43, 0.196, 0.055, 8.86, 0.023);
        }
      }
      beam(brass, 0, 4.085, 0.09, 13.92, 0.795, 0.225);
      beam(lamp, 0, 3.7, 0.18, 13.95, 0.069, 0.067);
      mark(storeSign, 0, 4.149, 0.218, 5.19, 0.946);
      for (const u of [-2.707, 2.707]) face(16, z, a).glow(gold, u, 3.517, 0.219, 3.114, 4.342);
      if (z > 30) panel(glass, 0, 6.51, 0.068, 5.075, 3.92, 0.45, 0.204, 0.056, 0.4);
      beam(cream, 0, 8.64, 0.051, 14, 0.457, 0.275);
      beam(lamp, 0, 8.394, 0.162, 14, 0.067, 0.089);
      const opening = new T.Shape();
      opening.moveTo(-2.72, 3.645);
      opening.lineTo(-2.72, 2.286);
      opening.absellipse(0, 2.286, 2.575, 1.356, pi, 0, true, 0);
      opening.lineTo(2.72, 2.286);
      opening.lineTo(2.72, 3.645);
      opening.closePath();
      place(
        brass,
        new T.ExtrudeGeometry(opening, { depth: 0.331, bevelEnabled: false, curveSegments: 20 }).translate(
          16,
          0,
          z - 0.166,
        ),
      );
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
          const o = 0.164 - i * 0.18;
          beam(lamp, side * 2.574, 1.15, o, 0.053, 2.3, 0.062);
        }
      for (let i = 0; i < 3; i++) place(
          lamp,
          new T.TorusGeometry(2.574, 0.036, 6, 42, pi)
            .scale(1, 0.513, 1)
            .translate(16, 2.286, z + (z < 30 ? -1 : 1) * (0.164 - i * 0.18)),
        );
    }
    const westWall = face(9.099, 23.19, west);
    westWall.panel(glass, 0, 6.33, 0.015, 13.58, 3.82, 1, 0.209, 0.03, 0.19);
    westWall.beam(sand, 0, 8.47, 0, 25.58, 0.43, 0.18);
    westWall.beam(lamp, 0, 8.22, 0.05, 25.58, 0.047, 0.091);
    const rightWall = face(22.901, 23.19, east);
    rightWall.panel(glass, 0, 6.33, 0.014, 25.39, 3.82, 2, 0.206, 0.21, 0.6);
    rightWall.beam(sand, 0, 8.47, 0, 25.58, 0.43, 0.18);
    for (const [x, z, a] of [
      [9.1, 32.11, west],
      [22.9, 13.88, east],
    ]) {
      const { beam, mark } = face(x, z, a);
      for (const side of [-1, 1]) {
        beam(brass, side * 2.103, 1.83, 0, 0.12, 3.66, 0.18);
        beam(lamp, side * 2.103, 1.83, 0.046, 0.061, 3.66, 0.092);
      }
      beam(sand, 0, 4.08, 0, 4.33, 0.88, 0.18);
      mark(storeSign, 0, 4.08, 0.093, 4.19, 0.829);
    }
  }
  function interior() {
    const stairTurn = label('二楼环廊   →', 2.91, 0.689, green, ivory, '2F   /   READING   GALLERY');
    const sideDoors = [
      { x: 9.49, z: 32.11, a: pi / 2, name: '西门   解放南路  ↑', en: 'WEST   /   JIEFANG   ROAD' },
      { x: 22.51, z: 13.88, a: -pi / 2, name: '东门   东侧街巷  ↑', en: 'EAST   EXIT' },
    ];
    for (const { x, z, a, name, en } of sideDoors) {
      const { beam, mark } = face(x, z, a);
      beam(metal, 0, 3.698, 0.022, 3.649, 0.625, 0.092);
      mark(label(name, 3.561, 0.567, green, ivory, en), 0, 3.698, 0.074, 3.561, 0.567);
      for (const i of [-1, 1]) {
        beam(brass, 2.098 * i, 1.782, 0, 0.096, 3.522, 0.114);
        beam(pathLight, 2.098 * i, 1.796, 0.058, 0.041, 3.471, 0.017);
      }
      for (let i = 0; i < 3; i++) {
        const off = (i * 0.344 + 0.639) * (x < 16 ? 1 : -1);
        for (const s of [-1, 1]) bar(pathLight, x + off, 0.026, z + s * 0.133, 0.061, 0.012, 0.351, a + s * 0.651 * (x < 16 ? -1 : 1));
      }
    }
    for (const x of [15.95, 18.409]) bar(brass, x, 4.523, 23, 0.053, 0.019, 12.44);
    for (const z of [17.315, 28.685]) {
      for (const x of [16.062, 18.298]) bar(pathLight, x, 4.526, z, 0.085, 0.014, 0.559);
    }
    // Mark the opening from the gallery into the central aisle.
    bar(gold, 15.731, 4.523, 23, 0.112, 0.015, 2.353);
    for (const z of [21.779, 24.245]) bar(gold, 15.692, 4.991, z, 0.154, 1.025, 0.07);
    floor(16, 23, 0.012, 13.91, 25.91);
    for (const x of [14.42, 17.58]) bar(brass, x, 0.024, 23, 0.037, 0.009, 25.86);
    for (const z of [13.64, 32.36]) {
      pool(16, 0.036, z, 11, 7.06, '#ffcb7a');
      pool(16, 4.532, z, 12, 7.06, '#ffd7a8');
      // Recessed ceiling rafts, alternating brass blades and recessed light bars.
      for (const y of [4.106, 8.565]) {
        for (let i = 0; i < 25; i++) {
          const x = 10 + i * 0.5;
          const strip = i % 6 === 3;
          bar(strip ? lamp : wood, x, y, z, strip ? 0.105 : 0.157, 0.1, 5.89);
        }
      }
    }
    for (const x of [11.56, 20.44]) {
      bar(wood, x, 8.588, 23, 3.77, 0.063, 11.96);
      for (let i = 0; i < 3; i++) bar(lamp, x + (i - 1) * 1.139, 8.533, 23, 0.098, 0.039, 11.691);
    }
    bar(wood, 17.18, 4.14, 23, 2.92, 0.044, 11.98);
    for (const x of [16.01, 18.35]) {
      bar(lamp, x, 4.111, 23, 0.086, 0.029, 11.973);
      bar(lamp, x, 8.56, 23, 0.124, 0.046, 11.973);
    }
    pool(16, 0.034, 23, 9, 10, '#ffcc9b');
    pool(17, 4.532, 23, 5, 13, '#ffc885');
    for (const [x, z, a] of [
      [11.4, 29.01, 0],
      [20.6, 16.99, pi],
    ]) {
      const { panel, beam, mark } = face(x, z, a);
      panel(shelves, 0, 1.934, 0.02, 3.428, 3.571, 0.865, 1);
      beam(wood, 0, 0.107, 0.078, 3.53, 0.213, 0.119);
      beam(wood, 0, 3.771, 0.078, 3.53, 0.104, 0.119);
      beam(lamp, 0, 3.7, 0.122, 3.407, 0.041, 0.047);
      beam(metal, 0, 2.408, 0.064, 2.988, 0.767, 0.055);
      mark(stairTurn, 0, 2.409, 0.099, 2.91, 0.689);
      for (const u of [-1.721, 1.721]) beam(wood, u, 1.987, 0.068, 0.071, 3.829, 0.148);
      occlusion(x, z, 0, 3.4, 0.5);
    }
    for (const [x, z, a] of [
      [13.209, 25.792, pi / 2],
      [18.791, 20.208, -pi / 2],
    ]) {
      const { beam, mark, panel } = face(x, z, a);
      for (let i = 0; i < 17; i++) {
        const h = 1.236 + i * 0.15;
        beam(brass, (8 - i) * 0.4, h * 0.5, 0, 0.059, h, 0.044);
      }
      beam(metal, 0, 1.05, 0.052, 5.862, 1.836, 0.068);
      if (x < 16) mark(mural, 0, 1.05, 0.092, 5.755, 1.737);
      else panel(shelves, 0, 1.05, 0.092, 5.755, 1.737, 1.26, 0.664);
      beam(lamp, 0, 1.978, 0.056, 5.855, 0.036, 0.062);
    }
    const exit = label('五星广场  ↑', 3.04, 0.618, green, ivory, 'WUXING   SQUARE');
    const gallery = ['北廊   /   五星广场', '南廊   /   解放南路'].map((s) => label(s, 3.24, 0.618, green, ivory));
    const back = label('1F   出口  →', 3.24, 0.618, green, ivory);
    const upstairs = label('↑    2F    环廊', 2.55, 0.473, green, ivory);
    for (const [x, z, a] of [
      [9.496, 18.096, pi / 2],
      [22.504, 27.904, -pi / 2],
    ]) {
      const { beam, mark } = face(x, z, a);
      beam(metal, 0, 2.346, 0.093, 2.64, 0.562, 0.106);
      mark(upstairs, 0, 2.346, 0.152, 2.55, 0.473);
    }
    // A layered reading wall at the north and south landings.
    for (const x of [11.491, 20.509]) {
      const { beam, panel, mark } = face(x, 10.496, 0);
      panel(shelves, 0, 1.956, 0.011, 3.39, 3.711, 0.853, 1);
      for (const v of [-1.704, 1.704]) beam(wood, v, 2.006, 0.058, 0.116, 3.953, 0.131);
      beam(lamp, 0, 3.833, 0.119, 3.599, 0.052, 0.061);
      if (x > 16) panel(shelves, 0, 6.534, 0.024, 3.439, 1.987, 0.88, 0.665);
      else mark(bookWindow, 0, 6.534, 0.024, 3.439, 1.987);
      for (const v of [5.447, 7.621]) beam(wood, 0, v, 0.033, 3.51, 0.163, 0.123);
      for (const v of [-1.749, 1.749]) beam(brass, v, 6.534, 0.047, 0.061, 1.997, 0.112);
      beam(lamp, 0, 7.478, 0.062, 3.439, 0.047, 0.068);
    }
    const rear = face(16, 35.494, pi);
    rear.mark(mural, 0, 6.575, 0.099, 5.193, 3.044);
    rear.beam(wood, 0, 4.801, 0.051, 5.281, 0.449, 0.143);
    rear.beam(wood, 0, 8.236, 0.051, 5.265, 0.228, 0.143);
    rear.beam(lamp, 0, 8.119, 0.116, 5.27, 0.045, 0.052);
    for (const x of [11.81, 20.19]) {
      const { beam, panel } = face(x, 35.49, pi);
      panel(shelves, 0, 1.937, 0.017, 2.85, 3.674, 0.715, 1);
      beam(wood, 0, 3.871, 0.048, 2.916, 0.112, 0.116);
      beam(lamp, 0, 3.813, 0.094, 2.84, 0.038, 0.064);
    }
    face(16, 10.499, 0).mark(exit, 0, 3.839, 0.018, 3.04, 0.618);
    face(16, 35.5, pi).mark(
      label('南门  ↑', 3.04, 0.618, green, ivory, 'SOUTH   EXIT'),
      0,
      3.839,
      0.018,
      3.04,
      0.618,
    );
    // Keep direction boards flush to the landings. Hanging them over the
    // stairs obscures the player when the camera swings behind a landing.
    face(20.509, 10.496, 0).mark(gallery[0], 0, 6.544, 0.063, 3.22, 0.71);
    face(11.4, 34.934, pi).mark(gallery[1], 0, 6.544, 0.012, 3.22, 0.71);
    for (const [x, z, a] of [
      [9.491, 27.469, pi / 2],
      [22.509, 18.531, -pi / 2],
    ]) {
      face(x, z, a).mark(back, 0, 6.743, 0.087, 2.671, 0.588);
    }
    const way = label('阅 读 柳 州', 5.4, 1.204, red, ivory, 'LIU   ·   ZHOU');
    const collection = label('地 方 文 献', 5.4, 1.204, green, ivory, 'LOCAL    HISTORY    COLLECTION');
    for (const [x, a] of [
      [9.491, pi / 2],
      [22.509, -pi / 2],
    ]) {
      const { panel, mark, beam } = face(x, 23, a);
      panel(shelves, 0, 3.96, 0.015, 12.63, 7.91, 3, 2);
      for (let i = 0; i < 4; i++) beam(wood, 0, 1.978 * (i + 1), 0.056, 12.65, 0.093, 0.067);
      mark(x < 16 ? way : collection, 0, 5.95, 0.11, 5.4, 1.204);
    }
  }

  const categories = ['柳州地方志', '自然科学', '文学艺术', '畅销排行', '历史文化', '旅行地图', '童话绘本'].map(
    (t) => label(t, 1.66, 0.353, green, ivory),
  );
  let index = 0;
  function fixture(s: Solid) {
    const { x, y, z, w, d, h } = s;
    const isTable = s.type === 'bookTable';
    const len = Math.max(w, d);
    const depth = Math.min(w, d);
    const a = w > d ? 0 : pi / 2;
    const id = categories[index++ % categories.length];
    occlusion(x, z, y, w, d);
    bar(wood, x, y + h * 0.5, z, w, h, d);
    if (isTable) {
      const end = face(x, z, a + pi / 2);
      for (const sign of [-1, 1]) {
        end.beam(brass, 0, y + 0.48, sign * (len / 2 + 0.012), depth - 0.047, 0.685, 0.02);
        end.beam(wood, 0, y + 0.48, sign * (len / 2 + 0.026), depth - 0.121, 0.594, 0.024);
      }
      face(x, z, a + pi / 2).mark(id, 0, y + 0.48, len / 2 + 0.041, depth * 0.886, Math.min(0.355, depth * 0.208));
      face(x, z, a - pi / 2).mark(id, 0, y + 0.48, len / 2 + 0.041, depth * 0.886, Math.min(0.355, depth * 0.208));
    }
    bar(metal, x, y + 0.07, z, w + 0.006, 0.139, d + 0.006);
    for (const r of [a, a + pi]) {
      const { panel, beam, mark } = face(x, z, r);
      const o = depth / 2;
      panel(shelves, 0, y + h * 0.5 + 0.016, o + 0.007, len - 0.12, h - 0.214, len / 4, isTable ? 0.339 : 1);
      beam(lamp, 0, y + h - 0.036, o + 0.014, len - 0.071, 0.038, 0.048);
      const lines = isTable ? 2 : 6;
      for (let j = 1; j < lines; j++) beam(wood, 0, y + 0.126 + ((h - 0.214) * j) / lines, o + 0.018, len - 0.073, 0.031, 0.031);
      if (!isTable) {
        beam(brass, 0, y + h - 0.283, o + 0.054, 1.737, 0.406, 0.063);
        mark(id, 0, y + h - 0.283, o + 0.095, 1.66, 0.353);
      }
    }
    if (isTable) {
      const { beam } = face(x, z, a);
      const cols = Math.floor(len / 0.34);
      const rows = Math.floor(depth / 0.29);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const u = 0.324 * (i - (cols - 1) / 2);
          const o = 0.285 * (j - (rows - 1) / 2);
          const r = (i + j * 3) % 5;
          beam(cream, u, y + h + 0.039, o, 0.26, 0.078, 0.228);
          beam([stone, metal, brass, slate, scarlet][r], u, y + h + 0.084, o, 0.269, 0.016, 0.232);
          beam(cream, u, y + h + 0.094, o + 0.045, 0.142, 0.004, 0.033);
        }
    }
  }
  const handled = new Set([
    'booksWall',
    'bookRoof',
    'bookArch',
    'bookRail',
    'bookTable',
    'bookStacks',
    'stair',
    'slab',
  ]);
  return (s: Solid) => {
    const { type, x, z, y, w, h, d } = s;
    if (type === 'trade') {
      trade();
      return true;
    }
    if (!inBook(x, z) || !handled.has(type)) return false;
    if (type === 'bookArch') return true; // Built with the paired frontages.
    if (type === 'bookRoof') {
      tower();
      exterior();
      interior();
    } else if (type === 'booksWall') {
      // Inset the street side of each panel to seat its glazing.
      const offX = w < 0.51 ? (x < 16 ? 0.082 : -0.082) : 0;
      const offZ = d < 0.51 ? (z < 23 ? 0.082 : -0.082) : 0;
      bar(sand, x + offX, y + h / 2, z + offZ, w - 2 * Math.abs(offX), h, d - 2 * Math.abs(offZ));
    } else if (type === 'bookRail') {
      const long = w > d;
      const a = long ? 0 : pi / 2;
      const len = Math.max(w, d);
      const n = Math.ceil(len / 0.56);
      const { beam } = face(x, z, a);
      for (let j = 0; j <= n; j++) beam(metal, (j / n - 0.5) * (len - 0.064), y + h / 2, 0, 0.059, h, 0.067);
      beam(wood, 0, y + h - 0.052, 0, len, 0.104, 0.164);
      beam(lamp, 0, y + h - 0.118, 0, len, 0.036, 0.12);
      beam(metal, 0, y + 0.112, 0, len, 0.182, 0.119);
      beam(brass, 0, y + h * 0.52, 0, len, 0.042, 0.061);
    } else if (type === 'bookStacks' || type === 'bookTable') fixture(s);
    else if (type === 'stair') {
      bar(wood, x, y + h / 2, z, w, h, d);
      bar(metal, x, y + 0.068, z, w + 0.013, 0.134, d);
      bar(cream, x, y + h - 0.039, z, w, 0.079, d + 0.003);
      bar(lamp, x, y + h - 0.062, z + ((x < 16 ? -1 : 1) * d) / 2, w - 0.19, 0.026, 0.02);
    } else if (type === 'slab') {
      bar(metal, x, y + h / 2, z, w, h, d);
      floor(x, z, y + h + 0.008, w, d);
    }
    return true;
  };
}
