import * as T from 'three';
import { BufferGeometryUtils } from 'three/addons';
import { lanes, carX } from './traffic';
import { soft } from './materials';

const pi = Math.PI;
// One body and a single instanced draw per paint scheme. Vehicle names and
// plates are omitted as the cars move at 68–94 km/h and pass in under 0.3 s.
function car(van: boolean, color: string) {
  const parts: T.BufferGeometry[] = [];
  const add = (g: T.BufferGeometry, c: string) => {
    const rgb = new T.Color(c).toArray();
    g.setAttribute('color', new T.Float32BufferAttribute(Array(g.attributes.position.count).fill(rgb).flat(), 3));
    parts.push(g);
  };
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: string) => add(new T.BoxGeometry(w, h, d).translate(x, y, z), c);
  const l = (van ? lanes[1] : lanes[0]).length;
  const top = van ? 2.67 : 1.52;
  const dark = '#121a28';
  const silver = '#89a1ad';
  // Three stepped, tapered rings between the beltline and the roof.
  function shell(y: number, y2: number, back: number, front: number, w: number, inset: number, nose: number, c: string) {
    const g = new T.BoxGeometry(front - back, y2 - y, w);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) {
        p.setX(i, p.getX(i) + (p.getX(i) > 0 ? -nose : inset));
        p.setZ(i, p.getZ(i) * 0.91);
      }
    g.computeVertexNormals();
    add(g.translate((front + back) / 2, (y2 + y) / 2, 0), c);
  }
  box(0, 0.41, 0, l, 0.25, 1.94, '#28364c');
  shell(0.51, 0.95, -l / 2, l / 2, 2, 0.08, 0.17, color);
  const back = van ? -2.96 : -1.98;
  const front = van ? 2.87 : 1.34;
  const base = van ? 1.31 : 0.96;
  const nose = van ? 0.54 : 0.74;
  const inset = van ? 0.04 : 0.61;
  if (van) box(-0.04, 1.13, 0, 5.86, 0.37, 1.82, color);
  shell(base - 0.02, top, back, front, 1.81, inset, nose, '#223953');
  box((back + front + inset - nose) / 2, top, 0, front - back - inset - nose + 0.06, 0.086, 1.67, color);
  box(l / 2, 0.55, 0, 0.027, 0.23, 1, dark);
  for (const k of [-1, 1]) {
    box(k * (l / 2 + 0.02), 0.49, 0, 0.036, 0.16, 0.46, '#3f85c2');
    box(-l / 2, 0.774, k * 0.701, 0.045, 0.174, 0.39, '#ff2712');
    box(l / 2 - 0.038, 0.725, k * 0.724, 0.16, 0.144, 0.41, '#e8fcff');
    box(front - 0.27, base + 0.054, k * 1.01, 0.15, 0.118, 0.25, color);
    box(-0.31, (top + base) * 0.5, k * 0.861, 0.104, top - base, 0.099, dark);
    box(-0.21, 0.908, k * 0.928, 0.19, 0.061, 0.053, silver);
    if (van) {
      box(-1.85, 1.96, k * 0.844, 2.25, 1.4, 0.15, color);
      box(-0.05, 1.09, k * 0.925, 5.83, 0.186, 0.034, '#23698b');
      box(1.42, 1.96, k * 0.857, 0.095, 1.36, 0.095, dark);
      box(-1.85, 2.13, k * 0.926, 1.93, 0.78, 0.04, '#283c4e');
      box(-1.85, 2.13, k * 0.953, 0.064, 0.78, 0.04, color);
      box(-2.84, 1.41, k * 0.937, 0.14, 0.53, 0.029, '#ff3516');
    }
    for (const s of [-1, 1]) {
      const x = k * l * 0.318;
      add(new T.CylinderGeometry(0.362, 0.362, 0.22, 12).rotateX(pi / 2).translate(x, 0.358, s * 0.91), '#0b1017');
      add(new T.CylinderGeometry(0.21, 0.21, 0.03, 10).rotateX(pi / 2).translate(x, 0.358, s * 1.03), silver);
    }
  }
  return BufferGeometryUtils.mergeGeometries(parts);
}

export function express(scene: T.Scene) {
  const paint = ['#ac5145', '#9ab5c9', '#205464', '#c9d1d5', '#dd9550', '#2f486d', '#207473', '#edab45'];
  const body = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#121621' });
  const group = new T.Group();
  const fleet = paint.map((color, i) => {
    const mesh = new T.InstancedMesh(car(i === 3 || i >= 6, color), body, Math.max(...lanes.map(l => l.count)));
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  });
  const glow = new T.InstancedMesh(
    new T.PlaneGeometry(6, 3.65).rotateX(-pi / 2),
    new T.MeshBasicMaterial({
      transparent: true,
      map: soft,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.68,
    }),
    lanes.reduce((n, lane) => n + 2 * lane.count, 0),
  );
  glow.frustumCulled = false;
  const matrix = new T.Matrix4();
  group.add(glow);
  scene.add(group);
  const rear = new T.Color('#e83211');
  const front = new T.Color('#c1e7ff');
  return (eye: T.Vector3, t: number) => {
    group.visible = eye.z < -52 && eye.x < 105 && eye.y > -1;
    if (!group.visible) return;
    for (const m of fleet) m.count = 0;
    glow.count = 0;
    lanes.forEach(({ z, count, length }, i) => {
      for (let j = 0; j < count; j++) {
        const x = carX(i, j, t);
        const index = (j * 2 + i / 2 + Math.floor(j / 3)) % 5;
        const m = fleet[i === 1 ? [3, 6, 3, 7, 6, 3][j % 6] : index >= 3 ? index + 1 : index];
        m.setMatrixAt(m.count++, matrix.makeTranslation(x, 0, z));
        for (const k of [-1, 1]) {
          glow.setColorAt(glow.count, k === 1 ? front : rear);
          glow.setMatrixAt(glow.count++, matrix.makeTranslation(x + k * (length / 2 + 0.76), 0.037, z));
        }
      }
    });
    for (const m of fleet) m.instanceMatrix.needsUpdate = true;
    glow.instanceMatrix.needsUpdate = true;
    if (glow.instanceColor) glow.instanceColor.needsUpdate = true;
  };
}
