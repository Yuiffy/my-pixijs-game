import * as T from 'three';
import { basic, paint } from './materials';
import { random } from './world';

// Fictitious trading names. The collection in the windows is intentionally
// dominated by clothes and accessories, as in the local reopening photographs.
export const tenants = [
  ['春柳', 'SPRING', '#86293f', '#ffe8b8', 0],
  ['南风衣橱', 'NAN FENG', '#f7f2df', '#5e4732', 1],
  ['六月布衣', 'JUNE', '#344547', '#fcead7', 2],
  ['街角牛仔', 'DENIM', '#273859', '#f1f7fb', 3],
  ['小满鞋铺', 'XIAOMAN', '#713023', '#fff3b0', 4],
  ['米粒箱包', 'MILI', '#37544e', '#ffe8b7', 5],
  ['小南通信', '手机维修', '#da382f', '#fff7d7', 6],
  ['纸上春天', '文具礼品', '#fff2bb', '#844735', 7],
  ['花季', 'BLOOM', '#ffdfcf', '#ab375b', 8],
  ['云朵童装', 'YUN DUO', '#2a7881', '#fefcde', 9],
  ['阿玲饰品', 'LING', '#293342', '#e8aeb3', 10],
  ['阿姐裁缝店', '来料加工', '#e7d4a2', '#631417', 11],
  ['浅夏女装', 'QIAN XIA', '#2b2430', '#ffe5d4', 0],
  ['麦子', 'M A I', '#d0a670', '#402517', 1],
  ['阿秀服饰', 'A XIU', '#592e28', '#ffe8b1', 2],
  ['叁叁', '工作室', '#152529', '#ff9649', 3],
  ['拾光鞋店', 'SHIGUANG', '#24312c', '#fbb468', 4],
  ['小鹿皮具', 'XIAOLU', '#f5efd0', '#804122', 5],
  ['亮哥贴膜', '数码配件', '#133d7e', '#fef8d0', 6],
  ['纸舟', 'PAPER', '#145662', '#fff6e2', 7],
  ['花间美妆', 'COSMETICS', '#ffe1e4', '#982152', 8],
  ['小桔灯', '童装童鞋', '#fdc564', '#663320', 9],
  ['柳巷银饰', 'SILVER', '#312b34', '#fff0dd', 10],
  ['锦绣布庄', 'JIN XIU', '#781b26', '#fcddb6', 11],
] as const;

type Context = CanvasRenderingContext2D;
const tau = Math.PI * 2;
const fonts = '"Microsoft YaHei", sans-serif';
const title = (c: Context, label: string, x: number, y: number, size: number, max: number, ink: string, face = fonts) => {
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `bold ${size}px ${face}`;
  c.fillStyle = ink;
  c.fillText(label, x, y, max);
};

const fabric = [
  ['#9a424f', '#d59893', '#56354b', '#fff1dc', '#d18569', '#7a495d'],
  ['#fbebd3', '#d2b28d', '#a39179', '#fff9e9', '#7a7977', '#936d52'],
  ['#172837', '#6c8186', '#8f756a', '#bbbdb2', '#464553', '#efe8d4'],
  ['#264266', '#48657f', '#638dae', '#2e3b4c', '#172837', '#c9dae5'],
];

