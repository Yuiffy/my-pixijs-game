import * as T from 'three';
import { clamp } from './island';
import { Batch, blend, group, place, rgb, tint } from './paint';
import { height, stampMap, width } from './trailchart';
import { type Hiker, palette, walkerHat, inktips, feathers } from './walk';

const { PI, sin, cos, abs, min, tan } = Math;
const ratio = width / height;
export const birdPage = { side: 1.23, front: 0.46 };
export const walkerPage = { side: 0.92, front: 0.39 };

// A reader in a big group can step up for a closer look. In first person
// only, omit birds directly between their eyes and the sheet. No terrain,
// quest props or other players' cameras are changed.
export function paperView() {
  const ray = new T.Vector3();
  const point = new T.Vector3();
  let focus = '';
  let nearest = Infinity;
  let end = 1;
  return {
    begin() {
      focus = '';
      nearest = Infinity;
    },
    consider(q: Hiker, camera: T.PerspectiveCamera) {
      const pos = camera.position;
      const { body, aim } = q;
      const dx = pos.x - body.x;
      const dz = -pos.z - body.z;
      const facing = dx * sin(aim) + dz * cos(aim);
      const depth = dx * dx + dz * dz;
      if (depth >= nearest || depth >= 64 || facing < 1.46 || facing * facing < 0.26 * depth) return;
      const { side, front } = q.hat === walkerHat ? walkerPage : birdPage;
      const a = -side * cos(aim) + front * sin(aim);
      const b = side * sin(aim) + front * cos(aim);
      point.set(body.x + a, body.y + 1.914, -body.z - b).project(camera);
      if (point.z < 0 || point.z >= 1 || abs(point.x) > 0.92 || abs(point.y) > 0.91) return;
      // Include the presenting wing in the line of sight.
      ray.set(body.x + 0.58 * a, body.y + 1.69, -body.z - 0.58 * b).sub(pos);
      // A bird standing shoulder-to-shoulder with the presenter can have
      // its centre just beyond the paper and its head in front of it.
      end = 1 + 1.06 / ray.length();
      nearest = depth;
      focus = q.id;
    },
    get reader() {
      return focus;
    },
    inFront(q: Hiker, camera: T.PerspectiveCamera) {
      if (!focus || q.id === focus) return false;
      const b = q.body;
      point.set(b.x, b.y + 1.35, -b.z).sub(camera.position);
      const depth = point.dot(ray) / ray.lengthSq();
      if (depth < 0 || depth > end) return false;
      const along = min(1, depth);
      const radius = 1.24 + 0.91 * along;
      return point.addScaledVector(ray, -along).lengthSq() < radius * radius;
    },
  };
}

// Six leaves, two creases and a dog-eared corner. Vertices have real depth
// so the light and the silhouette change as the paper is raised.
function pageGeometry() {
  const sheet = new T.BufferGeometry();
  const points: number[] = [];
  const chart: number[] = [];
  const colors: number[] = [];
  const triangles: number[] = [];
  const xs = [0, 0.05, 0.305, 1 / 3, 0.367, 0.64, 2 / 3, 0.7, 0.954, 1];
  const ys = [0, 0.044, 0.25, 0.49, 0.5, 0.52, 0.74, 0.948, 1];
  for (const [j, v] of ys.entries()) {
    for (const [i, u] of xs.entries()) {
      const corner = v === 1 && u === 1;
      const uv = corner ? 0.975 : u;
      const vv = corner ? 0.979 : v;
      const rise = [0.002, 0.009, 0.029, 0.038, 0.032, -0.01, -0.02, -0.012, 0.024, 0.033][i];
      const z = rise + abs(vv - 0.5) * 0.023 + 0.006 * sin(7 * uv + 4 * vv) + (corner ? 0.019 : 0);
      points.push((uv - 0.5) * ratio, vv - 0.5 + 0.0055 * sin(13 * uv + vv * 2.4), z);
      chart.push(uv, vv);
      const tone = (i <= 3 ? 1 : i <= 6 ? 0.85 : 0.976) - (j === 4 ? 0.06 : 0) - (i === 6 ? 0.097 : 0);
      colors.push(tone, tone, tone * 0.972);
      if (i && j) {
        const n = j * xs.length + i;
        const a = n - xs.length;
        triangles.push(a - 1, a, n, n, n - 1, a - 1);
      }
    }
  }
  sheet.setIndex(triangles);
  sheet.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  sheet.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  sheet.setAttribute('uv', new T.Float32BufferAttribute(chart, 2));
  return sheet;
}

