import * as T from 'three';
import { basic, paint, std, texture } from './materials';
import { streetFinish } from './street-finishes';
import type { mall } from './mall';
import { compact, recoveryGraphics } from './mobile-profile';
import { windows, foodBays, tenantKeys, type Tenant, type Photo, type Home, districtAt } from './frontage-plan';
import { fqStairs } from './fq-plan';

type Cube = Parameters<typeof mall>[0];
type Quad = Parameters<typeof mall>[1];
type Mat = T.Material;
type Grid = [Mat, number, number, number];
export type WallFrame = {
  X: (u: number, v?: number) => number;
  Z: (u: number, v?: number) => number;
  rot: number;
  box: Cube;
  front: Quad;
};
const pi = Math.PI;
const inks = {
  pine: ['#113c38', '#ffebbc'],
  milk: ['#fae4bf', '#833626'],
  rose: ['#87465c', '#fff3d6'],
  walnut: ['#462621', '#ffc774'],
  chili: ['#a8291a', '#fff1bb'],
  gold: ['#e9ad48', '#48251b'],
  wine: ['#5b2431', '#ffdaad'],
  sea: ['#12415e', '#b1edfa'],
};
const cols = 4;
// Narrow returns on corner bays have room for a handwritten board. They
// occupy two extra rows on the shop atlas, including the old steel gates.
const boards = {
  freeze: ['炒冰', '芒果', '西瓜', '火龙果'],
  pot: ['夜粥', '皮蛋瘦肉', '生滚牛肉', '砂锅虾粥'],
  milk: ['米露', '黑糯米', '桂花', '红豆'],
  tea: ['花茶', '茉莉', '柠檬', '金桔'],
  tang: ['糖水', '红豆沙', '绿豆沙', '陈皮'],
  duck: ['鸭脚煲', '加鸭脚', '加芋头', '加腐竹'],
  rolls: ['卷粉', '香菇', '叉烧', '酸笋'],
  post: ['代寄', '选卡片', '写地址', '盖邮戳'],
  studio: ['冲印', '证件照', '胶卷冲洗', '照片过塑'],
  coffee: ['咖啡', '手冲', '拿铁', '冰美式'],
  fruit: ['时鲜', '杨桃', '青芒', '番石榴'],
  noodle: ['煮粉', '二两', '三两', '加煎蛋'],
  syrup: ['糖水', '木薯', '汤圆', '西米'],
  rice: ['鲜粉', '切粉', '榨粉', '卷粉'],
  fine: ['花房', '鲜切花', '干花', '花束'],
} as const;
const blades = Object.keys(boards);
const boardCols = blades.length + 1;
const steelDoor = blades.length;
const rows = Math.ceil(tenantKeys.length / (2 * cols)) * 2 + 2;
function sideDisplays(c: CanvasRenderingContext2D, w: number, h: number) {
  for (let i = 0; i < boardCols; i++) {
    c.save();
    c.translate(w * i, h * (rows / 2 - 1));
    if (i < blades.length) {
      const [heading, ...foods] = boards[blades[i] as keyof typeof boards];
      c.fillStyle = i % 3 === 1 ? '#482628' : '#153833';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffcc76';
      c.font = 'bold 32px KaiTi, STKaiti, serif';
      c.fillText(heading, w / 2, 40, w - 28);
      c.strokeStyle = '#cd9656';
      c.lineWidth = 2;
      c.strokeRect(7, 8, w - 14, h - 16);
      c.fillRect(16, 65, w - 32, 2);
      c.fillStyle = '#ffebcc';
      c.font = 'bold 22px "Microsoft YaHei", sans-serif';
      foods.forEach((label, j) => c.fillText(label, w / 2, 91 + 39 * j, w - 22));
    } else {
      c.fillStyle = '#2a4441';
      c.fillRect(0, 0, w, h);
      for (const x of [5, w / 2 + 2]) {
        c.fillStyle = '#567975';
        c.fillRect(x, 6, w / 2 - 7, h - 12);
        c.fillStyle = '#233e39';
        c.fillRect(x + 6, 12, w / 2 - 19, 99);
        c.strokeStyle = '#8ca29d';
        c.lineWidth = 3;
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          c.moveTo(x + 6, 29 + 31 * k);
          c.lineTo(x + 27, 13 + 31 * k);
          c.lineTo(x + 47, 29 + 31 * k);
          c.lineTo(x + 27, 45 + 31 * k);
          c.closePath();
          c.stroke();
        }
        c.strokeRect(x + 7, 121, w / 2 - 21, 73);
        c.fillStyle = '#425d59';
        for (let k = 0; k < 11; k++) c.fillRect(x + 10, 126 + 6 * k, 33, 3);
      }
    }
    c.restore();
  }
}
// One texture for all signboards. Crop the painted fascia independently
// of the window so narrow family businesses retain readable characters.
function lettering() {
  const w = 488;
  const h = 106;
  return basic(
    '#fff8f0',
    paint(cols * w, rows * h, (c) => {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      sideDisplays(c, (w * cols) / boardCols, h * 2);
      tenantKeys.forEach((id, i) => {
        const [title, , palette, sub] = windows[id];
        const [paper, ink] = inks[palette];
        const kind = ['rose', 'milk'].includes(palette) ? 0 : ['wine', 'walnut', 'pine'].includes(palette) ? 1 : 2;
        c.save();
        c.translate((i % cols) * w, Math.floor(i / cols) * h);
        c.fillStyle = paper;
        c.fillRect(0, 0, w, h);
        const glow = c.createLinearGradient(0, 0, 0, h);
        glow.addColorStop(0, '#12142171');
        glow.addColorStop(0.39, '#fff7cf03');
        glow.addColorStop(1, '#1503102e');
        c.fillStyle = glow;
        c.fillRect(0, 0, w, h);
        c.strokeStyle = ink;
        c.fillStyle = ink;
        c.lineWidth = 2;
        if (kind === 0) {
          for (const x of [60, w - 60]) {
            c.beginPath();
            c.moveTo(x, 34);
            c.quadraticCurveTo(x, 51, x + 16, 53);
            c.quadraticCurveTo(x, 55, x, 72);
            c.quadraticCurveTo(x, 55, x - 16, 53);
            c.quadraticCurveTo(x, 51, x, 34);
            c.fill();
          }
          c.font = 'bold 55px "Songti SC", SimSun, serif';
          c.fillText(title.split('').join(' '), w / 2, 41, 294);
          c.font = '20px "Microsoft YaHei", sans-serif';
          c.fillText(sub, w / 2, 82);
        } else if (kind === 1) {
          c.strokeRect(11, 8, w - 22, h - 16);
          c.lineWidth = 1;
          c.strokeRect(16, 12, w - 32, h - 24);
          c.font = 'bold 68px KaiTi, STKaiti, serif';
          c.fillText(title.split('').join(' '), w / 2, 56, w - 94);
        } else {
          for (const y of [12, 92]) c.fillRect(15, y, 41, 3);
          c.font = '900 61px "Microsoft YaHei", sans-serif';
          c.fillText(title, 184, 54, 264);
          c.font = 'bold 22px "Microsoft YaHei", sans-serif';
          c.strokeRect(330, 31, 139, 46);
          c.fillText(sub, 400, 55, 126);
        }
        c.restore();
      });
    }),
  );
}