// A single sheet for all signs, rear displays, banners and hanging screens.
// The front row of stock is built in 3D. Densely packed goods behind it
// stay on the backing boards, even when looking down the length of the hall.
function display(c: Context, id: number) {
  const rand = random(5298 + id);
  const pick = (palette: string[]) => palette[Math.floor(rand() * palette.length)];
  const fill = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const colors = fabric[id % 4];
  const cool = id === 2 || id === 3 || id === 6;
  const glow = cool ? '#e6f7ff' : '#ffefbb';
  const trim = cool ? '#30343a' : '#633f30';
  const wall = cool ? '#909ba6' : id === 8 ? '#e4aa9a' : '#ccab8a';
  const disk = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  };
  fill(0, 0, 384, 256, wall);
  for (let i = 0; i < 16; i++) fill(i * 24, 0, 1, 256, '#51352523');
  const ledge = (x: number, y: number, w: number) => {
    fill(x, y, w, 3, trim);
    fill(x + 2, y + 3, w - 4, 2, glow);
    const spill = c.createLinearGradient(0, y + 5, 0, y + 31);
    spill.addColorStop(0, `${glow}de`);
    spill.addColorStop(1, `${glow}00`);
    c.fillStyle = spill;
    c.fillRect(x, y + 5, w, 26);
  };
  for (let col = 0; col < 3; col++) {
    const x = col * 128;
    fill(x + 2, 0, 2, 256, trim);
    fill(x + 4, 0, 2, 256, '#fff7df');
    const shade = c.createLinearGradient(x, 0, x + 128, 0);
    shade.addColorStop(0, '#2817279a');
    shade.addColorStop(0.17, '#39252516');
    shade.addColorStop(0.84, '#2e191d23');
    shade.addColorStop(1, '#321e217a');
    c.fillStyle = shade;
    c.fillRect(x + 6, 0, 121, 256);
    if (id <= 3 || id === 9 || id === 11) {
      ledge(x + 6, 13, 121);
      // Garments on rails with individual hangers, shadows and hems.
      const children = id === 9;
      const drape = id === 11;
      const palette = children ? ['#db8466', '#efbf74', '#97b6b3', '#dadac2', '#e5e99e'] : colors;
      const rows = children ? 2 : 1;
      for (let row = 0; row < rows; row++) {
        const y = 40 + row * 89;
        fill(x + 5, y, 123, 3, trim);
        fill(x + 5, y, 123, 1, '#f6dca8');
        for (let i = 0; i < 9; i++) {
          const u = x + 16 + i * 12;
          const len = (children ? 44 : drape ? 136 : 78) + (children ? 12 : 32) * rand();
          const start = y + 14 + rand() * 5;
          const color = pick(palette);
          c.strokeStyle = trim;
          c.lineWidth = 1.8;
          c.beginPath();
          c.arc(u, y + 2, 3, Math.PI, tau);
          c.lineTo(u - 4, start + 3);
          c.stroke();
          fill(u - 5, start + 7, 15, len, '#48282969');
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(u, start - 2);
          c.lineTo(u + 9, start + 5);
          c.lineTo(u + 10, start + len);
          c.lineTo(u - 8, start + len + 4);
          c.lineTo(u - 6, start + 5);
          c.fill();
          fill(u - 5, start + 6, 2, len - 6, '#ffffff50');
          fill(u + 1, start + 9, 4, len - 11, '#150e1c41');
          fill(u - 7, start + len - 4, 16, 1, '#3017214a');
          if (!drape) {
            fill(u + 2, start + 9, 8, len / 2, '#361f2540');
            fill(u + 3, start + 9, 6, len / 2 - 2, color);
            fill(u + 3, start + 9, 1, len / 2 - 4, '#fefbf27a');
          } else for (let n = 0; n < 3; n++) fill(u - 7, start + len - 14 - n * 26, 16, 3, '#e1bd77');
        }
      }
      if (!children && !drape) for (let n = 0; n < 3; n++) {
          const u = x + 11 + n * 38;
          for (let j = 0; j < 3 + col; j++) {
            fill(u + rand() * 3, 209 - 6 * j, 34, 6, pick(palette));
            fill(u + 1, 214 - 6 * j, 33, 1, '#44253a98');
          }
        }
    } else {
      const rows = id === 6 ? 5 : 4;
      const count = id === 4 || id === 5 ? 3 : id === 6 ? 5 : 7;
      for (let row = 0; row < rows; row++) {
        const y = 18 + row * (197 / rows);
        ledge(x + 6, y, 121);
        for (let j = 0; j < count; j++) {
          const u = x + 67 + ((j - (count - 1) / 2) * 115) / count;
          const v = y + 197 / rows - 2;
          const color = pick(id === 6 || id === 7 ? [...fabric[0], ...fabric[3]] : colors);
          if (id === 4) {
            c.save();
            c.translate(u, v);
            c.rotate(rand() * 0.12);
            fill(-16, -6, 32, 5, '#ded7ce');
            fill(-16, -2, 32, 2, '#635455');
            c.fillStyle = pick([...fabric[2], ...fabric[0]]);
            c.beginPath();
            c.moveTo(-16, -6);
            c.lineTo(-14, -16);
            c.lineTo(-4, -12);
            c.lineTo(0, -17);
            c.lineTo(12, -11);
            c.lineTo(16, -6);
            c.fill();
            fill(0, -12, 5, 2, '#fffde7');
            c.restore();
          } else if (id === 5) {
            c.strokeStyle = color;
            c.lineWidth = 3;
            c.beginPath();
            c.arc(u, v - 17, 8, Math.PI, tau);
            c.stroke();
            fill(u - 15, v - 19, 30, 20, color);
            fill(u - 15, v - 8, 30, 5, '#31182248');
            fill(u - 1, v - 10, 3, 4, '#fbcb68');
          } else if (id === 10) {
            c.fillStyle = j % 2 ? '#353336' : '#eed3b2';
            c.beginPath();
            c.moveTo(u, v - 22);
            c.lineTo(u + 7, v - 16);
            c.lineTo(u + 4, v);
            c.lineTo(u - 4, v);
            c.lineTo(u - 7, v - 16);
            c.fill();
            disk(u, v - 10, 2, '#f4d777');
          } else {
            const h = id === 6 ? 26 : 12 + rand() * 18;
            const width = id === 6 ? 16 : 10 + rand() * 5;
            fill(u - width / 2 + 2, v - h + 2, width, h, '#30121957');
            fill(u - width / 2, v - h, width, h, id === 8 ? pick(['#fdcfb9', '#765057', '#c65b5b', '#fcfded']) : color);
            fill(u - width / 2 + 1, v - h + 1, 2, h - 2, '#fffeee5c');
            if (id === 6) {
              disk(u - 4, v - h + 4, 2, '#28222c');
              disk(u - 3, v - h + 7, 1.7, '#222128');
            } else if (id === 8) fill(u - width / 2 + 2, v - h - 6, width - 4, 7, '#ab8656');
            else fill(u - width / 2 + 1, v - h + 5, width - 2, 3, '#fff9dfc7');
          }
        }
      }
    }
    ledge(x + 6, 215, 121);
    fill(x + 5, 220, 121, 30, '#b3967a');
    fill(x + 63, 220, 2, 30, trim);
    fill(x + 53, 226, 21, 2, trim);
  }
  const shadow = c.createLinearGradient(0, 0, 0, 256);
  shadow.addColorStop(0, '#2a1017b2');
  shadow.addColorStop(0.27, '#5e3d230d');
  shadow.addColorStop(0.81, '#5e3d2300');
  shadow.addColorStop(1, '#271d25ae');
  c.fillStyle = shadow;
  c.fillRect(0, 0, 384, 256);
}

