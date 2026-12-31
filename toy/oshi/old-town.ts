import { terraces } from './gate-bank';
import { compact } from './mobile-profile';
import * as T from 'three';
import { streetFinish } from './street-finishes';
import { basic, paint, std, sign, texture } from './materials';
import { random, type Solid } from './world';
import type { mall } from './mall';
import { bankZ, eastLamps } from './east-plan';

const pi = Math.PI;
// A shared atlas of brickwork, shutters, fanlights and old hand-painted
// fascias. The shop signs are fictional; only the direction plates name roads.
function bays() {
  const rng = random(230628);
  const canvas = paint(1536, 640, (c) => {
    const names = ['致和药铺', '同春茶庄', '永昌布行', '瑞丰粮油', '南风书局', '顺兴五金'];
    for (let i = 0; i < 6; i++) {
      c.save();
      c.translate(i * 256, 0);
      c.beginPath();
      c.rect(0, 0, 256, 640);
      c.clip();
      const base = ['#b49f80', '#859298', '#b5a392', '#939482', '#717a7f', '#ada08b'][i];
      const brick = (y: number, h: number) => {
        c.fillStyle = base;
        c.fillRect(0, y, 256, h);
        for (let j = 0; j < h / 9; j++) {
          for (let k = -1; k < 9; k++) {
            c.fillStyle = rng() < 0.5 ? `rgba(11,17,23,${rng() * 0.24})` : `rgba(238,232,207,${rng() * 0.17})`;
            c.fillRect(k * 29 + (j % 2) * 14.5, y + j * 9, 28, 8);
          }
        }
      };
      const arch = (x: number, y: number, w: number, h: number) => {
        c.beginPath();
        c.moveTo(x - w, y + h);
        c.lineTo(x - w, y);
        c.arc(x, y, w, pi, 2 * pi);
        c.lineTo(x + w, y + h);
        c.closePath();
      };
      for (let level = 0; level < 2; level++) {
        const yy = level * 256;
        brick(yy, 256);
        c.save();
        c.translate(128, yy + 103);
        arch(0, 0, 86, 107);
        c.fillStyle = '#142332';
        c.fill();
        c.lineWidth = 12;
        c.strokeStyle = '#d1c7b1';
        c.stroke();
        c.lineWidth = 3;
        c.strokeStyle = '#534a42';
        c.stroke();
        const glass = c.createLinearGradient(0, -66, 0, 101);
        const lit = (i + level * 4) % 3 === 1;
        glass.addColorStop(0, lit ? '#513327' : '#172434');
        glass.addColorStop(0.51, lit ? '#ffca7a' : '#59727c');
        glass.addColorStop(1, lit ? '#724039' : '#1a2d36');
        c.fillStyle = glass;
        arch(0, 0, 81, 101);
        c.fill();
        c.strokeStyle = '#432f26';
        for (let j = 0; j < 9; j++) {
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(Math.cos(j * (pi / 8)) * 81, -Math.sin(j * (pi / 8)) * 81);
          c.stroke();
        }
        c.fillStyle = '#352921';
        for (let j = -2; j <= 2; j++) c.fillRect(j * 32 - 2, 0, 4, 102);
        for (let j = 0; j < 4; j++) c.fillRect(-82, j * 32, 164, 5);
        for (const k of [-1, 1]) {
          const x = k === -1 ? -111 : 66;
          c.fillStyle = i % 2 ? '#214944' : '#54352c';
          c.fillRect(x, -1, 46, 109);
          c.fillStyle = '#ffffff29';
          for (let j = 0; j < 20; j++) c.fillRect(x + 4, j * 5 + 3, 38, 2);
        }
        c.fillStyle = '#66534b';
        c.fillRect(-100, 109, 200, 11);
        c.fillStyle = '#dacbb7';
        c.fillRect(-103, 105, 206, 7);
        c.restore();
      }
      brick(512, 112);
      c.fillStyle = '#3e312b';
      c.fillRect(4, 522, 248, 76);
      c.fillStyle = ['#434f42', '#71392b', '#4a3b31'][i % 3];
      c.fillRect(9, 527, 238, 66);
      c.strokeStyle = '#cca05f';
      c.lineWidth = 2;
      c.strokeRect(14, 532, 228, 56);
      c.textAlign = 'center';
      c.font = 'bold 38px KaiTi,STKaiti,serif';
      c.fillStyle = '#f8d293';
      c.fillText(names[i], 128, 574, 208);
      for (let k = 0; k < 5020; k++) {
        c.fillStyle = k % 2 ? '#0b090724' : '#fff2d515';
        c.fillRect(rng() * 256, rng() * 640, rng() * 3, 1.3);
      }
      c.restore();
    }
  });
  return basic('#fff7ed', canvas);
}

