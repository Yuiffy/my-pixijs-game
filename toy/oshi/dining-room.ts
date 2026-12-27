import * as T from 'three';
import type { HomeMaterials } from './home-materials';
import { at, bark, bundle, cherry, coal, loop, mug, oval, pendant, porcelain, pot, round, tile, yolk } from './joinery';
import { basic, std } from './materials';
import { hotDishes } from './provisions';
import { edible } from './meal-model';

const herb = std('#447660');
const mint = std('#a5c8b8');
const porcelainBlue = std('#46708d');
const butter = std('#f0c67e');
const glow = basic('#ffaf45');
const lcd = basic('#97fff3');
const smoke = new T.MeshPhysicalMaterial({ transparent: true, opacity: 0.37, color: '#14232d', roughness: 0.18, depthWrite: false });
type Tick = (time: number, active: ReadonlySet<string>) => void;

function table(g: T.Group, m: HomeMaterials) {
  // Four clear place settings. Support the top between the seats so that
  // approaching a chair and sitting down never puts a leg through a post.
  for (const s of [-1, 1]) {
    tile(g, bark, 1.113 * s, 0.375, 0, 0.124, 0.727, 0.647);
    tile(g, m.metal, 1.113 * s, 0.057, 0, 0.13, 0.055, 0.704);
    tile(g, m.oak, 1.113 * s, 0.04, 0, 0.19, 0.067, 0.855);
  }
  tile(g, bark, 0, 0.72, 0, 2.48, 0.095, 1.095);
  tile(g, m.metal, 0, 0.744, 0, 2.59, 0.025, 1.137, 0.012);
  tile(g, m.oak, 0, 0.778, 0, 2.62, 0.059, 1.18);
  tile(g, herb, 0, 0.811, 0, 0.467, 0.007, 1.192);
  for (const s of [-1, 1]) {
    tile(g, herb, 0, 0.721, s * 0.596, 0.467, 0.19, 0.009);
    tile(g, butter, 0, 0.654, s * 0.602, 0.465, 0.014, 0.006);
    tile(g, butter, s * 0.207, 0.815, 0, 0.009, 0.004, 1.196);
    for (const k of [-1, 1]) {
      const x = 0.736 * k;
      const z = 0.369 * s;
      tile(g, m.flax, x, 0.811, z, 0.716, 0.006, 0.395);
      tile(g, m.metal, x - k * 0.278, 0.818, z, 0.058, 0.012, 0.038);
      for (const j of [-1, 1]) {
        round(g, bark, x - k * 0.278 + j * 0.012, 0.83, z, 0.006, 0.266).rotation.x = Math.PI / 2;
      }
      const chair = at(g, x, 0, s * 0.871, s === 1 ? Math.PI : 0);
      for (const i of [-1, 1]) {
        for (const j of [-1, 1]) {
          const post = round(chair, bark, i * 0.244, 0.224, j * 0.191, 0.029, 0.446, true);
          post.rotation.set(-j * 0.121, 0, i * 0.103);
          round(chair, m.metal, i * 0.264, 0.044, j * 0.214, 0.031, 0.062);
        }
        round(chair, bark, i * 0.236, 0.677, -0.209, 0.025, 0.471).rotation.x = -0.12;
      }
      tile(chair, bark, 0, 0.414, 0, 0.606, 0.067, 0.505);
      tile(chair, m.accent, 0, 0.469, 0, 0.6, 0.066, 0.493);
      tile(chair, m.oak, 0, 0.872, -0.246, 0.62, 0.224, 0.081).rotation.x = -0.11;
      tile(chair, m.accent, 0, 0.864, -0.208, 0.532, 0.177, 0.043).rotation.x = -0.11;
      tile(chair, m.metal, 0, 0.882, -0.288, 0.134, 0.012, 0.01);
      round(g, m.trim, x + 0.387 * k, 0.818, z * 0.443, 0.091, 0.014);
      mug(g, x + 0.387 * k, 0.827, z * 0.443, porcelain, 0.71);
    }
    pendant(g, m, s * 0.749, 2.687, 0, 0.178);
  }
  pot(g, 0, 0.817, -0.196, 0.55, true);
  round(g, porcelainBlue, 0, 0.854, 0.196, 0.164, 0.073, true);
  for (let i = 0; i < 5; i++) {
    const x = Math.sin(2.4 * i) * 0.093;
    const z = 0.196 + Math.cos(2.4 * i) * 0.093;
    const y = i === 4 ? 0.971 : 0.907;
    oval(g, i % 2 ? cherry : yolk, x, y, z, 0.064, 0.058, 0.064);
    oval(g, herb, x + 0.019, y + 0.057, z, 0.031, 0.008, 0.021).rotation.z = 0.543;
  }
  bundle(g);
}