const districts = [
  ['#812130', '#ffdb9a', '龙城地下街', '春装上新', '换 季 好 价'],
  ['#134b53', '#b4f3dd', '龙城地下街', '春日穿搭', '好 物 集 市'],
  ['#284974', '#c7d8ef', '龙城地下街', '手作上新', '周 末 特 卖'],
];
const block = (n: number, y: number, h: number) => ({ x: (n % 4) * 384, y: y + Math.floor(n / 4) * h, h });

export function retailAtlas() {
  const map = paint(1536, 1536, (c) => {
    function cell(n: number, y: number, h: number, draw: () => void) {
      const p = block(n, y, h);
      c.save();
      c.translate(p.x, p.y);
      c.beginPath();
      c.rect(0, 0, 384, h);
      c.clip();
      draw();
      c.restore();
    }
    for (let n = 0; n < 12; n++) cell(n, 0, 256, () => display(c, n));
    tenants.forEach(([name, desc, bg, ink], n) => cell(n, 768, 64, () => {
        c.fillStyle = bg;
        c.fillRect(0, 0, 384, 64);
        const highlight = c.createLinearGradient(0, 0, 0, 64);
        highlight.addColorStop(0, '#20142664');
        highlight.addColorStop(0.33, '#fffdec15');
        highlight.addColorStop(0.77, '#ffffff00');
        highlight.addColorStop(1, '#2a182343');
        c.fillStyle = highlight;
        c.fillRect(0, 0, 384, 64);
        c.fillStyle = ink;
        c.globalAlpha = 0.62;
        c.fillRect(9, 6, 366, 1.2);
        c.fillRect(9, 57, 366, 1);
        c.globalAlpha = 1;
        c.shadowColor = bg[1] === 'f' ? '#2f211d68' : ink;
        c.shadowBlur = 6;
        title(c, Array.from(name).join(n % 3 === 2 ? '' : ' '), 144, 34, 43, 236, ink, n % 3 ? fonts : 'SimSun, serif');
        c.shadowBlur = 0;
        c.fillRect(271, 18, 1, 30);
        title(c, desc, 323, 34, 17, 88, ink);
      }),);
    // The unused fourth cells hold a fluted counter and the small vertical
    // posters that line the entrances. Their copy describes only the goods.
    cell(3, 1152, 128, () => {
      c.fillStyle = '#42281d';
      c.fillRect(0, 0, 384, 128);
      for (let j = 0; j < 64; j++) {
        c.fillStyle = j % 5 ? '#a37047' : '#916244';
        c.fillRect(j * 6, 0, 5, 78);
        c.fillStyle = '#e6bb92';
        c.fillRect(j * 6, 0, 1, 78);
      }
      const g = c.createLinearGradient(0, 0, 0, 78);
      g.addColorStop(0, '#1614219e');
      g.addColorStop(0.22, '#ffbb5526');
      g.addColorStop(0.8, '#4c292528');
      g.addColorStop(1, '#160e17a7');
      c.fillStyle = g;
      c.fillRect(0, 0, 384, 78);
      c.fillStyle = '#222a2c';
      c.fillRect(0, 82, 384, 46);
      title(c, '欢 迎 光 临', 192, 106, 31, 253, '#aefdd3');
    });
    cell(3, 1280, 256, () => {
      [
        '春款上新',
        '棉麻新款',
        '换季特卖',
        '牛仔外套',
        '买二送一',
        '包包上新',
        '贴膜换屏',
        '手账上新',
        '试妆有礼',
        '童装特卖',
        '银饰定制',
        '改衣锁边',
      ].forEach((text, n) => {
        const x = n * 32;
        const a = n === 6 || n % 4 === 0;
        c.fillStyle = a ? '#ffcc38' : n % 2 ? '#992730' : '#18505a';
        c.fillRect(x, 0, 32, 256);
        c.strokeStyle = a ? '#9c221f' : '#ffedbd';
        c.lineWidth = 1;
        c.strokeRect(x + 3, 5, 26, 245);
        Array.from(text).forEach((l, j) => title(c, l, x + 16, 48 + j * 55, 29, 25, a ? '#9c221f' : '#fff8d9'));
      });
    });
    districts.forEach(([bg, ink, street, theme, market], n) => {
      cell(n, 1152, 128, () => {
        const g = c.createLinearGradient(0, 0, 333, 125);
        g.addColorStop(0, bg);
        g.addColorStop(0.85, bg);
        g.addColorStop(1, ink);
        c.fillStyle = g;
        c.fillRect(0, 0, 384, 128);
        title(c, street, 176, 26, 24, 221, ink);
        title(c, n === 0 ? '全场半价' : n === 1 ? '两件八折' : '限时特惠', 176, 83, 70, 298, '#fff6db');
        c.strokeStyle = ink;
        c.lineWidth = 1.7;
        c.strokeRect(6, 6, 372, 116);
      });
      cell(n, 1280, 256, () => {
        // City shopping festival poster, a pink sun over the Liu.
        const sky = c.createLinearGradient(0, 0, 0, 256);
        sky.addColorStop(0, ['#c5e6e4', '#f6dfb0', '#efced9'][n]);
        sky.addColorStop(1, '#fff6d6');
        c.fillStyle = sky;
        c.fillRect(0, 0, 384, 256);
        c.beginPath();
        c.arc(299, 119, 62, 0, tau);
        c.fillStyle = '#f59973';
        c.fill();
        for (let r = 0; r < 2; r++) {
          c.beginPath();
          c.moveTo(-4, 241);
          for (let j = 0; j < 10; j++) {
            const x = j * 49 - 42;
            const y = 144 + Math.sin(j * 1.6 + r) * 28 + 31 * r;
            c.bezierCurveTo(x, 208, x + 8, y, x + 21, y);
            c.bezierCurveTo(x + 44, y, x + 39, 188, x + 52, 191);
          }
          c.lineTo(388, 260);
          c.lineTo(-4, 260);
          c.fillStyle = r ? bg : '#8aaba1';
          c.fill();
        }
        title(c, theme, 135, 66, 52, 236, bg);
        title(c, market, 131, 112, 28, 196, bg);
        title(c, street, 194, 225, 24, 237, ink);
      });
    });
  });
  const tile = (n: number, y: number, h: number) => {
    const p = block(n, y, h);
    return [380 / 1536, (h - 4) / 1536, (p.x + 2) / 1536, 1 - (p.y + h - 2) / 1536] as const;
  };
  return {
    signs: basic('#ffffff', map),
    label: (n: number) => tile(n, 768, 64),
    stock: (n: number) => tile(n, 0, 256),
    sale: (n: number) => tile(n, 1152, 128),
    fluted: [380 / 1536, 73 / 1536, 1154 / 1536, 1 - 1228 / 1536] as const,
    till: [380 / 1536, 40 / 1536, 1154 / 1536, 1 - 1277 / 1536] as const,
    sticker: (n: number) => [28 / 1536, 249 / 1536, (1154 + 32 * n) / 1536, 3 / 1536] as const,
    poster: (n: number) => tile(n, 1280, 256),
  };
}

