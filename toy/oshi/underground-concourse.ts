import * as T from 'three';
import type { mall } from './mall';
import { basic, paint } from './materials';
import { concoursePlates, concourseHeight } from './concourse-plan';

const pi = Math.PI;
const tau = pi * 2;
const floor = -5.992;

// Four public lightboxes along the stepped bend, kept distinct from the
// black-and-yellow exit signs. One print per subject on a shared sheet.
function cityPrint(c: CanvasRenderingContext2D, j: number) {
  const [title, top, sky, hills, bank] = [
    ['一碗热粉', '#ce7040', '#f3c886', '#bd6c47', '#863c29'],
    ['江上月色', '#26456d', '#70b0b1', '#336d7d', '#113149'],
    ['满城紫荆', '#9c506a', '#f2af9b', '#bb6570', '#5e304c'],
    ['城楼夕照', '#256e74', '#f8c67b', '#537c74', '#15393f'],
  ][j];
  const paper = '#ffe8ab';
  const disk = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  };
  c.save();
  c.translate((j % 2) * 512, 256 + Math.floor(j / 2) * 224);
  c.beginPath();
  c.rect(0, 0, 512, 224);
  c.clip();
  const tint = c.createLinearGradient(0, 0, 0, 168);
  tint.addColorStop(0, top);
  tint.addColorStop(1, sky);
  c.fillStyle = tint;
  c.fillRect(0, 0, 512, 224);
  disk(369, 94, 62, paper);
  for (let layer = 0; layer < 2; layer++) {
    c.fillStyle = layer ? bank : hills;
    c.beginPath();
    c.moveTo(-20, 228);
    for (let k = -1; k < 7; k++) {
      const x = k * 81;
      const y = 142 + layer * 26 + 19 * Math.sin(k * 3 + layer + j);
      c.bezierCurveTo(x + 17, y + 29, x + 24, y, x + 40, y);
      c.bezierCurveTo(x + 62, y, x + 74, y + 16, x + 81, y + 19);
    }
    c.lineTo(532, 229);
    c.fill();
  }
  c.lineCap = 'round';
  c.strokeStyle = bank;
  c.fillStyle = bank;
  if (j === 0) {
    c.lineWidth = 5;
    for (let k = 0; k < 2; k++) {
      c.beginPath();
      c.moveTo(369 + k * 15, 121);
      c.lineTo(459 + k * 7, 37);
      c.stroke();
    }
    c.beginPath();
    c.ellipse(359, 113, 84, 63, 0, 0, pi);
    c.fill();
    c.beginPath();
    c.ellipse(359, 113, 84, 14, 0, 0, tau);
    c.fillStyle = '#cd4423';
    c.fill();
    c.lineWidth = 5;
    c.strokeStyle = paper;
    c.stroke();
    for (let k = 0; k < 6; k++) disk(320 + 14 * k, 109 + (k % 3) * 4, 5, k % 2 ? '#689257' : '#ffc557');
    c.lineWidth = 5;
    for (let x = 316; x < 379; x += 23) {
      c.beginPath();
      c.moveTo(x, 91);
      c.bezierCurveTo(x + 21, 75, x - 15, 70, x + 7, 54);
      c.stroke();
    }
  } else if (j === 1) {
    c.lineWidth = 5;
    c.beginPath();
    c.arc(369, 144, 91, pi, tau);
    c.stroke();
    c.fillRect(188, 135, 334, 8);
    for (let k = -5; k <= 5; k++) {
      const h = Math.sqrt(91 ** 2 - (k * 16) ** 2);
      c.fillRect(368 + k * 16, 144 - h, 2, h);
    }
    for (let x = 249; x < 525; x += 119) c.fillRect(x, 142, 8, 47);
  } else if (j === 2) {
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(540, 10);
    c.quadraticCurveTo(452, 74, 286, 137);
    c.stroke();
    for (let k = 0; k < 16; k++) {
      const x = 286 + k * 15;
      const y = 121 - k * 7 + 27 * Math.cos(k * 2.5);
      const r = 10 + 6 * Math.sin(k * 1.8);
      c.save();
      c.translate(x, y);
      c.fillStyle = k % 3 ? '#d44167' : '#fe94a5';
      for (let m = 0; m < 5; m++) {
        c.rotate(tau / 5);
        c.beginPath();
        c.ellipse(0, r, r * 0.73, r, 0, 0, tau);
        c.fill();
      }
      disk(0, 0, r * 0.41, paper);
      c.restore();
    }
  } else {
    c.fillRect(271, 134, 199, 53);
    for (let k = 0; k < 2; k++) {
      const y = 77 + k * 32;
      const a = 79 + 11 * k;
      c.fillStyle = bank;
      c.fillRect(371 - a + 23, y + 10, 2 * a - 46, 29);
      for (let x = 333; x <= 410; x += 18) {
        c.fillStyle = '#ffd37b';
        c.fillRect(x, y + 17, 6, 8);
      }
      c.fillStyle = bank;
      c.beginPath();
      c.moveTo(371 - a, y + 4);
      c.quadraticCurveTo(340, y + 13, 350, y - 11);
      c.lineTo(392, y - 11);
      c.quadraticCurveTo(402, y + 13, 371 + a, y + 4);
      c.lineTo(371 + a - 12, y + 15);
      c.lineTo(371 - a + 12, y + 15);
      c.fill();
    }
    disk(371, 163, 17, paper);
    c.fillRect(354, 162, 34, 21);
  }
  c.fillStyle = bank;
  c.fillRect(0, 182, 512, 44);
  c.fillStyle = sky;
  for (let i = 0; i < 33; i++) c.fillRect((i * 127) % 498, 188 + ((i * 7) % 19), 4 + ((i * 19) % 37), 1.4);
  const shade = c.createLinearGradient(0, 0, 325, 0);
  shade.addColorStop(0, `${bank}d1`);
  shade.addColorStop(0.65, `${bank}7f`);
  shade.addColorStop(1, `${bank}00`);
  c.fillStyle = shade;
  c.fillRect(0, 0, 325, 182);
  c.fillStyle = '#fff1c8';
  c.font = 'bold 19px "Microsoft YaHei", sans-serif';
  c.fillText('柳 州   /   LIUZHOU', 40, 58);
  c.font = 'bold 54px "SimSun", serif';
  c.fillText(title, 37, 119, 204);
  c.strokeStyle = paper;
  c.lineWidth = 2;
  c.strokeRect(9, 9, 494, 206);
  c.restore();
}