function microwave(g: T.Group, m: HomeMaterials, updates: Tick[]) {
  g.rotation.y = Math.PI;
  tile(g, m.trim, 0.031, 0.437, 0, 0.716, 0.875, 0.895);
  tile(g, porcelain, 0.031, 0.901, 0, 0.73, 0.083, 0.923);
  for (const s of [-1, 1]) {
    tile(g, herb, 0.031, 0.446 + s * 0.2, 0.455, 0.638, 0.38, 0.041);
    tile(g, m.metal, 0.031, 0.526 + s * 0.2, 0.49, 0.248, 0.029, 0.023);
  }
  const body = at(g, 0.036, 1.197, 0.081);
  tile(body, mint, 0, 0, -0.123, 0.705, 0.48, 0.311);
  tile(body, coal, -0.069, 0, 0.036, 0.524, 0.395, 0.02);
  tile(body, porcelain, 0.269, 0, 0.133, 0.162, 0.473, 0.273);
  for (const s of [-1, 1]) {
    tile(body, mint, -0.061, s * 0.205, 0.125, 0.558, 0.064, 0.294);
    tile(body, porcelain, 0.27, -0.041 + s * 0.084, 0.282, 0.081, 0.081, 0.043);
    round(body, m.metal, 0.27, -0.041 + s * 0.084, 0.309, 0.037, 0.042).rotation.x = Math.PI * 0.5;
  }
  tile(body, coal, 0.267, 0.132, 0.277, 0.119, 0.075, 0.017);
  tile(body, coal, -0.338, 0, 0.129, 0.03, 0.393, 0.277);
  round(body, porcelain, -0.067, -0.155, 0.164, 0.127, 0.021);
  bundle(g);
  const glass = at(body, -0.354, 0, 0.278);
  tile(glass, smoke, 0.27, 0, 0, 0.53, 0.339, 0.011);
  for (const s of [-1, 1]) {
    tile(glass, coal, 0.269, s * 0.171, 0, 0.55, 0.057, 0.027);
    tile(glass, coal, 0.268 + s * 0.251, 0, 0, 0.048, 0.361, 0.028);
  }
  tile(glass, m.metal, 0.509, 0, 0.026, 0.038, 0.271, 0.044);
  const hot = at(body, 0, 0, 0);
  tile(hot, glow, -0.069, 0, 0.05, 0.513, 0.341, 0.013);
  const plate = at(hot, -0.062, -0.144, 0.167);
  let meal = 0;
  const bars = [0, 1, 2, 3].map((i) => tile(hot, lcd, 0.23 + 0.024 * i, 0.133, 0.289, 0.011, 0.041, 0.006));
  let first = -1;
  let opened = -2;
  updates.push((t, active) => {
    const id = hotDishes.find((i) => active.has(`heat:${i}`));
    hot.visible = !!id;
    if (id) {
      if (id !== meal) {
        // All meshes use the shared kitchen geometry cache.
        plate.clear();
        const dish = edible(id);
        dish.name = `heating-${id}`;
        dish.scale.setScalar(id === 2 ? 0.624 : 0.72);
        if (id === 1) dish.position.y = 0.027;
        if (id === 5) {
          dish.rotation.z = -Math.PI / 2;
          dish.position.y = 0.053;
        }
        plate.add(dish);
        meal = id;
        first = t;
      }
      if (first < 0) first = t;
      bars.forEach((o, i) => { o.visible = (t - first) * 1.22 < 4 - i; });
      plate.rotation.y = t * 3;
      opened = -2;
    } else {
      if (first >= 0 && active.has('microwave')) opened = t;
      first = -1;
    }
    const dt = t - opened;
    glass.rotation.y = -1.37 * (T.MathUtils.smoothstep(dt, 0, 0.32) - T.MathUtils.smoothstep(dt, 0.61, 1));
  });
}

