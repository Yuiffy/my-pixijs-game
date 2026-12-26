import * as T from 'three';
import {
  at,
  books,
  bundle,
  coal,
  pot,
  bark,
  loop,
  mug,
  oval,
  pendant,
  pleats,
  porcelain,
  round,
  tile,
  vines,
  wallClock,
  cherry,
} from './joinery';
import { box, std, blob } from './materials';
import type { HomeMaterials } from './home-materials';

const pi = Math.PI;
const jade = std('#548778');
const bottle = std('#e1a663');
const mint = std('#9ec3bc');
const clay = std('#ad6b47');
type Update = (time: number, occupied: ReadonlySet<string>) => void;
function canopy(g: T.Group, m: HomeMaterials) {
  const p = at(g, 34.15, 0, -6.786);
  box(p, bark, 0, 1.022, 0, 6.325, 0.071, 0.139);
  for (let i = 0; i < 2; i++) {
    const potter = at(p, i ? 2.526 : -2.451, 0, 0.219);
    tile(potter, m.oak, 0, 0.234, 0, 0.648, 0.465, 0.437);
    for (let k = 0; k < 3; k++) pot(potter, (k - 1) * 0.184, 0.458, 0, 0.742, true);
  }
  const bulb = new T.MeshStandardMaterial({ color: '#fff0c1', emissive: '#ffca74', emissiveIntensity: 1.7 });
  m.tick((a) => {
    bulb.emissiveIntensity = 0.08 + a.dark * 2;
  });
  const drape = (t: number) => 3.257 - 0.41 * Math.sin(t * pi) ** 2;
  for (let k = 0; k < 32; k++) {
    const x = -3.101 + k * 0.196;
    const y = drape(k / 16);
    box(p, coal, x + 0.098, y, 0, 0.209, 0.019, 0.018).rotation.z = Math.atan((drape((k + 1) / 16) - y) / 0.196);
    if (k % 2 === 0) {
      round(p, coal, x, y - 0.047, 0, 0.022, 0.094);
      oval(p, bulb, x, y - 0.126, 0, 0.046, 0.062, 0.046);
      const light = blob(p, '#ffd693', 0.55, 0.55, 0.65, true);
      light.rotation.x = 0;
      light.position.set(x, y - 0.116, 0.05);
      m.tick((a) => {
        light.material.opacity = 0.09 + 0.73 * a.dark;
      });
    }
  }
  for (let i = 0; i < 26; i++) {
    box(p, m.oak, -3.017 + i * 0.237, 0.004, 1.218, 0.221, 0.018, 2.366);
  }
  vines(g, 31.289, 3.328, -5.38, 0.696);
}
function stove(g: T.Group, m: HomeMaterials) {
  const p = at(g, 45.05, 0, 6.76, pi);
  box(p, m.oak, 0, 2.99, 0.132, 4.72, 0.456, 0.491);
  box(p, m.metal, 0, 2.713, 0.048, 4.785, 0.033, 0.323);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.782;
    tile(p, m.flax, x, 2.987, 0.394, 0.76, 0.421, 0.072, 0.019);
    box(p, bark, x, 2.881, 0.443, 0.115, 0.023, 0.026);
    if (i > 2) continue;
    box(p, m.trim, x, 2.369, 0.111, 0.767, 0.695, 0.571);
    tile(p, m.fabric, x, 2.364, 0.416, 0.738, 0.65, 0.054, 0.018);
    box(p, m.metal, x, 2.098, 0.467, 0.174, 0.018, 0.042);
    box(p, m.warm, x, 2.009, 0.317, 0.716, 0.027, 0.061);
  }
  // White tile backsplash, brass rails with ladles and a spice ledge.
  box(p, mint, -0.26, 1.504, -0.003, 4.167, 1.01, 0.019);
  for (let k = 0; k < 18; k++) for (let j = 0; j < 4; j++) {
      box(p, (k + j) % 3 === 0 ? porcelain : m.flax, -2.218 + 0.23 * k, 1.077 + j * 0.25, 0.017, 0.224, 0.245, 0.026);
    }
  box(p, m.metal, 0.631, 1.698, 0.107, 1.929, 0.031, 0.041);
  for (let i = 0; i < 4; i++) {
    const x = 0.285 + 0.35 * i;
    loop(p, bark, x, 1.679, 0.104, 0.045, 0.058).rotation.y = pi / 2;
    box(p, coal, x, 1.532, 0.114, 0.027, 0.189, 0.017);
    oval(p, i % 2 ? m.metal : coal, x, 1.384, 0.11, 0.068, 0.088, 0.037);
  }
  box(p, m.oak, -1.589, 1.58, 0.129, 1.436, 0.054, 0.273);
  for (let j = 0; j < 5; j++) {
    const x = -2.114 + j * 0.227;
    round(p, [m.trim, bottle, m.accent][j % 3], x, 1.72, 0.153, 0.079, 0.21);
    round(p, bark, x, 1.837, 0.153, 0.086, 0.036);
    round(p, porcelain, x, 1.735, 0.153, 0.081, 0.103);
  }
  pot(p, -2.056, 0.951, 0.551, 0.783);
  mug(p, -0.482, 0.964, 0.642, m.flax);
  tile(p, m.oak, -0.139, 0.973, 0.647, 0.419, 0.039, 0.444, 0.011);
  for (let i = 0; i < 8; i++) {
    oval(
      p,
      i % 2 ? cherry : jade,
      -0.131 + Math.cos(i) * 0.127,
      1.025,
      0.595 + Math.sin(i) * 0.125,
      0.054,
      0.043,
      0.059,
    );
  }
  for (let j = 0; j < 2; j++) pendant(p, m, -1 + j * 1.815, 2.705, 1.668, 0.182);
  vines(p, -1.92, 3.347, 0.521, 0.595);
}
function nook(g: T.Group, m: HomeMaterials) {
  const p = at(g, 38.69, 0.846, -6.331);
  pleats(p, m, 0, 0.841, -0.418, 2.262, 1.651);
  box(p, m.oak, 0, 1.239, -0.17, 2.247, 0.069, 0.446);
  box(p, m.lamp, 0, 1.199, 0.014, 1.982, 0.02, 0.041);
  pot(p, -0.68, 1.278, -0.117, 0.97);
  books(p, 0.527, 1.272, -0.088, 8, 1.053);
  vines(p, -0.768, 1.312, 0.082, 0.369);
  mug(p, -0.689, 0.006, 0.641, m.accent);
  tile(p, m.trim, 0, 0.003, 0.473, 1.271, 0.012, 0.467, 0.004);
  for (const d of [-1, 1]) {
    tile(p, m.flax, 0.317 * d, -0.159, 1.07, 0.076, 0.07, 0.411);
    box(p, coal, 0.319 * d, -0.265, 1.12, 0.059, 0.175, 0.1);
  }
}
function media(g: T.Group, m: HomeMaterials) {
  const p = at(g, 35.55, 0, 6.727, pi);
  pleats(p, m, 0, 1.685, 0.02, 3.674, 3.261);
  box(p, m.trim, 0, 1.536, 0.113, 3.069, 1.827, 0.079);
  box(p, coal, 0, 1.54, 0.179, 3.034, 1.749, 0.032);
  box(p, m.oak, 0, 2.797, 0.192, 3.626, 0.071, 0.398);
  box(p, m.lamp, 0, 2.743, 0.264, 3.488, 0.021, 0.079);
  for (const j of [-1, 1]) {
    tile(p, coal, 1.426 * j, 0.733, 0.388, 0.212, 0.327, 0.179);
    round(p, m.metal, 1.426 * j, 0.712, 0.489, 0.073, 0.042).rotation.x = pi / 2;
  }
  books(p, 0.744, 2.843, 0.206, 8);
  pot(p, -1.117, 2.837, 0.161, 0.955);
  vines(p, -1.361, 2.841, 0.438, 0.367);
  tile(p, coal, 0, 0.607, 0.412, 1.434, 0.089, 0.174);
}
function softCorner(g: T.Group, m: HomeMaterials) {
  const p = at(g, 38.724, 0, 6.697, pi);
  tile(p, m.oak, 0, 1.8, 0.024, 1.867, 3.21, 0.101);
  for (let i = -3; i <= 3; i++) tile(p, m.fabric, i * 0.24, 1.18, 0.142, 0.222, 1.863, 0.183, 0.078);
  for (let k = 0; k < 2; k++) {
    tile(p, m.flax, -0.331 + k * 0.662, 0.828, 0.418, 0.63, 0.412, 0.201, 0.071).rotation.x = -0.164;
  }
  const moon = at(p, 0, 2.597, 0.104);
  loop(moon, m.metal, 0, 0, 0, 0.363);
  round(moon, m.warm, 0, 0, 0.058, 0.245, 0.031).rotation.x = pi / 2;
  round(moon, m.oak, 0.104, 0.061, 0.082, 0.208, 0.029).rotation.x = pi / 2;
  pendant(p, m, -0.625, 1.97, 0.529, 0.12);
  for (let i = -9; i < 10; i++) tile(p, i % 3 ? m.accent : m.flax, i * 0.083, 0.666, 2.052, 0.083, 0.063, 0.641, 0.022);
}

