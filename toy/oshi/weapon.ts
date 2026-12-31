import { signatureModel } from './signature-gear';
import { paired, signature } from './loadout';
import * as T from 'three';
import { BufferGeometryUtils } from 'three/addons';
import { basic, box, std } from './materials';
import { arts } from './arts';

const steel = std('#b4c3d3');
const gold = basic('#ffb650');
const carbon = std('#252c37');
const blueSteel = std('#405069');
const leather = std('#6b4430');
const red = std('#c12d1f');
export const grip = std('#312b32');
const cache = new Map<number, T.Group>();
// Coordinates follow the character's hand. +Z is the piercing direction.
function form(g: T.Group, mat: T.Material, width: number, points: number[][]) {
  const shape = new T.Shape();
  points.forEach(([z, y], i) => (i ? shape.lineTo(-z, y) : shape.moveTo(-z, y)));
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth: width,
    bevelSize: 0.006,
    bevelThickness: 0.006,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -width / 2);
  geo.rotateY(Math.PI / 2);
  g.add(new T.Mesh(geo, mat));
}
// Opaque, static tools share a single material and one indexed draw per
// hand. The blade keeps the original contact profile in strike-pose.ts.
const forged = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.44, metalness: 0.22 });
forged.onBeforeCompile = (s) => {
  s.vertexShader = `attribute float finish;
  varying vec4 cut;
  ${s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncut=vec4(position,finish);')}`;
  s.fragmentShader = `varying vec4 cut;
  ${s.fragmentShader.replace(
    '#include <opaque_fragment>',
    `// A narrow polished highlight crossing the blade as the wrist turns.
    if(cut.w>.5) {
      vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float angle=ray.y+ray.x*.27+ray.z*.49;
      float stripe=sin(angle*8.8+cut.z*4.2);
      float glint=smoothstep(.76,.997,stripe);
      float bevel=smoothstep(.19,.96,abs(normal.y));
      float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      vec3 lightBand=mix(vec3(.88,.64,.43),vec3(.67,.83,1.),smoothstep(-.17,.69,angle));
      outgoingLight=outgoingLight*(.43+.28*stripe+.28*bevel)+lightBand*(.218*glint+.21*rim+.042);
      if(cut.w>1.5) outgoingLight=.27*outgoingLight+diffuseColor.rgb*(1.62+.69*glint)+.034*lightBand;
    }
    #include <opaque_fragment>`,
  )}`;
};

function solidTool(g: T.Group, edge: T.Material) {
  const parts: T.BufferGeometry[] = [];
  for (const item of g.children) {
    if (!(item instanceof T.Mesh)) continue;
    const m = item.material;
    item.updateMatrix();
    const piece = item.geometry.clone().applyMatrix4(item.matrix);
    const { count } = piece.attributes.position;
    const finish = m === edge ? 2 : m === steel || m === blueSteel || m === gold ? 1 : 0;
    const colors = new T.BufferAttribute(new Float32Array(3 * count), 3);
    for (let i = 0; i < count; i++) colors.setXYZ(i, m.color.r, m.color.g, m.color.b);
    piece.setAttribute('color', colors);
    piece.setAttribute('finish', new T.BufferAttribute(new Uint8Array(count).fill(finish), 1));
    if (!piece.index) piece.setIndex(Array.from({ length: count }, (_, i) => i));
    parts.push(piece);
  }
  const mesh = new T.Mesh(BufferGeometryUtils.mergeGeometries(parts), forged);
  g.clear().add(mesh);
}

export function weapon(n: number) {
  const last = cache.get(n);
  if (last) return last.clone();
  if (signature(n)) {
    const special = signatureModel(n);
    cache.set(n, special);
    return special.clone();
  }
  const g = new T.Group();
  const light = basic(arts[n].color);
  const l = [1.13, 1.12, 0.87, 1.6, 1.32, 0.78][n];
  // The grip sits between the palm and the curled inner fingers.
  box(g, grip, 0, 0, 0.018, 0.041, 0.041, 0.4);
  box(g, gold, 0, 0, -0.167, 0.067, 0.067, 0.049);
  for (let i = 0; i < 5; i++) box(g, carbon, 0, 0, -0.105 + i * 0.061, 0.045, 0.045, 0.027).rotation.z = 0.27;
  // Ferrules, end cap and a leather wrap, all within the palm clearance.
  const ring = (mat: T.Material, z: number, radius: number, depth: number) => {
    const geo = new T.CylinderGeometry(radius, radius, depth, 10);
    g.add(new T.Mesh(geo.rotateX(Math.PI / 2).translate(0, 0, z), mat));
  };
  const rivet = (mat: T.Material, x: number, y: number, z: number, radius: number) => {
    const pin = new T.CylinderGeometry(radius, radius, 0.006, 8);
    g.add(new T.Mesh(pin.rotateZ(Math.PI / 2).translate(x, y, z), mat));
  };
  ring(blueSteel, -0.136, 0.037, 0.016);
  ring(light, -0.158, 0.04, 0.009);
  ring(steel, 0.174, 0.036, 0.018);
  for (let i = 0; i < 4; i++) ring(i === 3 ? gold : leather, -0.075 + i * 0.061, 0.028, 0.019);
  if (n === 4 || n === 1) {
    box(g, carbon, 0, 0, (l + 0.19) / 2, 0.069, 0.082, l - 0.19);
    box(g, n === 1 ? red : gold, 0, 0, l * 0.67, 0.078, 0.088, 0.25);
    box(g, steel, 0, 0, l * 0.87, 0.09, 0.102, 0.22);
    if (n === 1) {
      form(g, red, 0.113, [
        [0.9, -0.14],
        [1.25, -0.27],
        [1.18, -0.06],
        [1.24, 0.22],
        [0.86, 0.26],
        [1, 0.054],
      ]);
      form(g, light, 0.12, [
        [0.85, 0.258],
        [1.246, 0.218],
        [1.25, 0.29],
        [0.82, 0.36],
      ]);
      // Pressed socket, inspection stripe and the two bolts through it.
      form(g, blueSteel, 0.116, [
        [0.946, 0.088], [1.168, 0.065], [1.195, 0.179], [0.908, 0.207],
      ]);
      form(g, steel, 0.117, [
        [0.978, -0.134], [1.219, -0.246], [1.145, -0.096],
      ]);
      box(g, steel, 0, 0, 1.09, 0.132, 0.128, 0.108);
      for (const s of [-1, 1]) {
        rivet(carbon, s * 0.067, 0, 1.09, 0.042);
        rivet(gold, s * 0.072, 0, 1.09, 0.023);
        for (const z of [1, 1.145]) rivet(steel, s * 0.064, 0.14, z, 0.018);
        for (const z of [1.054, 1.09]) box(g, light, s * 0.066, 0.141, z, 0.008, 0.061, 0.014).rotation.x = 0.43;
      }
    } else {
      box(g, carbon, 0, 0, l - 0.06, 0.235, 0.62, 0.34);
      for (const s of [-1, 1]) {
        box(g, steel, 0, 0.32 * s, l - 0.06, 0.251, 0.14, 0.368);
        box(g, light, 0, 0.212 * s, l - 0.06, 0.243, 0.04, 0.35);
        box(g, blueSteel, 0.119 * s, 0, l - 0.06, 0.014, 0.36, 0.28);
        box(g, red, 0.126 * s, 0, l - 0.06, 0.02, 0.19, 0.18).rotation.x = Math.PI / 4;
        rivet(carbon, s * 0.137, 0, l - 0.06, 0.064);
        rivet(steel, s * 0.142, 0, l - 0.06, 0.038);
        for (const j of [-1, 1]) {
          for (const z of [l - 0.167, l + 0.047]) rivet(gold, s * 0.128, j * 0.148, z, 0.014);
          for (let i = 0; i < 4; i++) {
            box(g, carbon, 0.126 * s, j * 0.307, l - 0.189 + i * 0.085, 0.006, 0.108, 0.036).rotation.x = 0.46;
          }
        }
      }
    }
  } else if (n === 2) {
    for (let i = 0; i < 3; i++) {
      const r = 0.082 - 0.014 * i;
      const z = 0.315 + i * 0.243;
      ring(i === 1 ? carbon : steel, z, r * 0.5, 0.26);
      ring(blueSteel, z - 0.073, r * 0.518, 0.077);
      ring(gold, z - 0.093, r * 0.531, 0.013);
      ring(light, z + 0.103, (r + 0.007) * 0.5, 0.038);
      for (const s of [-1, 1]) rivet(steel, r * 0.52 * s, 0, z - 0.058, 0.009);
    }
    box(g, steel, 0, 0, 0.94, 0.083, 0.085, 0.067);
    for (const s of [-1, 1]) rivet(carbon, s * 0.042, 0, 0.94, 0.02);
  } else {
    const h = n === 3 ? 0.049 : 0.075;
    const b = n === 3 ? -0.09 : 0;
    box(g, gold, 0, 0, 0.207, 0.105, n === 5 ? 0.178 : 0.254, 0.046);
    form(g, steel, 0.044, [
      [0.22, -h],
      [l * 0.81, b - h],
      [l, b - h * 0.74],
      [l * 0.84, b + h],
      [0.22, h],
    ]);
    form(g, light, 0.048, [
      [0.24, h * 0.77],
      [l * 0.838, b + h * 0.77],
      [l, b - h * 0.74],
      [l * 0.85, b + h + 0.015],
      [0.24, h + 0.015],
    ]);
    // Recessed dark centre with an inset line parallel to the spine.
    const rise = b / (l * 0.84 - 0.22);
    const spine = (z: number, fraction: number) => [z, rise * (z - 0.22) + h * fraction];
    form(g, blueSteel, 0.046, [
      spine(0.23, -0.79), spine(l * 0.806, -0.79), spine(l * 0.924, -0.51),
      spine(l * 0.798, 0.34), spine(0.37, 0.34), spine(0.28, 0.65), spine(0.23, 0.65),
    ]);
    form(g, light, 0.048, [
      spine(0.391, -0.07), spine(l * 0.792, -0.07), spine(l * 0.837, 0.082), spine(0.41, 0.082),
    ]);
    // The bevel is visible edge-on from the play camera. Inlay a
    // hairline of steel without changing the contact edge or knife tip.
    const lineStart = 0.344;
    const lineEnd = l * 0.8;
    const slope = b / (l * 0.85 - 0.24);
    const mid = (lineStart + lineEnd) / 2;
    const ridge = box(g, blueSteel, 0, h + 0.021 + slope * (mid - 0.24), mid, 0.017, 0.003, lineEnd - lineStart);
    ridge.rotation.x = -Math.atan(slope);
    ring(blueSteel, 0.21, 0.061, 0.053);
    for (const s of [-1, 1]) {
      box(g, blueSteel, 0, (n === 5 ? 0.071 : 0.106) * s, 0.21, 0.109, 0.022, 0.05);
      box(g, carbon, s * 0.032, 0, 0.281, 0.012, 1.42 * h, 0.107);
      box(g, gold, s * 0.039, 0, 0.281, 0.005, 0.045, 0.045).rotation.x = Math.PI / 4;
      box(g, light, s * 0.042, 0, 0.281, 0.005, 0.026, 0.026).rotation.x = Math.PI / 4;
      for (let j = 0; j < 3; j++) {
        const z = 0.381 + j * 0.033;
        box(g, gold, s * 0.03, rise * (z - 0.22) - h * 0.455, z, 0.004, 0.49 * h, 0.01).rotation.x = -0.48;
      }
    }
  }
  solidTool(g, light);
  cache.set(n, g);
  return g.clone();
}

// A small, centred exhibit for a street case. Use clones of the hand models
// so that their geometry stays shared and the folded parasol stays closed.
export function displayWeapon(n: number) {
  const group = new T.Group();
  const blade = weapon(n);
  const box3 = new T.Box3().setFromObject(blade);
  const length = Math.max(0.5, box3.max.z - box3.min.z);
  blade.position.copy(box3.getCenter(new T.Vector3())).negate();
  group.add(blade);
  if (paired(n)) {
    const second = blade.clone();
    blade.position.y -= 0.137 * length;
    second.position.y += 0.137 * length;
    second.position.z -= 0.13 * length;
    group.add(second);
  }
  group.scale.setScalar(0.98 / length);
  return group;
}