type Street = Parameters<typeof mall>;

// Parallel cuts in the porcelain run along the diagonal gallery. Keep the
// whole band inside the 90-degree wall steps and short of the first tread.
function gallery([cube, quad, pool, put]: Street, art: T.Material, border: T.Material, brass: T.Material, lamp: T.Material) {
  const point = (x: number, z: number) => new T.Vector3(x, floor + 0.008, z);
  // The two bends meet the long straight at the same 6:5 tangent.
  // Each radius is larger than the inner inlay's distance from centre.
  const line = [
    new T.QuadraticBezierCurve3(point(9.005, -130), point(16.4, -130), point(19.4, -132.5)),
    new T.QuadraticBezierCurve3(point(44, -153), point(47, -155.5), point(47, -159.48)),
  ].flatMap((bend) => Array.from({ length: 13 }, (_, i) => ({ p: bend.getPoint(i / 12), d: bend.getTangent(i / 12) })));
  for (const k of [-1, 1]) {
    for (const edging of [true, false]) {
      const strip = new T.PlaneGeometry(1, 1, 1, line.length - 1);
      const p = strip.getAttribute('position');
      const half = edging ? 0.065 : 0.018;
      const center = k * (edging ? 1.83 : 1.68);
      for (let i = 0; i < line.length; i++) {
        const {
          p: { x, y, z },
          d,
        } = line[i];
        for (let j = 0; j <= 1; j++) {
          const offset = center + half * (j === 0 ? -1 : 1);
          p.setXYZ(2 * i + j, x + offset * d.z, y, z - offset * d.x);
        }
      }
      strip.computeVertexNormals();
      put(strip, edging ? border : brass);
    }
  }
  cube(border, 47, floor + 0.011, -159.565, 4.16, 0.003, 0.2);
  cube(brass, 47, floor + 0.016, -159.565, 4.16, 0.003, 0.041);
  // The wall relief projects only 8 cm beyond the tile face.
  for (const [x, z, k, j] of [
    [18, -142, 1, 0],
    [26, -131, -1, 1],
    [30, -152, 1, 2],
    [38, -141, -1, 3],
  ]) {
    const y = -3.67;
    cube(border, x, y, z + k * 0.164, 4.51, 2.031, 0.066);
    cube(brass, x, y, z + k * 0.186, 4.402, 1.934, 0.047);
    quad(
      art,
      x,
      y,
      z + k * 0.221,
      4.325,
      1.866,
      k > 0 ? 0 : pi,
      508 / 1024,
      220 / 704,
      ((j % 2) * 512 + 2) / 1024,
      1 - (478 + Math.floor(j / 2) * 224) / 704,
    );
    cube(lamp, x, y - 1.018, z + k * 0.184, 4.312, 0.027, 0.065);
    pool(x, floor + 0.014, z + k * 1.423, 5.4, 3.74, j % 2 ? '#83bbd7' : '#efb383');
  }
}

