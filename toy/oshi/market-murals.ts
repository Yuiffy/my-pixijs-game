import { basic, paint, std } from './materials';
import type { mall } from './mall';
import { marketStairs } from './market-plan';
import { random } from './world';

// Both flights have a solid landing at their high end. Paint the riser wall,
// never the walkable treads. The two routes have different palettes and motifs.
export function marketMurals(cube: Parameters<typeof mall>[0], quad: Parameters<typeof mall>[1]) {
  const pi = Math.PI;
  const post = std('#304743');
  const bronze = std('#c1965a');
  const lamp = basic('#ffdd97');
  const poster = basic('#fffbf0', paint(1024, 1024, (c) => {
    const rng = random(4781);
    const rice = '#f1d6a3';
    const ink = '#183d3e';
    const orange = '#ce5428';
    const rose = '#ba5060';
    const oval = (x: number, y: number, rx: number, ry: number, color: string, a = 0) => {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, rx, ry, a, 0, 2 * pi);
      c.fill();
    };
    const line = (x: number, y: number, u: number, v: number, color: string, width: number) => {
      c.beginPath();
      c.strokeStyle = color;
      c.lineWidth = width;
      c.moveTo(x, y);
      c.lineTo(u, v);
      c.stroke();
    };
    const blossom = (x: number, y: number, r: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(x * 0.13);
      for (let i = 0; i < 5; i++) {
        c.rotate(pi * 0.4);
        oval(0, r * 0.49, r * 0.34, r * 0.56, i % 2 ? '#ef9b94' : '#e48987');
        oval(0, r * 0.35, r * 0.16, r * 0.34, rose);
        line(0, 0, 0, r * 0.51, rice, 2);
      }
      oval(0, 0, r * 0.15, r * 0.15, '#ffd982');
      c.restore();
    };
    const border = (w: number, h: number) => {
      c.strokeStyle = '#e8b77c';
      c.lineWidth = 4;
      c.strokeRect(11, 11, w - 22, h - 22);
      c.lineWidth = 2;
      c.strokeRect(18, 18, w - 36, h - 36);
      for (let k = 0; k < 3200; k++) {
        c.fillStyle = k % 2 ? '#fce2b934' : '#361d1328';
        c.fillRect(rng() * w, rng() * h, 1 + rng() * 6, 1 + rng() * 2.6);
      }
    };
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineCap = 'round';
    for (const west of [true, false]) {
      c.save();
      c.translate(west ? 0 : 512, 0);
      c.beginPath();
      c.rect(0, 0, 512, 560);
      c.clip();
      c.fillStyle = west ? ink : '#922e20';
      c.fillRect(0, 0, 512, 560);
      c.fillStyle = rice;
      c.font = '900 87px KaiTi,STKaiti,"Microsoft YaHei",serif';
      c.fillText(west ? '紫荆花开' : '嗦碗粉先', 256, 83, 420);
      line(48, 142, 464, 142, '#d3965a', 2);
      if (west) {
        oval(256, 350, 178, 178, rice);
        oval(312, 253, 44, 44, orange);
        for (let i = 0; i < 2; i++) {
          for (let j = 0; j < 10; j++) {
            const x = j * 56 - 10;
            const h = 63 + rng() * (i ? 48 : 127);
            oval(x, 427, 48, h, i ? '#2f7370' : '#8da783');
          }
        }
        c.fillStyle = '#1d5959';
        c.fillRect(0, 416, 512, 146);
        line(0, 404, 512, 404, rice, 6);
        for (const x of [0, 170, 340]) {
          c.beginPath();
          c.moveTo(x, 421);
          c.quadraticCurveTo(x + 85, 278, x + 170, 421);
          c.lineWidth = 7;
          c.strokeStyle = '#e99662';
          c.stroke();
          for (let j = 1; j < 10; j++) line(x + 17 * j, 420 - j * (10 - j) * 2.85, x + j * 17, 403, rice, 2);
        }
        for (let j = 0; j < 64; j++) {
          const x = rng() * 480;
          const y = 434 + rng() * 110;
          line(x, y, x + 5 + rng() * 32, y, j % 3 ? '#93ad89' : '#f5c59e', 3);
        }
        line(-6, 278, 155, 198, '#4a302a', 22);
        line(126, 210, 243, 246, '#4a302a', 10);
        for (const [x, y, r] of [[35, 196, 58], [129, 230, 49], [210, 206, 37], [69, 299, 32], [423, 474, 58], [328, 498, 29]]) blossom(x, y, r);
      } else {
        oval(256, 343, 172, 172, '#d47734');
        oval(256, 343, 142, 142, '#edaa4f');
        c.fillStyle = '#f7db9d';
        c.fillRect(190, 476, 132, 24);
        c.beginPath();
        c.ellipse(256, 342, 189, 146, 0, 0, pi);
        c.fill();
        for (const y of [373, 389]) line(84, y, 428, y, '#285350', 7);
        oval(256, 436, 37, 37, '#1f504c');
        c.font = '900 49px KaiTi,serif';
        c.fillStyle = rice;
        c.fillText('柳', 256, 438);
        oval(256, 342, 190, 38, rice);
        oval(256, 342, 177, 28, '#b74719');
        for (let j = 0; j < 12; j++) {
          oval(129 + rng() * 244, 342 + rng() * 21, 18, 8, ['#efd277', '#82aa54', ink][j % 3], rng() - 0.5);
        }
        for (let j = 0; j < 9; j++) {
          const x = 219 + 7 * j;
          c.beginPath();
          c.moveTo(x, 225 - 3 * j);
          c.bezierCurveTo(x - 42, 264, x + 52, 302, x, 346);
          c.strokeStyle = j % 2 ? '#ffe5aa' : '#e9b956';
          c.lineWidth = 6;
          c.stroke();
        }
        line(192, 232, 437, 155, ink, 11);
        line(195, 244, 448, 180, ink, 11);
        for (const x of [143, 172]) {
          c.beginPath();
          c.moveTo(x, 275);
          c.bezierCurveTo(x + 49, 247, x - 37, 224, x + 6, 190);
          c.strokeStyle = rice;
          c.lineWidth = 8;
          c.stroke();
        }
      }
      border(512, 560);
      c.restore();
      c.save();
      c.translate(0, west ? 560 : 792);
      c.beginPath();
      c.rect(0, 0, 1024, 232);
      c.clip();
      c.fillStyle = west ? ink : '#8f3024';
      c.fillRect(0, 0, 1024, 232);
      c.fillStyle = rice;
      c.font = '900 119px KaiTi,STKaiti,"Microsoft YaHei",serif';
      c.fillText(west ? '柳 江 晚 风' : '青 云 赶 早', 512, 121, 635);
      for (const x of [105, 919]) {
        if (west) blossom(x, 116, 58);
        else {
          oval(x, 116, 58, 58, rice);
          c.fillStyle = '#952f21';
          c.font = '900 81px KaiTi,serif';
          c.fillText(x < 512 ? '早' : '市', x, 122);
        }
      }
      border(1024, 232);
      c.restore();
    }
  }));
  for (const { x, z, dz, width } of marketStairs) {
    const west = dz < 0;
    const end = z + dz * 12;
    const w = width - 0.18;
    const face = end + 0.028 * dz;
    cube(post, x, 2.13, face, width - 0.04, 4.2, 0.054);
    quad(poster, x, 2.14, end + dz * 0.071, w, 3.91, west ? pi : 0, 0.495, 0.541, west ? 0.002 : 0.502, 0.456);
    cube(bronze, x, 4.14, face, w, 0.18, 0.19);
    cube(lamp, x, 4.11, end + dz * 0.135, w - 0.13, 0.054, 0.035);
    for (const side of [-1, 1]) {
      const a = x + (width / 2 + 0.023) * side;
      const b = z + 8.98 * dz;
      cube(post, a, 1.27, b, 0.04, 1.43, 5.79);
      quad(poster, a + 0.028 * side, 1.27, b, 5.65, 1.31, (side * pi) / 2, 0.99, 0.22, 0.005, west ? 0.23 : 0.003);
      for (let j = 0; j < 5; j++) {
        const p = 1.2 + j * 2.4;
        cube(bronze, a, 0.101, z + p * dz, 0.032, 0.113, 2.31);
      }
    }
  }
}