// Warm porcelain in 0.9 m squares. Fine sealant at the edges lets mipmaps
// take over the grout lines naturally in a long, shallow view.
export function porcelain() {
  const rand = random(642);
  const map = paint(512, 512, (c) => {
    c.fillStyle = '#796c62';
    c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
        const tone = Math.round(178 + rand() * 8);
        c.fillStyle = `rgb(${tone},${tone - 1},${tone - 7})`;
        c.fillRect(x + 1, y + 1, 127, 127);
        c.fillStyle = '#ffffefca';
        c.fillRect(x + 1, y + 1, 127, 1);
        c.fillRect(x + 1, y + 1, 1, 127);
      }
    for (let i = 0; i < 4300; i++) {
      c.fillStyle = i % 2 ? '#6147310d' : '#ffffe714';
      c.fillRect(rand() * 512, rand() * 512, 0.7 + rand() * 4, 2);
    }
    for (let i = 0; i < 2; i++) {
      const x = 128 + i * 256;
      const glow = c.createRadialGradient(x, 256, 1, x, 256, 126);
      glow.addColorStop(0, '#fff6cd42');
      glow.addColorStop(1, '#fff6cd00');
      c.fillStyle = glow;
      c.fillRect(x - 128, 126, 256, 256);
    }
  });
  map.wrapS = T.RepeatWrapping;
  map.wrapT = map.wrapS;
  return new T.MeshStandardMaterial({ map, color: '#fffcf5', emissive: '#51515a', roughness: 0.38, metalness: 0.07 });
}