// Brass and terrazzo inlays at three decision points. The bauhinia,
// bronze drum and arch bridge are also visible in the city above.
function galleryArt() {
  return paint(1024, 704, (c) => {
    for (let i = 0; i < 4; i++) cityPrint(c, i);
    const gold = '#d4b17d';
    const dark = '#665648';
    const circle = (r: number, ink: string) => {
      c.fillStyle = ink;
      c.beginPath();
      c.arc(0, 0, r, 0, tau);
      c.fill();
    };
    for (let j = 0; j < 3; j++) {
      c.save();
      c.translate(128 + j * 256, 128);
      const mark = ['#a87576', '#a88550', '#557570'][j];
      circle(128, dark);
      circle(124, gold);
      circle(122, mark);
      for (let i = 0; i < 36; i++) {
        c.rotate(tau / 36);
        c.fillStyle = gold;
        c.fillRect(-1, 107, 2, i % 3 === 0 ? 11 : 6);
      }
      circle(102, dark);
      circle(100, gold);
      circle(98, '#c6bda6');
      c.beginPath();
      c.arc(0, 0, 96, 0, tau);
      c.clip();
      c.fillStyle = mark;
      if (j === 0) {
        for (let i = 0; i < 5; i++) {
          c.rotate(tau / 5);
          c.beginPath();
          c.moveTo(0, 0);
          c.bezierCurveTo(-18, -13, -61, -63, -21, -82);
          c.quadraticCurveTo(-8, -86, 0, -79);
          c.quadraticCurveTo(8, -86, 21, -82);
          c.bezierCurveTo(61, -63, 18, -13, 0, 0);
          c.fill();
        }
        circle(19, gold);
        circle(10, dark);
      } else if (j === 1) {
        circle(84, '#796957');
        for (let i = 0; i < 12; i++) {
          c.rotate(tau / 12);
          c.fillStyle = gold;
          c.beginPath();
          c.moveTo(-20, -18);
          c.lineTo(0, -76);
          c.lineTo(20, -18);
          c.fill();
        }
        circle(35, mark);
        circle(28, gold);
      } else {
        c.save();
        c.translate(53, -48);
        circle(15, '#bc7558');
        c.restore();
        c.fillRect(-96, 12, 192, 7);
        c.lineWidth = 5;
        c.strokeStyle = mark;
        c.beginPath();
        c.arc(-16, 17, 62, pi, tau);
        for (let i = -3; i <= 3; i++) {
          c.moveTo(i * 16 - 16, 16);
          c.lineTo(i * 16 - 16, 17 - Math.sqrt(62 ** 2 - (i * 16) ** 2));
        }
        c.stroke();
        for (let row = 0; row < 4; row++) {
          c.beginPath();
          const y = 34 + row * 16;
          c.moveTo(-121, y);
          for (let x = -120; x < 96; x += 48) c.bezierCurveTo(x + 14, y - 15, x + 34, y + 15, x + 48, y);
          c.stroke();
        }
      }
      c.restore();
    }
  });
}

export function concourse(
  street: Street,
  tiles: T.Material,
  plaster: T.Material,
  border: T.Material,
  brass: T.Material,
  lamp: T.Material,
) {
  const put = street[3];
  // One pair of indexed meshes regardless of how many elbows and junctions
  // have been cut out. Keep UVs in world space for continuous grout lines.
  const plates = concoursePlates();
  for (const down of [true, false]) {
    const positions: number[] = [];
    const uv: number[] = [];
    const indices: number[] = [];
    const y = down ? concourseHeight : floor;
    for (const [l, n, r, s] of plates) {
      const start = positions.length / 3;
      for (const [x, z] of [
        [l, n],
        [l, s],
        [r, s],
        [r, n],
      ]) {
        positions.push(x, y, z);
        if (down) uv.push((x + 90) / 8, z / 4);
        else uv.push(x / 3.6, -z / 3.6);
      }
      for (const index of down ? [0, 3, 2, 0, 2, 1] : [0, 1, 2, 0, 2, 3]) indices.push(start + index);
    }
    const mesh = new T.BufferGeometry();
    mesh.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    mesh.setIndex(indices);
    mesh.computeVertexNormals();
    put(mesh, down ? plaster : tiles);
  }

  const map = galleryArt();
  gallery(street, basic('#fff', map), border, brass, lamp);
  const inlay = new T.MeshStandardMaterial({ map, color: '#faf1dd', emissive: '#454141', roughness: 0.45 });
  for (const [x, z, r, j] of [
    [-85.5, -86.5, 1.68, 0],
    [-83.5, -130, 2.1, 1],
    [-26, -130, 1.69, 2],
  ]) {
    const g = new T.CircleGeometry(r, 56).rotateX(-pi / 2).translate(x, floor + 0.009, z);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + j) / 4, 1 - ((1 - uv.getY(i)) * 256) / 704);
    put(g, inlay);
  }
}