// Reuse the existing "look what I found" gesture. The actual printed side
// faces the hiking party. A small texture per printing place is shared by
// every bird, and never sent over the wire.
const prints = new Map<number, T.MeshBasicMaterial>();
export function showMap(origin: number) {
  let ink = prints.get(origin);
  if (!ink) {
    const sheet = document.createElement('canvas');
    stampMap(sheet, origin, 256);
    const map = new T.CanvasTexture(sheet);
    map.colorSpace = T.SRGBColorSpace;
    ink = new T.MeshBasicMaterial({ map, side: T.DoubleSide, vertexColors: true, toneMapped: false });
    prints.set(origin, ink);
  }
  return new T.Mesh(pageGeometry().rotateY(PI), ink);
}

function grips(p: Hiker) {
  const b = new Batch();
  const bird = p.hat !== walkerHat;
  const cuff = rgb(bird ? feathers[p.down] : palette[p.color]);
  const tip = bird ? rgb(inktips[p.wing]) : 0xfff2cd;
  for (const sign of [-1, 1]) {
    const side = sign * (ratio / 2);
    const y = sign < 0 ? -0.315 : -0.273;
    if (bird) {
      b.oval(side + 0.246 * sign, y - 0.262, -0.033, 0.165, 0.264, 0.123, cuff, 13, 8, 0, 0.74 * sign);
      b.oval(side + 0.119 * sign, y - 0.132, -0.034, 0.126, 0.161, 0.084, blend(cuff, tip, 0.35), 12, 7, 0, 0.65 * sign);
      for (let j = 0; j < 3; j++) {
        const reach = j === 0 ? 0.116 : 0.113 - 0.012 * j;
        b.oval(side + (0.045 + 0.012 * j) * sign, y - 0.045 * j, -0.073, reach, 0.046, 0.049, tint(tip, 1.15 - j * 0.08), 11, 6, 0, sign * (0.57 - 0.095 * j));
      }
    } else {
      b.tube([side + 0.158 * sign, -0.745, -0.151], [side + 0.052 * sign, y - 0.101, -0.018], 0.107, 0.086, cuff, 13);
      b.oval(side + 0.036 * sign, y - 0.022, -0.05, 0.069, 0.091, 0.079, tip, 12, 7, 0, 0.29 * sign);
      b.oval(side - 0.01 * sign, y + 0.016, -0.084, 0.071, 0.041, 0.036, tint(tip, 1.095), 11, 6, 0, 0.43 * sign);
    }
  }
  return b;
}

export function foldout(camera: T.PerspectiveCamera, pigment: T.Material) {
  const root = group(camera);
  root.visible = false;
  let open = 0;
  let stamp = -1;
  let texture: T.CanvasTexture | undefined;
  let shade = '';
  let wings: T.Mesh | undefined;
  return (p: Hiker, now: number, dt: number, reading: boolean, still: boolean) => {
    const { hand } = p;
    root.visible = reading && hand?.item === 'map';
    if (!root.visible || !hand) {
      open = 0;
      return;
    }
    if (!texture) {
      const sheet = document.createElement('canvas');
      texture = new T.CanvasTexture(sheet);
      texture.colorSpace = T.SRGBColorSpace;
      const ink = new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide, vertexColors: true, toneMapped: false });
      const page = new T.Mesh(pageGeometry(), ink);
      page.name = 'paper-map';
      root.add(page);
    }
    if (stamp !== hand.n) {
      stamp = hand.n;
      stampMap(texture.image, stamp);
      texture.needsUpdate = true;
    }
    const color = [p.hat, p.wing, p.down, p.color].join('-');
    if (color !== shade) {
      wings?.removeFromParent();
      wings?.geometry.dispose();
      wings = grips(p).mesh(pigment, root);
      shade = color;
    }
    open = still ? 1 : clamp(open + dt * 4.3);
    const lift = 1 - (1 - open) ** 3;
    const stride = still ? 0 : clamp(p.body.run);
    const sway = still ? 0 : sin(now * 1.7) * 0.006 + sin(p.body.walk) * stride * 0.019;
    const d = 0.339;
    const half = d * tan((camera.fov * PI) / 360);
    const size = 2 * half * min(0.772, (0.837 * camera.aspect) / ratio);
    root.scale.set(size * (0.5 + 0.5 * lift), size, size);
    root.rotation.set(-0.119 - 0.69 * (1 - lift), -0.028 + sway * 0.73, 0.019 + sway);
    const rest = camera.aspect < 0.74 ? 0.14 : 0.073;
    place(root, size * sway, half * (rest - (1 - lift) * 1.32 - 0.215 * stride + sway * cos(now)), d);
  };
}