function refrigerator(g: T.Group, m: HomeMaterials, updates: Tick[]) {
  g.rotation.y = Math.PI;
  tile(g, mint, 0, 1.14, -0.189, 1.35, 2.28, 0.914);
  tile(g, porcelain, 0, 1.17, 0.274, 1.24, 2.024, 0.024);
  tile(g, m.trim, 0, 0.235, 0.467, 1.286, 0.441, 0.39);
  tile(g, mint, 0, 2.172, 0.433, 1.31, 0.214, 0.411);
  for (const j of [-1, 1]) tile(g, mint, j * 0.646, 1.135, 0.432, 0.056, 2.146, 0.409);
  for (let k = 0; k < 4; k++) {
    const y = 0.49 + k * 0.39;
    tile(g, porcelainBlue, 0, y, 0.453, 1.221, 0.02, 0.302);
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.228;
      const color = [cherry, porcelainBlue, yolk, herb, butter][(i + k) % 5];
      if (k < 2) {
        tile(g, color, x, y + 0.104, 0.463, 0.179, 0.187, 0.181);
        tile(g, porcelain, x, y + 0.196, 0.463, 0.184, 0.024, 0.191);
        tile(g, butter, x, y + 0.099, 0.554, 0.122, 0.072, 0.008);
      } else {
        round(g, color, x, y + 0.141, 0.463, 0.073, 0.252);
        round(g, porcelain, x, y + 0.281, 0.463, 0.052, 0.032);
        round(g, mint, x, y + 0.143, 0.463, 0.076, 0.071);
      }
    }
  }
  bundle(g);
  const doors = [-1, 1].map((s) => {
    const door = at(g, 0.65 * s, 0, 0.616);
    tile(door, porcelain, -s * 0.326, 1.33, 0.025, 0.639, 1.824, 0.101);
    tile(door, m.metal, -s * 0.562, 1.305, 0.101, 0.036, 0.552, 0.054);
    if (s > 0) {
      tile(door, coal, -s * 0.327, 1.752, 0.086, 0.289, 0.172, 0.031);
      tile(door, lcd, -s * 0.323, 1.768, 0.103, 0.133, 0.021, 0.005);
    } else {
      tile(door, butter, 0.246, 1.51, 0.083, 0.25, 0.286, 0.012).rotation.z = -0.17;
      for (const j of [-1, 0, 1]) tile(door, cherry, 0.245, 1.489 + j * 0.049, 0.093, 0.145, 0.012, 0.003);
      oval(door, herb, 0.251, 1.625, 0.096, 0.041, 0.041, 0.018);
      loop(door, cherry, 0.396, 1.875, 0.092, 0.083);
    }
    bundle(door);
    return door;
  });
  let opened = -1;
  updates.push((t, o) => {
    if (!o.has('fridge')) opened = -1;
    else if (opened < 0) opened = t;
    const dt = opened < 0 ? 0 : t - opened;
    const turn = T.MathUtils.smoothstep(dt, 0, 0.418) - T.MathUtils.smoothstep(dt, 1.233, 1.855);
    doors[0].rotation.y = -turn * 1.304;
    doors[1].rotation.y = turn * 1.304;
  });
}
export function diningRoom(g: T.Group, id: string, updates: Tick[], m: HomeMaterials) {
  if (id === 'dining') table(g, m);
  if (id === 'microwave') microwave(g, m, updates);
  if (id === 'fridge') refrigerator(g, m, updates);
}