export function frontage(lane: Mat, ...[cube, quad, pool]: Parameters<typeof mall>) {
  const signs = lettering();
  const coat = streetFinish(quad);
  const shop = basic('#fff9ee', texture('neighbours58.png'));
  const wall = basic('#b0bdd3', texture('courts58.png'));
  const art = basic('#fff3df', texture('riverpaint58.png'));
  const wares = basic('#fff6df', texture('artisan58.png'));
  const snacks = basic('#ffe9d2', texture('snacks50.png'));
  const scenes = basic('#f7edda', texture('storefront48.png'));
  // The opposing building is sampled with a reflected eye ray. This
  // reuses the existing facade sheet without a second capture camera.
  if (!compact) for (const window of [shop, wares, scenes, snacks]) {
    window.onBeforeCompile = shader => {
      shader.uniforms.opposite = { value: wall.map };
      shader.vertexShader = `varying vec3 frontPoint,faceAxis;
      ${shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        frontPoint=position;
        faceAxis=normal;
      `)}`;
      shader.fragmentShader = `uniform sampler2D opposite;
        varying vec3 frontPoint,faceAxis;
        ${shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
          vec3 ray=frontPoint-cameraPosition;
          vec3 n=normalize(faceAxis);
          vec3 r=reflect(normalize(ray),n);
          float c=abs(dot(r,n));
          float range=1.-smoothstep(9.,22.,length(ray));
          vec3 q=frontPoint+r*(6.27/max(.252,c));
          float s=q.x-q.z;
          vec2 glass=fract(vec2(s*.081,q.y*.147));
          vec2 frontUV=vec2(.008+glass.x*.984,.348+glass.y*.626);
          vec3 building=texture2D(opposite,frontUV).rgb;
          vec2 bulb=vec2(fract(s*.346)-.5,(q.y-4.62)*.312);
          float halo=max(0.,1.-length(bulb)*5.);
          float gloss=.062+.226*pow(1.-c,2.);
          vec3 reflection=building*vec3(.74,.94,1.13)+vec3(.03,.041,.055);
          float shade=.19+.81*smoothstep(-.71,-.17,r.y);
          float curb=.64+.36*smoothstep(.0,.58,frontPoint.y);
          vec3 view=diffuseColor.rgb*curb*(.8+.24*shade);
          view=mix(view,reflection,gloss*shade);
          view+=vec3(1.,.63,.22)*halo*halo*gloss;
          diffuseColor.rgb=mix(diffuseColor.rgb,view,range);
        `)}`;
    };
  }
  const tile = (i: number): Grid => [shop, 3, 3, i];
  const photos: Record<Photo, Grid> = {
    cards: tile(0),
    cream: tile(1),
    lilac: tile(2),
    roast: tile(3),
    pot: tile(4),
    fruit: tile(5),
    motor: tile(6),
    entry: tile(7),
    cloth: tile(8),
    teaHouse: [wares, 3, 3, 1],
    weave: [wares, 3, 3, 2],
    grains: [wares, 3, 3, 3],
    pages: [wares, 3, 3, 4],
    tools: [wares, 3, 3, 5],
    grill: [scenes, 2, 3, 0],
    books: [scenes, 2, 3, 4],
    lounge: [scenes, 2, 3, 2],
    cake: [scenes, 2, 3, 5],
    bun: [snacks, 2, 2, 0],
    soup: [snacks, 2, 2, 1],
    steam: [snacks, 2, 2, 2],
    syrup: [snacks, 2, 2, 3],
    pickle: [lane, 3, 3, 3],
    flower: [lane, 3, 3, 6],
  };
  const leaves = new T.MeshLambertMaterial({
    map: texture('branch.png'),
    color: '#8ac274',
    alphaTest: 0.41,
    side: T.DoubleSide,
  });
  const ink = std('#213139');
  const pine = std('#1e534f');
  const walnut = std('#744837');
  const red = std('#9c3927');
  const oat = std('#dec59a');
  const brass = std('#bb8b53');
  const stone = std('#8e918a');
  const chalk = std('#cabeb2');
  const aluminium = std('#637783');
  const warm = basic('#ffd585');
  const ice = basic('#c8f0ee');
  const reveal = std('#1c2025');
  const tileFace = (id: number): Grid => [wall, 3, 3, id];

  function facade({ X, Z, box, front, rot }: WallFrame) {
    // All dimensions in metres. v is the distance in front of the existing
    // wall. Aim for at most 23 cm at player height (inside collision skin).
    const beam = (m: Mat, u: number, y: number, v: number, w: number, h: number, d: number) => box(m, X(u, v), y, Z(u, v), w, h, d, rot);
    const panel = ([m, nx, ny, id]: Grid, u: number, y: number, v: number, w: number, h: number, flip = false) => {
      // Insets keep adjacent photos, and especially the original painted shop
      // names in the older atlas, outside the sample even at grazing angles.
      const dx = m === art ? 0.006 : m === signs ? 0.008 : 0.031;
      const top = m === lane ? 0.29 : m === signs ? 0.036 : 0.019;
      const bottom = m === signs ? 0.037 : 0.015;
      front(
        m,
        X(u, v),
        y,
        Z(u, v),
        w,
        h,
        rot,
        ((flip ? -1 : 1) * (1 - dx * 2)) / nx,
        (1 - top - bottom) / ny,
        ((id % nx) + (flip ? 1 - dx : dx)) / nx,
        (ny - 1 - Math.floor(id / nx) + bottom) / ny,
      );
    };
    const narrow = (id: number, u: number, y: number, v: number, w: number, h: number) => panel([signs, boardCols, rows / 2, boardCols * (rows / 2 - 1) + id], u, y, v, w, h);
    const jacket = (u: number, w: number, y: number, frame: Mat, light: Mat, depth: number) => {
      // A projecting segmented rain hood. Hold it above jumps and leave the
      // underside visible when looking down the road, even on the compact kit.
      beam(frame, u, y, depth / 2, w, 0.112, depth);
      beam(frame, u, y - 0.105, depth - 0.036, w, 0.164, 0.067);
      beam(light, u, y - 0.171, depth + 0.001, w - 0.048, 0.026, 0.025);
      if (!compact) {
        for (const d of [-1, 1]) beam(ink, u + d * (w * 0.5 - 0.15), y - 0.124, depth * 0.45, 0.064, 0.143, depth * 0.88);
      }
    };
    // Small objects are built in wall coordinates so even the slopes down
    // to the river keep their shelves, grilles and cables level.
    function utilities(key: Home, u: number, width: number, hash: number, frame: Mat) {
      const side = hash % 2 === 0 ? 1 : -1;
      const pos = u + side * width * 0.29;
      const area = districtAt(X(u), Z(u));
      const yard = area === 'yard' || area === 'print';
      const small = compact || width < 4.09;
      if (key === 'shutter') {
        const base = 3.621 + (hash % 4) * 0.076;
        beam(frame, u, base, 0.133, width - 0.19, 0.291, 0.284);
        if (hash % 3 && !small) {
          beam(ink, u, base - 0.23, 0.116, 0.79, 0.178, 0.176);
          beam(ice, u, base - 0.269, 0.211, 0.68, 0.066, 0.063);
          beam(ink, u + width * 0.332, 1.329, 0.087, 0.122, 0.209, 0.098);
        }
        return;
      }
      const isNotice = key === 'tiles' && hash % 3 !== 0 && width > 4;
      if (isNotice) {
        const board = u - side * width * 0.098;
        beam(pine, board, 1.711, 0.112, 2.038, 1.151, 0.12);
        beam(ink, board, 1.718, 0.17, 1.931, 1.049, 0.03);
        for (let j = 0; j < 4; j++) {
          const offset = board - 0.677 + j * 0.457;
          const h = 1.703 + ((j * 5 + hash) % 3) * 0.07;
          beam((j + hash) % 2 ? oat : chalk, offset, h, 0.195, 0.394, 0.615, 0.013);
          if (small) continue;
          beam(red, offset, h + 0.228, 0.209, 0.266, 0.054, 0.017);
          for (let k = 0; k < 4; k++) beam(ink, offset, h + 0.106 - k * 0.061, 0.207, k === 3 ? 0.112 : 0.306, 0.024, 0.009);
        }
        beam(pine, board, 2.324, 0.138, 2.212, 0.105, 0.278);
      } else {
        const n = yard && !small ? 3 : 1;
        for (let j = 0; j < n; j++) {
          const p = pos - side * j * 0.529;
          beam(j % 2 ? stone : aluminium, p, 1.69, 0.08, 0.49, 0.684, 0.184);
          beam(ink, p, 1.83, 0.175, 0.28, 0.153, 0.022);
          beam(frame, p + 0.131, 2.83, 0.108, 0.042, 1.644, 0.054);
          if (!small) {
            beam(chalk, p, 1.861, 0.19, 0.153, 0.058, 0.018);
            beam(ink, p - 0.078, 0.72, 0.06, 0.045, 1.31, 0.045);
          }
        }
      }
      beam(frame, u, 3.67, 0.098, width, 0.048, 0.053);
      if (!yard || small || isNotice) return;
      const sill = u - side * width * 0.228;
      const span = Math.min(width * 0.369, 2.275);
      beam(stone, sill, 1.896, 0.071, span, 1.662, 0.122);
      panel(tileFace(hash % 2), sill, 1.913, 0.143, span - 0.121, 1.536, hash % 3 === 0);
      beam(frame, sill, 1.065, 0.097, span + 0.145, 0.099, 0.247);
      beam(frame, sill, 2.752, 0.207, span + 0.244, 0.108, 0.452);
      for (let j = 0; j < 7; j++) beam(ink, sill + (j - 3) * span * 0.134, 1.9, 0.169, 0.038, 1.582, 0.039);
    }
    const residence = (key: Home, u: number, span: number, hash: number) => {
      const w = span - 0.023;
      const fish = key === 'fish';
      const door = key === 'door' || key === 'gate';
      const id = key === 'tiles' || key === 'door' ? 7 : key === 'shutter' ? 6 : 8;
      const border = id === 8 ? ink : stone;
      // Split wide courtyard walls at an actual brick pier.
      const count = w > 6.2 && !fish ? 2 : 1;
      for (let k = 0; k < count; k++) {
        panel(fish ? [art, 1, 2, 0] : tileFace(id), u + w * ((k + 0.5) / count - 0.5), 2.13, 0, w / count, 4.26, k % 2 === 1);
      }
      if (count > 1) beam(border, u, 2.13, 0.032, 0.156, 4.26, 0.108);
      beam(border, u - span / 2 + 0.08, 2.13, 0.054, 0.17, 4.26, 0.16);
      beam(ink, u, 0.112, 0.062, w, 0.224, 0.126);
      if (fish) {
        beam(pine, u, 4.02, 0.108, w, 0.3, 0.284);
        beam(warm, u, 3.872, 0.244, w - 0.22, 0.046, 0.051);
        pool(X(u, 1), 0.02, Z(u, 1), 5, 7, '#fc9457');
      } else if (door) {
        const width = Math.min(span - 0.62, key === 'door' ? 2.83 : 2.07);
        const pos = u + (hash % 2 ? 1 : -1) * Math.min((span - width) / 2 - 0.245, 0.72);
        const y = key === 'door' ? 2.85 : 2.54;
        const gate = key === 'gate';
        if (gate) {
          narrow(steelDoor, pos, y * 0.5, 0.049, width, y);
          beam(ink, pos, y / 2, 0.086, 0.074, y, 0.082);
          for (const e of [-1, 1]) beam(brass, pos + e * 0.111, 1.148, 0.119, 0.043, 0.283, 0.048);
        } else panel(photos.entry, pos, y * 0.5, 0.041, width, y, hash % 2 === 0);
        for (const e of [-1, 1]) beam(chalk, pos + e * (width * 0.5 + 0.047), y / 2, 0.08, 0.146, y, 0.171);
        beam(border, pos, y + 0.102, 0.3, width + 0.58, 0.21, 0.65);
        if (!gate) {
          beam(ice, pos, y - 0.051, 0.36, 0.64, 0.051, 0.12);
          for (let j = -4; j <= 4; j++) beam(ink, pos + width * (j / 10), y * 0.5, 0.109, j ? 0.039 : 0.086, y, 0.042);
          for (const l of [0.26, 1.22, 2.29]) beam(ink, pos, l, 0.112, width, 0.047, 0.057);
          beam(ink, pos, 0.144, 0.091, width, 0.288, 0.101);
        }
      } else if (!recoveryGraphics) utilities(key, u, w, hash, border);
    };

    function trade(key: Tenant, u: number, span: number, hash: number) {
      const [, photo, palette] = windows[key];
      const area = districtAt(X(u), Z(u));
      const cold = palette === 'sea';
      const soft = palette === 'rose' || palette === 'milk';
      const frame = soft ? oat : cold ? aluminium : palette === 'pine' ? pine : palette === 'chili' ? red : walnut;
      const light = cold ? ice : warm;
      const width = span - 0.14;
      const alley = area === 'goldfish';
      const snack = alley && rot === pi && Math.abs(Z(u) + 107) < 0.1;
      const height = snack ? 2.976 : 2.81 + (hash % 5) * 0.083;
      // A narrower window on wide premises leaves room for a real side return.
      const win = Math.min(width - 0.174, 4.83 + (hash % 8) * 0.119);
      const extra = width - win;
      const side = hash % 2 ? 1 : -1;
      const offset = extra > 1.22 ? side * (extra / 2 - 0.139) : 0;
      const cx = u + offset;
      const gap = u - side * ((span - extra) / 2);
      const door = ['cream', 'cards', 'books', 'lilac', 'lounge', 'pages', 'teaHouse', 'weave'].includes(photo);
      if (extra > 0.4) {
        // A solid return at the end of the glazing. Avoid half a metre of dark
        // void where the back window is narrower than the original frontage.
        for (const e of [-1, 1]) {
          const w = extra / 2 - e * offset;
          if (w > 0) beam(door ? frame : chalk, u + e * ((width - w) / 2), height / 2, 0.03, w, height, 0.088);
        }
        if (extra > 1.22) {
          const board = blades.indexOf(key);
          const edge = extra - 0.368;
          if (board >= 0) {
            // A protected menu board, not a second shop or an interaction sign.
            panel(tileFace(8), gap, height * 0.5, 0.079, edge, height);
            const mw = Math.min(1.17, edge - 0.137);
            beam(walnut, gap, 1.478, 0.112, mw + 0.084, 2.07, 0.065);
            narrow(board, gap, 1.478, 0.152, mw, 1.991);
            beam(light, gap, 2.574, 0.148, mw * 0.83, 0.035, 0.127);
          } else if (photo === 'motor') {
            panel(tileFace(6), gap, height / 2, 0.078, edge, height);
            if (!compact) for (let j = 0; j < 3; j++) beam(aluminium, gap, 0.46 + j * 0.76, 0.131, edge, 0.126, 0.087);
          } else if (door || hash % 3 === 0) {
            panel(tileFace(7), gap, height * 0.5, 0.082, edge, height);
            narrow(steelDoor, gap, 1.221, 0.102, Math.min(edge, 1.79), 2.442);
            beam(frame, gap, 2.485, 0.127, edge + 0.054, 0.102, 0.176);
          } else {
            panel(tileFace(hash % 3 === 2 ? 7 : 8), gap, height * 0.5, 0.083, edge, height);
            beam(brass, gap, 1.806, 0.139, 0.137, 0.729, 0.124);
            beam(light, gap, 1.806, 0.195, 0.094, 0.623, 0.074);
          }
        }
      }
      panel(photos[photo], cx, height / 2, 0.016, win, height, hash % 3 === 0 && photos[photo][0] !== lane);
      beam(reveal, u, height + (4.26 - height) * 0.5, 0.026, width, 4.26 - height, 0.125);
      for (const e of [-1, 1]) beam(frame, cx + e * (win / 2), height / 2, 0.097, 0.154, height, 0.211);
      beam(ink, u - span / 2, 2.13, 0.058, 0.162, 4.26, 0.158);
      const low = (area === 'night' && Math.abs(Z(u) - 31) < 0.07) || alley;
      const top = low ? 3.943 : 4.165;
      const board = Math.min(width - 0.06, soft ? 4.31 : snack ? 4.82 : 5.53);
      const base = height + 0.064;
      const sy = (top + base) / 2;
      beam(frame, u, sy, 0.116, width, top - base + 0.114, 0.231);
      panel([signs, cols, rows, tenantKeys.indexOf(key)], u, sy, 0.246, board, top - base);
      beam(light, u, height + 0.011, 0.177, width - 0.14, 0.031, 0.099);
      if (door) {
        const split = cx - side * win * 0.196;
        beam(frame, split, height / 2, 0.112, 0.074, height, 0.142);
        beam(brass, split - side * 0.13, 1.22, 0.144, 0.034, 0.573, 0.056);
        beam(frame, cx + side * win * 0.151, 0.15, 0.101, win * 0.69, 0.29, 0.157);
        if (!compact) beam(frame, cx, 2.411, 0.119, win, 0.048, 0.082);
      } else if (photo !== 'motor') {
        const bar = photo === 'fruit' ? 0.36 : photo === 'roast' ? 0.49 : 0.294;
        beam(frame, cx, bar / 2, 0.11, win, bar, 0.212);
        beam(aluminium, cx, bar + 0.025, 0.106, win, 0.063, 0.234);
      }
      if (alley) {
        const sill = door ? 0.29 : photo === 'fruit' ? 0.36 : photo === 'roast' ? 0.49 : 0.294;
        const ledge = door ? win * 0.69 : win;
        const center = door ? cx + side * win * 0.151 : cx;
        const frontOffset = door ? 0.194 : 0.224;
        const strips = Math.ceil(ledge / 1.315);
        for (let j = 0; j < strips; j++) {
          const k = center + ((j + 0.5 - strips / 2) * ledge) / strips;
          coat(cold || palette === 'pine' ? 8 : 4, X(k, frontOffset), sill / 2, Z(k, frontOffset), ledge / strips, sill, rot, 1, sill / 1.31, 0, 0.143);
        }
        beam(ink, center, 0.049, frontOffset + 0.006, ledge, 0.087, 0.033);
        beam(brass, center, sill - 0.027, frontOffset + 0.012, ledge, 0.021, 0.037);
        for (const sign of [-1, 1]) {
          const at = cx + sign * (win / 2 - 0.061);
          beam(ink, at, height / 2, 0.194, 0.053, height, 0.043);
          beam(aluminium, at + sign * 0.035, height / 2, 0.213, 0.017, height, 0.012);
          beam(ink, u, sy + sign * ((top - base) / 2 + 0.013), 0.238, width, 0.058, 0.078);
        }
        beam(brass, u, base + 0.032, 0.256, width - 0.054, 0.018, 0.027);
        if (!compact) for (let k = 0; k < 6; k++) {
          const pos = u + (width - 0.207) * (k / 5 - 0.5);
          beam(stone, pos, top + 0.008, 0.283, 0.029, 0.029, 0.023);
        }
      }
      if (!alley && area !== 'night' && (area === 'morning' || hash % 4 === 0)) {
        jacket(u, width, 4.205, frame, light, 0.62 + (hash % 3) * 0.155);
      }
      const menuId = blades.indexOf(key);
      if (menuId >= 0 && (alley || area === 'night') && extra <= 1.22 && key !== 'post') {
        const a = cx + side * (win / 2 - 0.524);
        beam(walnut, a, 1.607, 0.181, 0.659, 1.151, 0.071);
        narrow(menuId, a, 1.607, 0.226, 0.603, 1.093);
        beam(ink, a, 2.564, 0.153, 0.028, 0.781, 0.041);
      }
      if (key === 'post') {
        // Green wall box beside the postcard display. The viewing slit faces out.
        const a = u - side * (width / 2 - 0.526);
        beam(pine, a, 1.12, 0.148, 0.713, 0.927, 0.218);
        beam(ink, a, 1.332, 0.263, 0.491, 0.097, 0.022);
        beam(brass, a, 1.405, 0.27, 0.56, 0.034, 0.065);
        beam(oat, a, 1.017, 0.26, 0.291, 0.179, 0.021);
        beam(pine, a, 1.585, 0.16, 0.77, 0.046, 0.268);
      }
      if (alley || area === 'night' || door || photo === 'grill') {
        pool(X(u, 1.17), 0.016, Z(u, 1.17), span + 0.9, span + 0.9, cold ? '#55d7ec' : palette === 'rose' ? '#ff91af' : '#ff943d');
      }
    }

    // These counters have their own projections and signage in food.ts.
    function counter(u: number, span: number) {
      const idx = foodBays.findIndex((p) => Math.abs(p.x - X(u)) < 0.09 && Math.abs(p.z - Z(u)) < 0.09);
      panel(photos[foodBays[idx].photo], u, 1.593, 0, span - 0.107, 3.186);
      beam(ink, u - span * 0.5, 2.13, 0.063, 0.18, 4.26, 0.211);
      beam(warm, u, 3.14, 0.083, span - 0.145, 0.034, 0.114);
    }

    function homes(length: number, height: number, levels: number, hash: number) {
      if (height < 6.83 || (recoveryGraphics && hash % 2)) return false;
      const area = districtAt(X(0), Z(0));
      const old = area === 'yard' || area === 'morning' || area === 'print';
      // Replace the lower courses only. The repeated material above them
      // starts on a full floor and its UV count is reduced accordingly.
      if ((area === 'shops' && hash % 4 !== 0) || (!old && area !== 'goldfish' && hash % 3 === 0)) return false;
      const level = (height - 4.4) / levels;
      const count = Math.max(1, Math.round(length / (3.35 + (hash % 6) * 0.193)));
      const floors = Math.min(levels, compact ? 1 : levels < 4 ? 2 : 1);
      const w = length / count;
      const style = (old ? [0, 1, 3, 4, 0, 3] : [2, 0, 5, 3, 5, 2])[hash % 6];
      const rib = style === 1 || style === 3 ? stone : style === 4 ? walnut : aluminium;
      for (let j = 0; j < count; j++) {
        const left = w * j - length * 0.5;
        const u = left + w * 0.5;
        for (let k = 0; k < floors; k++) {
          const style2 = (j + k + Math.floor(hash / 256)) % 3 !== 1 ? style : [5, 3, 0, 1, 8, 0][style];
          panel(tileFace(style2), u, 4.4 + level * (k + 0.5), 0, w, level, (Math.floor(hash / 4096) + j + k) % 3 === 0);
        }
        if (j % 3 === 1) {
          beam(rib, left, 4.4 + level * floors * 0.5, 0.072, 0.117, level * floors, 0.144);
        }
        if (!compact && hash % 3 !== 0 && j % 2 === 0) {
          const offset = 4.4 + level * 0.18;
          const edge = w * 0.89;
          beam(rib, u, offset, 0.156, edge, 0.109, 0.374);
          beam(ink, u, offset + 0.72, 0.304, edge, 0.052, 0.056);
          for (const q of [-0.487, 0, 0.487]) beam(ink, u + edge * q, offset + 0.35, 0.304, 0.036, 0.73, 0.044);
        }
        // Do not wrap a balcony/photo around every opening. An unbroken
        // length of blank tile, drain or sill is part of the building too.
        const seed = Math.floor(hash / 541) + j * 31;
        if (recoveryGraphics || (compact && (seed % 5 || !old))) continue;
        const dry = old && seed % 11 === 1;
        const flowers = (area === 'goldfish' && seed % 3 !== 0) || (old && seed % 8 === 4);
        const exterior = 4.4 + level * 0.172;
        if (dry && !compact) {
          // A metal drying rail, short hangers and towels on the service
          // courts. End brackets remain attached to the same window bay.
          const rail = exterior + level * 0.49;
          const wide = w * 0.79;
          for (const e of [-1, 1]) beam(ink, u + e * wide * 0.491, rail, 0.331, 0.061, 0.056, 0.76);
          beam(aluminium, u, rail, 0.698, wide + 0.11, 0.063, 0.05);
          for (let k = 0; k < 3; k++) {
            const off = u + (k - 1) * wide * 0.291;
            const drop = 0.69 + ((seed + k) % 5) * 0.097;
            const cloth = [oat, pine, red, chalk, aluminium][(k + seed) % 5];
            beam(cloth, off, rail - drop * 0.49, 0.706, wide * 0.218, drop, 0.078);
            beam(k === 2 ? aluminium : chalk, off, rail - drop + 0.116, 0.743, wide * 0.216, 0.054, 0.018);
          }
        } else if (flowers) {
          const off = u + (seed % 2 ? 1 : -1) * w * 0.183;
          const base = exterior + 0.083;
          beam(rib, off, base, 0.297, w * 0.541, 0.116, 0.628);
          beam(seed % 2 ? walnut : red, off, base + 0.179, 0.393, w * 0.445, 0.319, 0.304);
          beam(oat, off, base + 0.307, 0.399, w * 0.465, 0.063, 0.347);
          for (const s of [-1, 1]) {
            const a = off + s * w * 0.103;
            front(leaves, X(a, 0.428), base + 0.556, Z(a, 0.428), w * 0.396, 0.852, rot + s * 0.147, s, 1);
            if (!compact && seed % 2 === 0) {
              front(leaves, X(a, 0.641), base - 0.052, Z(a, 0.641), w * 0.292, 0.996, rot, s, -1);
            }
          }
        } else if (old && seed % 9 === 3) {
          // Outdoor compressor, dark intake louvres and a pipe returning
          // to the wall. Not part of the collision or camera mesh.
          const pos = u - w * 0.242;
          beam(ink, pos, exterior, 0.23, 1.02, 0.078, 0.49);
          beam(chalk, pos, exterior + 0.36, 0.218, 0.92, 0.667, 0.421);
          beam(ink, pos - 0.086, exterior + 0.36, 0.439, 0.658, 0.55, 0.038);
          if (!compact) for (let k = 1; k < 7; k++) beam(aluminium, pos - 0.086, exterior + 0.079 + k * 0.077, 0.468, 0.681, 0.034, 0.053);
          beam(stone, pos + 0.517, exterior + 0.38, 0.139, 0.128, 0.079, 0.292);
        }
      }
      const top = 4.4 + level * floors;
      if (old && length >= 5.88 && !compact && hash % 4 !== 1) {
        const pos = (hash % 2 ? 1 : -1) * (length * 0.5 - 0.305);
        beam(aluminium, pos, (top + 4.4) * 0.5, 0.184, 0.103, top - 4.4, 0.113);
        beam(rib, pos, 4.442, 0.211, 0.158, 0.13, 0.222);
        beam(aluminium, pos, 2.191, 0.163, 0.113, 4.379, 0.11);
        for (const y of [0.49, 3.301, top - 0.471]) beam(stone, pos, y, 0.127, 0.148, 0.08, 0.244);
      }
      beam(rib, 0, top - 0.012, 0.06, length + 0.147, 0.154, 0.271);
      return top;
    }
    return { residence, trade, counter, homes };
  }

  // The stair's back was a featureless grey dead end. The view towards the
  // river now wraps onto the existing solid rising end. Leave both routes
  // around it unobstructed. The light battens follow the sloping underside.
  const { x, z, dz, width } = fqStairs[1];
  const end = z + dz * 12;
  cube(pine, x, 2.061, end - 0.038, width - 0.01, 4.086, 0.073);
  cube(walnut, x, 1.84, end - 0.102, width - 0.13, 2.114, 0.072);
  quad(art, x, 1.867, end - 0.15, width - 0.26, 1.87, pi, 0.981, 0.484, 0.01, 0.008);
  for (const y of [0.884, 2.855]) cube(brass, x, y, end - 0.151, width - 0.14, 0.048, 0.039);
  cube(ink, x, 3.081, end - 0.163, width - 0.031, 0.193, 0.238);
  cube(warm, x, 2.996, end - 0.264, width - 0.127, 0.057, 0.045);
  for (const dir of [-1, 1]) {
    cube(pine, x + dir * 1.68, 4.06, end - 4, 0.175, 0.166, 7.947);
    cube(warm, x + dir * 1.68, 3.971, end - 4, 0.075, 0.048, 7.831);
  }
  for (let j = 0; j < 4; j++) cube(walnut, x, 4.105, end - 0.92 - j * 2.012, 3.32, 0.083, 0.105);
  pool(x, 0.02, end - 0.93, 4.69, 5.4, '#ec8a41');
  return facade;
}