export function ceiling() {
  const map = paint(768, 384, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#c2b8a5');
    grad.addColorStop(0.16, '#d7cbb5');
    grad.addColorStop(0.5, '#bcbab5');
    grad.addColorStop(0.84, '#d7cbb5');
    grad.addColorStop(1, '#c2b8a5');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#4a392825';
    for (let x = 0; x < w; x += 96) c.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += 96) c.fillRect(0, y, w, 1);
    for (let x = 48; x < w; x += 96) {
      if (x > 300 && x < 480) continue;
      for (const y of [48, 240]) {
        const spill = c.createRadialGradient(x, y, 6, x, y, 47);
        spill.addColorStop(0, '#fff9dede');
        spill.addColorStop(1, '#fff6df00');
        c.fillStyle = spill;
        c.fillRect(x - 47, y - 47, 94, 94);
        c.beginPath();
        c.arc(x, y, 10, 0, tau);
        c.fillStyle = '#857a6a';
        c.fill();
        c.beginPath();
        c.arc(x, y, 8, 0, tau);
        c.fillStyle = '#fffef8';
        c.fill();
      }
    }
    // Return air grilles alternate with individual downlights.
    c.fillStyle = '#877d71';
    for (let y = 119; y < 159; y += 3) c.fillRect(319, y, 130, 1.6);
    for (const x of [97, 671]) {
      c.fillRect(x - 3, 0, 6, h);
      c.fillStyle = '#fffaeb';
      c.fillRect(x - 2, 0, 4, h);
      c.fillStyle = '#877d71';
    }
  });
  map.wrapT = T.RepeatWrapping;
  map.wrapS = map.wrapT;
  return basic('#ffffff', map);
}