export function oldTown(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const atlas = bays();
  const wares = basic('#fff6df', texture('artisan58.png'));
  const lamplit = wares.clone();
  lamplit.color.setRGB(3.03, 1.62, 0.59);
  const walls = basic('#c4c4c7', texture('courts58.png'));
  const branch = new T.MeshLambertMaterial({
    map: texture('branch.png'),
    color: '#8bb47c',
    alphaTest: 0.41,
    side: T.DoubleSide,
  });
  const homes = basic(
    '#fff8eb',
    paint(1024, 512, (c) => {
      const grain = random(68362);
      for (let i = 0; i < 4; i++) {
        c.save();
        c.translate(i * 256, 0);
        c.fillStyle = ['#7c827d', '#8c745b', '#5c6868', '#897768'][i];
        c.fillRect(0, 0, 256, 512);
        for (let j = 0; j < 38; j++) for (let k = -1; k < 9; k++) {
            c.fillStyle = grain() > 0.5 ? '#25272931' : '#fde2bd24';
            c.fillRect(30 * k + 15 * (j % 2), j * 14, 29, 13);
          }
        const accent = ['#53302a', '#264741', '#422521', '#4b453e'][i];
        c.fillStyle = '#282523';
        c.fillRect(34, 79, 188, 402);
        c.fillStyle = '#907053';
        c.fillRect(23, 68, 210, 19);
        c.fillStyle = '#a7ad96';
        c.fillRect(13, 63, 230, 9);
        for (let k = 0; k < 8; k++) {
          c.fillStyle = i === 1 ? '#c18751' : i > 1 ? '#192e3b' : '#c9ac78';
          c.fillRect(42 + 22 * k, 91, 17, 49);
        }
        for (const x of [42, 130]) {
          c.fillStyle = accent;
          c.fillRect(x, 149, 84, 319);
          c.fillStyle = '#1e1915';
          c.fillRect(x + 7, 162, 69, 151);
          c.fillRect(x + 7, 325, 69, 127);
          c.fillStyle = accent;
          c.fillRect(x + 11, 166, 61, 143);
          c.fillRect(x + 11, 329, 61, 119);
          c.strokeStyle = '#cea56966';
          c.lineWidth = 2;
          c.strokeRect(x + 15, 172, 52, 131);
          c.strokeStyle = '#e8b774';
          c.lineWidth = 4;
          c.beginPath();
          c.arc(x > 100 ? 144 : 112, 308, 7, 0, Math.PI * 2);
          c.stroke();
        }
        for (const x of [19, 236]) {
          c.fillStyle = i === 2 ? '#232d33' : '#a33726';
          c.fillRect(x - 9, 142, 19, 214);
          c.fillStyle = '#ffdb94';
          c.font = 'bold 15px KaiTi,serif';
          c.textAlign = 'center';
          const letters = x < 100 ? '一江春水映门前' : '两岸青山迎客来';
          for (let j = 0; j < 7; j++) c.fillText(letters[j], x, 165 + 28 * j);
        }
        for (let k = 0; k < 3; k++) {
          c.fillStyle = ['#786f65', '#948674', '#544e49'][k];
          c.fillRect(33 - k * 9, 469 + 14 * k, 190 + 18 * k, 15);
        }
        for (let j = 0; j < 4000; j++) {
          c.fillStyle = j % 2 ? '#28170d20' : '#e9b79211';
          c.fillRect(grain() * 256, grain() * 512, 2, 4);
        }
        c.restore();
      }
    }),
  );
  const shops: { x: number; z: number; id: number }[] = [];
  const grey = std('#635f5b');
  const bone = std('#bbb39b');
  const jade = std('#355755');
  const iron = std('#333339');
  const clay = std('#8f4b39');
  const timber = std('#4f3025');
  const brass = std('#b2905f');
  const warm = basic('#ffcc80');
  const coat = streetFinish(quad);
  const rope = std('#221711');
  const paper = new T.MeshBasicMaterial({ vertexColors: true });
  const tassel = basic('#ba3221');
  // Give each paper rib an illuminated centre and a darker seam where the
  // paper folds over the bamboo. Vertex colours also work without bloom.
  const sections = compact ? 16 : 32;
  const skin = new T.LatheGeometry([[0.116, -0.329], [0.193, -0.281], [0.248, -0.177], [0.272, 0], [0.248, 0.177], [0.193, 0.281], [0.116, 0.329]].map(([a, b]) => new T.Vector2(a, b)), sections);
  const rgb = [];
  for (let j = 0; j <= sections; j++) {
    const fold = (j % 2 ? 1 : 0.61) * (0.87 + Math.sin((j * 2 * Math.PI) / sections) * 0.11);
    for (const k of [0.075, 0.364, 0.785, 1, 0.802, 0.337, 0.103]) {
      rgb.push((0.134 + 3.71 * k * k) * fold, (0.006 + 0.233 * k ** 5) * fold, (0.005 + 0.061 * k ** 6) * fold);
    }
  }
  skin.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  const awning = [clay, jade, timber];
  const tile = new T.MeshStandardMaterial({
    map: texture('concrete_floor_02_diff_1k.jpg'),
    roughness: 0.78,
    color: '#aaa7a1',
  });
  const eastRow = random(1904);
  const westRow = random(1217);
  function plate(x: number, z: number, h: number, yaw: number, text: string, color = '#20564f', w = 4.6) {
    const mat = basic('#fff', sign(text, '#fff8d9', color, 640, 128));
    const dx = Math.sin(yaw);
    const dz = Math.cos(yaw);
    cube(iron, x, h, z, w + 0.14, 1.08, 0.11, yaw);
    quad(mat, x + dx * 0.068, h, z + dz * 0.068, w, 0.95, yaw);
    cube(warm, x, h + 0.52, z, w + 0.14, 0.044, 0.15, yaw);
  }
  plate(68.68, -19.5, 4.61, -pi / 2, '中山东路    ↑', '#284962', 5.2);
  plate(84.32, -19.5, 4.61, pi / 2, '↑    五星街', '#284962', 5.2);
  plate(119.1, 47.9, 4.23, pi, '罗池路    ↑', '#25506e', 4.8);
  plate(119.1, 52.1, 4.23, 0, '↑  中山东路', '#25506e', 4.8);
  plate(144, 87.92, 4.47, pi, '东门城楼  ←', '#784539', 4.32);
  // Narrow granite nosings catch the light at the brow of the bank.
  // Their tops sit less than 8 cm above the smooth walking surface so
  // they cannot mask the edge of an enemy's ground warning.
  const treadCount = 24;
  terraces(cube, quad, pool, put);
  for (const [start, end] of [[161.4, 165.28], [173.52, 180.87], [182.74, 196.28]]) {
    for (let j = 0; j < treadCount; j++) {
      const step = new T.BoxGeometry(end - start, 0.169, 6.5 / treadCount);
      const { position: p, uv, normal: n } = step.attributes;
      for (let i = 0; i < p.count; i++) {
        const x = (start + end) * 0.5 + p.getX(i);
        const v = p.getZ(i);
        const z = bankZ(x, 107.5 + ((j + 0.5) * 6.5) / treadCount + v);
        const h = p.getY(i) - 0.078 + v * (3.55 / 6.5);
        p.setXYZ(i, x, h, z);
        uv.setXY(i, x / 3.47, (n.getY(i) ? z : h) / 3.47);
      }
      step.computeVertexNormals();
      put(step, j % 8 === 0 ? grey : tile);
    }
  }
  // Stone bollards frame the mouth of the gate. The ground shader carries the inlays.
  for (const dx of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = 190 + dx * (4.18 + i * 1.36);
      cube(grey, x, 0.16, 66, 0.48, 0.32, 0.48);
      put(new T.CylinderGeometry(0.13, 0.18, 0.51, 8).translate(x, 0.49, 66), bone);
      put(new T.SphereGeometry(0.2, 9, 6).translate(x, 0.81, 66), bone);
    }
  }
  // Street lamps at the mouth of the passage and waterside turn.
  for (const [x, z] of eastLamps) {
    cube(iron, x, 2.22, z, 0.133, 4.44, 0.133);
    cube(brass, x, 0.64, z, 0.26, 1.27, 0.26);
    for (const s of [-1, 1]) {
      cube(iron, x + s * 0.38, 4.39, z, 0.82, 0.07, 0.076);
      cube(warm, x + s * 0.72, 4.16, z, 0.26, 0.41, 0.26);
      cube(iron, x + s * 0.72, 4.39, z, 0.37, 0.1, 0.37);
    }
    pool(x, 0.027, z, 8, 7, '#ffc589');
  }
  for (const u of [158, 183, 206]) {
    const z = bankZ(u, 116);
    pool(u, 0.03, z, 7, 7, '#dc8a40');
  }
  return ({ x, z, w, d, h, type }: Solid) => {
    const west = type === 'westRow';
    if (!west && type !== 'oldRow') return false;
    const rnd = west ? westRow : eastRow;
    // A continuous stepped terrace at the western city limit. Only the
    // shopfront faces the street there. Keep the enclosed seams unlit.
    const edge = west && x < -150;
    cube(grey, x, h / 2, z, w, h, d);
    // Low two-storey brick and timber houses south of the east alley.
    // Their exposed gables and entry bays face north. Neither plot is
    // labelled with an unverified individual house number.
    const lowHouses = !west && x >= 124 && x < 150 && z > 32 && z < 39;
    const stories = h < 8 ? 1 : h < 11 ? 2 : 3;
    const step = (h - 3.93) / stories;
    const style = Math.floor(rnd() * 3);
    const trim = [bone, grey, jade][style];
    cube(iron, x, h, z, w + 0.53, 0.24, d + 0.53);
    cube(bone, x, h - 0.32, z, w + 0.36, 0.17, d + 0.36);
    for (const k of [-1, 1]) {
      const roof = new T.BoxGeometry(w + 0.75, 0.2, (d + 0.56) * 0.518);
      roof.rotateX(k * 0.211).translate(x, h + 0.12 + d * 0.053, z + k * ((d + 0.56) / 4));
      put(roof, iron);
    }
    cube(grey, x, h + 0.33 + d * 0.106, z, w + 1.14, 0.3, 0.24);
    for (let f = 0; f < 4; f++) {
      if (edge && f !== 1) continue;
      const angle = f * (pi / 2);
      const dx = Math.round(Math.sin(angle));
      const dz = Math.round(Math.cos(angle));
      const width = f % 2 ? d : w;
      const depth = f % 2 ? w : d;
      const X = (u: number, o = 0) => x + dx * (depth / 2 + o) + u * dz;
      const Z = (u: number, o = 0) => z + dz * (depth / 2 + o) - u * dx;
      const bar = (m: T.Material, u: number, y: number, o: number, a: number, b: number, c: number) => cube(m, X(u, o), y, Z(u, o), a, b, c, angle);
      const count = Math.max(2, Math.round(width / 3.85));
      const span = width / count;
      bar(trim, 0, 3.95, 0.15, width, 0.27, 0.39);
      bar(iron, 0, 0.1, 0.13, width, 0.2, 0.29);
      const index = Math.floor(rnd() * 6);
      const courtyard = lowHouses && f === 2;
      const umbrellas = west && !edge && (f === 0 || f === 3 || (f === 2 && z > 20));
      const oldGate = x < 135 ? 1 : 2;
      if (courtyard) {
        const centre = -width / 2 + span * (oldGate + 0.5);
        // A pitched row of barrel tiles. The profiled fascia continues
        // into a real sloping roof, visible from the opposite balcony.
        const top = new T.BoxGeometry(width + 0.07, 0.155, 1.268);
        put(top.rotateX(0.314).rotateY(angle).translate(X(0, 0.635), 4.09, Z(0, 0.635)), rope);
        bar(rope, 0, 3.823, 1.196, width + 0.072, 0.226, 0.118);
        const tiles = Math.ceil(width / 1.25);
        const len = (width + 0.072) / tiles;
        for (let j = 0; j < tiles; j++) {
          const at = (j + 0.5 - tiles / 2) * len;
          coat(6, X(at, 1.265), 3.883, Z(at, 1.265), len + 0.001, 0.353, angle, 1, 0.54, 0, 0);
          if (!compact) for (const end of [-0.38, 0.15]) {
            const lath = new T.CylinderGeometry(0.048, 0.046, 1.273, 6);
            put(lath.rotateX(Math.PI / 2 + 0.314).rotateY(angle).translate(X(at + end, 0.635), 4.17, Z(at + end, 0.635)), iron);
          }
        }
        const pipe = -width / 2 + 0.151;
        put(new T.CylinderGeometry(0.061, 0.064, 3.7, 8).translate(X(pipe, 0.372), 1.865, Z(pipe, 0.372)), iron);
        for (const y of [0.223, 1.848, 3.502]) bar(grey, pipe, y, 0.303, 0.153, 0.068, 0.318);
        // A stucco cornice over the dark brick, with short returned ends.
        bar(trim, 0, h - 0.19, 0.223, width - 0.012, 0.226, 0.568);
        bar(bone, 0, h + 0.021, 0.245, width + 0.063, 0.189, 0.608);
        for (let k = 0; k < 3; k++) {
          const w0 = span + 0.509 - 0.572 * k;
          bar(grey, centre, h + 0.247 + k * 0.208, 0.161, w0, 0.214, 0.301);
          bar(bone, centre, h + 0.352 + k * 0.208, 0.173, w0 + 0.088, 0.055, 0.424);
        }
        const eye = new T.TorusGeometry(0.244, 0.067, 6, 16).translate(X(centre, 0.416), h + 0.459, Z(centre, 0.416));
        put(eye, bone);
        bar(timber, centre, 3.859, 0.541, span + 0.241, 0.226, 1.062);
        bar(timber, centre, 3.725, 0.993, span + 0.369, 0.114, 0.206);
        bar(warm, centre, 3.668, 0.672, span * 0.474, 0.044, 0.159);
        for (const side of [-1, 1]) {
          const at = centre + side * span * 0.473;
          bar(bone, at, 3.36, 0.138, 0.299, 6.711, 0.261);
          for (const y of [0.281, 3.321, 3.603, 4.019, 6.604]) {
            bar(grey, at, y, 0.163, 0.433, 0.149, 0.344);
          }
          bar(timber, at, 3.466, 0.519, 0.159, 0.201, 0.704);
        }
        pool(X(centre, 0.774), 0.02, Z(centre, 0.774), 4.361, 4.711, '#ed9d53');
      }
      for (let i = 0; i < count; i++) {
        const u = -width / 2 + span * (i + 0.5);
        let id = (index + i) % 6;
        const busy = shops.filter((q) => (q.x - X(u)) ** 2 + (q.z - Z(u)) ** 2 < 20 * 20).map((q) => q.id);
        for (let k = 0; k < 6 && busy.includes(id); k++) id = (id + 5) % 6;
        const home = courtyard || (i + f + style) % 3 === 1 || busy.includes(id);
        const shaded = !umbrellas && !home && i % 2 === 0;
        // Long sightlines used to show four identical closed houses in a
        // row. Mix a worked grille, louvres, a carved door and a glazed
        // fanlight. Keep the old wedding couplets on a few thresholds.
        const slot = courtyard ? (x < 135 ? [2, 0, 2] : [1, 2, 0, 1])[i] : (i + f + style + index) % 4;
        // A half-closed shutter breaks up the two matching window bays.
        const shutter = courtyard && slot === 2 && i === 0;
        const shopWindow = (part: number, y: number, size: number) => {
          const offset = (2 - Math.floor(part / 3)) / 3 + 0.005;
          const left = (part % 3) / 3 + 0.005;
          quad(wares, X(u, 0.044), y, Z(u, 0.044), span - 0.105, size, angle, 0.323, 0.323, left, offset);
          if (courtyard && part === 8) {
            // Only the part behind the iron grilles is backlit. Leave the
            // lintel, brick jambs, ivy and sill in their real street light.
            const frameW = span - 0.105;
            for (const dir of [-1, 1]) {
              if ((shutter && dir === 1) || (x > 135 && dir === -1)) continue;
              const a = u + frameW * 0.149 * dir;
              quad(
                lamplit,
                X(a, 0.053),
                y + size * 0.144,
                Z(a, 0.053),
                frameW * 0.274,
                size * 0.494,
                angle,
                0.323 * 0.274,
                0.323 * 0.494,
                left + 0.323 * (0.363 + 0.149 * dir),
                offset + 0.323 * 0.397,
              );
            }
          }
        };
        if (home) {
          if (slot === 3 || span < 2.28) {
            quad(homes, X(u, 0.035), 1.99, Z(u, 0.035), span - 0.09, 3.88, angle, 0.245, 0.986, ((style + f) % 4) * 0.25 + 0.002, 0.007);
          } else {
            shopWindow(6 + slot, 1.991, 3.866);
            bar(iron, u, 3.718, 0.21, span - 0.158, 0.116, 0.474);
            if (slot === 2) {
              if (courtyard) {
                // Continue the window plinth down to the pavement and
                // replace the baked-in planters with the objects below.
                const baseW = span - 0.101;
                for (const dir of [-1, 1]) {
                  const a = u + dir * baseW * 0.25;
                  coat(
                    shutter ? 5 : 2,
                    X(a, 0.061),
                    0.703,
                    Z(a, 0.061),
                    baseW / 2 + 0.001,
                    1.287,
                    angle,
                    0.979,
                    0.798,
                    0.01,
                    dir < 0 ? 0.033 : 0.189,
                  );
                }
                bar(grey, u, 1.336, 0.129, baseW * 0.745, 0.082, 0.231);
              } else bar(grey, u, 0.961, 0.129, span * 0.69, 0.082, 0.231);
            } else {
              bar(timber, u, 1.613, 0.071, 0.046, 2.78, 0.071);
              for (const e of [-1, 1]) bar(brass, u + e * 0.113, 1.47, 0.115, 0.038, 0.219, 0.057);
            }
          }
          if (slot !== 2) bar(bone, u, 0.105, 0.154, span * 0.73, 0.205, 0.274);
        } else {
          shops.push({ x: X(u), z: Z(u), id });
          shopWindow(id, 1.591, 3.114);
          const stain = [jade, clay, timber][id % 3];
          bar(stain, u, 3.459, 0.098, span - 0.108, 0.787, 0.194);
          // A name goes on the cloth valance OR the wooden fascia.
          if (shaded) {
            for (const y of [3.516, 3.701]) bar(timber, u, y, 0.208, span - 0.231, 0.044, 0.042);
          } else {
            quad(atlas, X(u, 0.207), 3.468, Z(u, 0.207), span - 0.177, 0.719, angle, 0.1638, 0.144, id / 6 + 0.0015, 0.054);
          }
          bar(warm, u, 3.074, 0.188, span * 0.926, 0.042, 0.141);
          for (const e of [-1, 1]) bar(stain, u + (span / 2 - 0.155) * e, 1.575, 0.118, 0.194, 3.113, 0.224);
          const sill = id === 0 || id === 5 ? 0.513 : 0.173;
          bar(timber, u, sill / 2, 0.121, span - 0.305, sill, 0.196);
          bar(brass, u, sill + 0.024, 0.137, span - 0.306, 0.05, 0.236);
          if (id === 2 && !compact) {
            for (let k = 0; k < 3; k++) {
              const a = u + (0.181 + 0.066 * k) * span;
              const cloth = k === 0 ? jade : k === 1 ? clay : brass;
              bar(cloth, a, 1.192, 0.124, span * 0.061, 1.991 - k * 0.342, 0.139);
              for (const y of [0.428, 0.567]) bar(bone, a, y + k * 0.171, 0.195, span * 0.059, 0.045, 0.013);
            }
          }
        }
        const house = (f * 7 + i + style * 3 + index) % 9;
        for (let level = 0; level < stories; level++) {
          const y = 3.93 + step * (level + 0.5);
          const middle = courtyard ? i !== oldGate : house === 0 || house === 4 || house === 6;
          if (middle) {
            // Worn shutters and grillework in the growing gaps between
            // restored arched windows. No new samplers for the second storey.
            const kind = (house + level) % 3;
            const part = courtyard ? (x < 135 ? (i === 0 ? 0 : 3) : [1, 4, 0, 5][i]) : [3, 1, 4][kind];
            const bottom = (2 - Math.floor(part / 3)) / 3 + 0.005;
            quad(walls, X(u, 0.034), y, Z(u, 0.034), span - 0.046, step, angle, 0.321, 0.323, (part % 3) / 3 + 0.006, bottom);
          } else {
            const part = (index + i + 2 * style + f) % 6;
            const bottom = 0.204 + 0.4 * ((level + i) % 2);
            quad(atlas, X(u, 0.026), y, Z(u, 0.026), span - 0.054, step, angle, 0.1638, 0.392, part / 6 + 0.0015, bottom);
          }
          bar(trim, u, 4 + step * (level + 0.134), 0.084, span * 0.91, 0.11, 0.24);
          if (level || compact || (!middle && house % 3 !== 2) || span < 2.62) continue;
          const base = 4 + step * 0.134;
          const rack = span * 0.776;
          bar(trim, u, base, 0.254, rack + 0.12, 0.159, 0.612);
          bar(timber, u, base + 0.813, 0.504, rack, 0.082, 0.096);
          for (let k = -3; k <= 3; k++) bar(jade, u + (rack * k) / 6, base + 0.427, 0.493, 0.051, 0.812, 0.058);
          if (house === 6) {
            bar(clay, u, base + 0.338, 0.421, rack * 0.663, 0.412, 0.292);
            for (const e of [-1, 1]) {
              const a = u + rack * 0.162 * e;
              quad(branch, X(a, 0.476), base + 0.809, Z(a, 0.476), rack * 0.488, 1.047, angle + e * 0.18, e);
            }
          }
        }
        const column = u - span / 2;
        bar(trim, column, h * 0.5, 0.063, 0.2, h, 0.28);
        bar(grey, column, 0.31, 0.105, 0.33, 0.62, 0.34);
        bar(brass, column, 3.82, 0.165, 0.41, 0.31, 0.39);
        // Don't put low awnings or lanterns inside the fruit umbrellas.
        if (umbrellas || (lowHouses && f % 2 !== 0)) continue;
        if (courtyard) {
          for (const t of [-1, 1]) {
            const e = u + span * t * 0.363;
            bar(rope, e, 3.619, 0.543, 0.116, 0.123, 0.892);
            const brace = new T.BoxGeometry(0.093, 0.104, 0.706);
            put(brace.rotateX(-0.619).rotateY(angle).translate(X(e, 0.397), 3.385, Z(e, 0.397)), timber);
          }
          for (const level of [0, 1, 2]) {
            const cy = 0.613 + 1.214 * level;
            coat(5, X(column, 0.219), cy, Z(column, 0.219), 0.203, 1.215, angle, 0.153, 0.956, 0.259 * level, 0);
          }
          coat(2, X(column, 0.289), 0.305, Z(column, 0.289), 0.334, 0.611, angle, 0.252, 0.493);
          if (shutter) {
            const wing = u + span * 0.149;
            const leafW = span * 0.298;
            bar(rope, wing, 2.51, 0.118, leafW + 0.085, 2.094, 0.094);
            quad(wares, X(wing, 0.181), 2.51, Z(wing, 0.181), leafW, 2.017, angle, 0.07, 0.258, 0.435, 0.021);
            for (const y of [1.78, 3.16]) bar(iron, wing, y, 0.203, leafW * 0.936, 0.044, 0.04);
            // A wooden window seat with brick supports under the sill.
            bar(timber, u, 0.44, 0.306, span * 0.664, 0.108, 0.514);
            coat(4, X(u, 0.569), 0.44, Z(u, 0.569), span * 0.664, 0.108, angle, 0.992, 0.087);
            for (const side of [-1, 1]) {
              const at = u + side * 0.249 * span;
              bar(grey, at, 0.194, 0.31, 0.217, 0.388, 0.423);
              coat(2, X(at, 0.528), 0.194, Z(at, 0.528), 0.217, 0.388, angle, 0.168, 0.322);
            }
          } else if (slot === 2) {
            const hand = x > 135 ? -1 : 1;
            for (const k of hand < 0 ? [0] : [0, 1]) {
              const pot = u + (span * 0.292 - 0.553 * k) * hand;
              const off = 0.473 + 0.12 * k;
              const scale = hand < 0 ? 1.397 : 1 - k * 0.313;
              const planter = new T.CylinderGeometry(0.234 * scale, 0.164 * scale, 0.342 * scale, 9);
              put(planter.translate(X(pot, off), 0.171 * scale, Z(pot, off)), clay);
              put(new T.CylinderGeometry(0.247 * scale, 0.245 * scale, 0.059, 9).translate(X(pot, off), 0.347 * scale, Z(pot, off)), timber);
              for (const q of [-1, 0, 1]) {
                const a = pot + q * 0.086;
                quad(branch, X(a, off), 0.713 * scale, Z(a, off), scale * 0.85, scale * 0.947, angle + q * 1.151, hand);
              }
            }
          }
          if (i === oldGate) continue;
        }
        if (shaded) {
          const m = awning[(style + f) % 3];
          const b = new T.BoxGeometry(span - 0.14, 0.13, 1.14);
          put(b.rotateX(0.255).rotateY(angle).translate(X(u, 0.52), 3.2, Z(u, 0.52)), m);
          bar(m, u, 2.907, 1.044, span - 0.12, 0.381, 0.094);
          quad(atlas, X(u, 1.097), 2.91, Z(u, 1.097), Math.min(span - 0.179, 2.256), 0.373, angle, 0.151, 0.098, id / 6 + 0.008, 0.073);
          bar(warm, u, 3.04, 0.3, span - 0.4, 0.037, 0.052);
          pool(X(u, 1), 0.03, Z(u, 1), 5.3, 4.9, '#ffbe67');
        } else if (courtyard ? (x < 135 || i === 1 || i === 0) : (i + f) % 3 === 0) {
          const offset = courtyard ? 0.894 : 1.1;
          const at = courtyard ? u + 0.081 * span : u;
          const cy = courtyard ? 3.128 : 3.31;
          const px = X(at, offset);
          const pz = Z(at, offset);
          bar(timber, at, 3.762, 0.64, 0.092, 0.101, 1.28);
          bar(rope, at, cy + 0.471, offset, 0.02, 0.37, 0.021);
          put(skin.clone().translate(px, cy, pz), paper);
          for (const pole of [-1, 1]) {
            put(new T.CylinderGeometry(0.137, 0.131, 0.061, 8).translate(px, cy + pole * 0.329, pz), brass);
          }
          bar(tassel, at, cy - 0.511, offset, 0.047, 0.306, 0.047);
          bar(warm, at, cy - 0.421, offset, 0.062, 0.045, 0.062);
          if (courtyard) pool(px, 0.03, pz, 2.976, 4.231, '#ff6837');
        }
      }
      if (!courtyard && width > 12 && (edge || f % 2 === 0)) {
        bar(bone, 0, h + 0.35, 0.04, 5.3, 0.76, 0.23);
        bar(trim, 0, h + 0.83, 0.05, 3.79, 0.42, 0.23);
        bar(bone, 0, h + 1.1, 0.05, 2.82, 0.24, 0.31);
      }
    }
    return true;
  };
}