function studio(g: T.Group, m: HomeMaterials) {
  const p = at(g, 65.775, 0, 3.96, -pi * 0.5);
  pleats(p, m, 0, 1.775, 0.003, 5.49, 3.46);
  // Inlaid bat and ball mark above the table.
  loop(p, m.metal, 0, 2.179, 0.116, 0.807);
  for (const dir of [-1, 1]) {
    const bat = at(p, dir * 0.289, 2.289, 0.192);
    bat.rotation.z = -dir * 0.447;
    box(bat, bark, 0, -0.39, 0.004, 0.109, 0.543, 0.073);
    oval(bat, porcelain, 0, 0, 0, 0.241, 0.275, 0.049);
    oval(bat, dir < 0 ? cherry : coal, 0, 0, 0.026, 0.237, 0.271, 0.052);
  }
  oval(p, m.warm, 0, 2.66, 0.258, 0.099);
  const pool = at(g, 65.776, 0, -3.86, -pi * 0.5);
  pleats(pool, m, 0, 1.64, 0.02, 5.521, 3.21);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.334;
    const cue = at(pool, x, 1.609, 0.197);
    round(cue, bark, 0, -0.214, 0, 0.032, 1.387);
    round(cue, bottle, 0, 0.677, 0, 0.022, 0.863);
    for (const j of [-1, 1]) round(cue, m.metal, 0, j * 0.519, 0, 0.038, 0.127);
  }
  for (const i of [-1, 1]) box(pool, m.trim, 0, 1.533 + i * 0.436, 0.226, 2.453, 0.146, 0.097);
  for (let i = 0; i < 3; i++) {
    const x = 61 + i * 0.99;
    round(g, coal, x, 3.265, -3.75, 0.021, 0.919);
    const hood = new T.Mesh(new T.CylinderGeometry(0.107, 0.313, 0.261, 30), m.trim);
    hood.position.set(x, 2.814, -3.75);
    g.add(hood);
    round(g, m.warm, x, 2.677, -3.75, 0.307, 0.021);
    round(g, m.metal, x, 2.686, -3.75, 0.32, 0.032);
  }
  wallClock(at(g, 57.76, 0, -3.477, -pi * 0.5), m, 0, 2.411, 0, 0.383);
}
function loftWash(g: T.Group, m: HomeMaterials) {
  const wash = at(g, 46.83, 0, -6.72);
  box(wash, m.trim, 0, 2.948, 0.049, 1.942, 0.633, 0.561);
  for (const i of [-1, 1]) {
    tile(wash, m.flax, i * 0.472, 2.966, 0.356, 0.884, 0.529, 0.034, 0.013);
    box(wash, m.metal, i * 0.477, 2.802, 0.384, 0.167, 0.034, 0.038);
  }
  for (let i = 0; i < 4; i++) {
    const x = 0.219 + i * 0.138;
    round(wash, [porcelain, jade, clay, mint][i], x, 1.107, 0.948, 0.053, 0.201);
    round(wash, bark, x, 1.234, 0.948, 0.027, 0.058);
  }
  const door = at(g, 43.039, 0, -4.479);
  box(door, m.oak, 0, 2.616, -0.218, 5.566, 0.159, 0.413);
  box(door, m.lamp, 0, 2.538, 0.011, 5.256, 0.031, 0.042);
  for (let i = 0; i < 4; i++) {
    box(door, m.metal, -2.686 + i * 1.727, 1.27, 0.054, 0.037, 2.531, 0.046);
  }
  for (let i = 0; i < 5; i++) {
    const x = -2.052 + i * 0.865;
    tile(door, i % 2 ? m.flax : m.fabric, x, 2.902, -0.317, 0.812, 0.423, 0.541);
    box(door, m.metal, x, 2.899, -0.048, 0.211, 0.063, 0.017);
  }
  vines(door, -2.464, 2.753, 0.109, 0.622);
}
function balconyBreeze(g: T.Group, m: HomeMaterials, ticks: Update[]) {
  // Three garments in motion. Pegs stay on the bar as the hems sway.
  const colors = [m.fabric, m.accent, m.flax];
  for (let i = 0; i < 3; i++) {
    const garment = at(g, (i - 1) * 0.497, 2.207, 0);
    loop(garment, m.metal, 0, -0.017, 0, 0.048, 0.054).rotation.y = pi / 2;
    for (const side of [-1, 1]) box(garment, bark, 0.084 * side, -0.134, 0, 0.203, 0.018, 0.023).rotation.z = -0.406 * side;
    const fabric = colors[i];
    const top = i === 1;
    if (top) {
      tile(garment, fabric, 0, -0.496, 0, 0.421, 0.736, 0.044, 0.019);
      for (let j = 0; j < 14; j++) box(garment, j % 2 ? m.flax : m.accent, (j - 6.5) * 0.029, -0.822, 0.031, 0.027, 0.137, 0.012);
    } else {
      tile(garment, fabric, 0, -0.398, 0, 0.315, 0.565, 0.084, 0.038);
      for (const side of [-1, 1]) {
        tile(garment, fabric, side * 0.161, -0.232, 0, 0.134, 0.193, 0.106, 0.038).rotation.z = side * 0.446;
        tile(garment, m.flax, side * 0.187, -0.297, 0, 0.136, 0.028, 0.117, 0.013).rotation.z = side * 0.446;
      }
      box(garment, m.flax, 0, -0.611, 0.011, 0.321, 0.026, 0.09);
      loop(garment, m.flax, 0, -0.144, 0.046, 0.065, 0.043);
    }
    ticks.push((t) => {
      garment.rotation.x = 0.057 + 0.11 * Math.sin(1.59 * t + i * 0.78) + 0.026 * Math.sin(4.38 * t + i * 0.41);
      garment.rotation.z = 0.038 * Math.cos(2.63 * t + i);
    });
  }
}
function bookNook(g: T.Group, m: HomeMaterials) {
  const h = at(g, 32.326, 0, 6.7, pi);
  tile(h, m.oak, 0, 2.75, 0.041, 1.628, 0.338, 0.633);
  for (const i of [-1, 1]) {
    tile(h, m.trim, i * 0.414, 2.755, 0.383, 0.781, 0.292, 0.052, 0.018);
    box(h, m.metal, i * 0.413, 2.72, 0.426, 0.154, 0.025, 0.026);
  }
  box(h, m.lamp, 0, 2.437, 0.745, 1.476, 0.031, 0.042);
  for (let j = 0; j < 3; j++) tile(h, j % 2 ? m.flax : m.accent, -0.601, 0.41 + j * 0.104, 0.712, 0.346, 0.099, 0.362);
  pot(h, 0.016, 2.971, 0.076, 1.017, true);
  books(h, -0.497, 2.969, 0.096, 5, 1.143);
}
function flowers(g: T.Group, m: HomeMaterials) {
  const stand = at(g, 25.998, 0, -6.53);
  for (const side of [-1, 1]) {
    const x = side * 2.061;
    box(stand, m.trim, x, 1.98, -0.062, 1.298, 2.58, 0.162);
    for (const k of [1.34, 2.058, 2.792]) {
      box(stand, m.oak, x, k, 0.036, 1.237, 0.043, 0.207);
      box(stand, m.lamp, x, k - 0.041, 0.106, 1.184, 0.023, 0.022);
      books(stand, x - 0.227, k + 0.023, 0.132, 6, 1.12);
      pot(stand, x + 0.352, k + 0.027, 0.085, 0.761, k > 1.4);
    }
    vines(stand, x + 0.37, 2.817, 0.176, 0.384);
  }
}
export function loftDetail(parent: T.Group, id: string, m: HomeMaterials, updates: Update[]) {
  if (id === 'balcony') {
    balconyBreeze(parent, m, updates);
    return;
  }
  const g = at(parent, 0, 0, 0);
  if (id === 'loft') {
    flowers(g, m);
    studio(g, m);
  } else if (id === 'bed') softCorner(g, m);
  else if (id === 'pc') nook(g, m);
  else if (id === 'tv') media(g, m);
  else if (id === 'kitchen') stove(g, m);
  else if (id === 'closet') bookNook(g, m);
  else if (id === 'wash') loftWash(g, m);
  else if (id === 'terrace') canopy(g, m);
  else return;
  bundle(g);
  g.traverse((o) => {
    if (o instanceof T.Mesh && o.material instanceof T.MeshStandardMaterial) o.receiveShadow = true;
  });
}
export function cookingSteam(scene: T.Object3D, x: number, y: number, z: number) {
  const g = at(scene, x, y, z);
  const wisps = Array.from({ length: 7 }, (_, i) => {
    const vapor = blob(g, '#fff7e8', 0.157, 0.283, 0.337, true);
    vapor.rotation.x = 0;
    vapor.rotation.y = i * 1.256;
    vapor.material.side = T.DoubleSide;
    return vapor;
  });
  return (t: number, on: boolean) => {
    g.visible = on;
    if (!on) return;
    wisps.forEach((o, i) => {
      const k = (t * 0.78 + i / 7) % 1;
      o.position.set(0.051 * Math.sin(t * 1.37 + i * 1.23) + 0.143 * k * k, k * 0.451, i % 2 ? 0.038 : -0.02);
      o.scale.setScalar(1 + 1.71 * k);
      o.material.opacity = 0.44 * Math.sin(k * pi);
    });
  };
}
