import * as T from "three";
import { bright, paint, piece, pi } from "./art";
import { hand, prop } from "./dawnHands";
import { furnishing } from "./reunionFurniture";
import { ramp } from "./walker";

const bar = 2.562;
const near = 179.62;
const bronze = 0xc1843e;
function frame(light: boolean) {
  const k = furnishing(1.66);
  const wood = light ? 0xbd824e : 0x925d38;
  k.filament(
    [
      [0, -0.142, 0],
      [0, -0.065, 0],
      [-0.014, -0.031, 0],
      [-0.031, 0.009, 0],
      [0, 0.037, 0],
      [0.032, 0.01, 0],
      [0.031, -0.013, 0],
    ],
    0.005,
    bronze,
    28,
  );
  k.disk(0, -0.119, 0, 0.012, 0.025, 0xc99e58, 18);
  for (const sign of [-1, 1]) {
    const x = sign * 0.225;
    k.filament(
      [
        [0, -0.128, 0],
        [x * 0.227, -0.137, 0],
        [x * 0.6, -0.163, 0],
        [x * 0.89, -0.18, 0],
        [x, -0.196, 0],
      ],
      0.0153,
      wood,
      16,
    );
    k.filament(
      [
        [0, -0.137, -0.012],
        [x * 0.37, -0.157, -0.012],
        [x * 0.619, -0.173, -0.009],
        [x, -0.204, -0.01],
      ],
      0.0021,
      0x5c3423,
    );
    k.shape(x, -0.196, 0, 0.034, 0.031, 0.032, wood);
    k.shape(x * 0.878, -0.188, -0.014, 0.011, 0.011, 0.003, bronze, 0, 0, 0, 14);
  }
  k.filament(
    [
      [-0.225, -0.199, 0],
      [0, -0.209, 0],
      [0.225, -0.199, 0],
    ],
    0.007,
    wood,
    16,
  );
  return prop(k);
}
// The rental has a single hook to drain the washed chopsticks. A second
// pair goes in by hand. The two spare hangers belong to the visit only.
function chopsticks(warm: boolean) {
  const k = furnishing(2.12);
  for (const sign of [-1, 1]) {
    const x = sign * 0.009;
    const h = 0.283 + 0.003 * sign;
    k.add(new T.CylinderGeometry(0.0066, 0.0035, h, 10)
      .translate(x, h / 2, 0), warm ? 0xe8ac61 : 0xbb7338);
    k.disk(x, h - 0.033, 0, 0.0068, 0.067, warm ? 0xb03620 : 0x215c5a, 12);
    for (const d of [0.008, 0.019, 0.065]) k.disk(x, h - d, 0, 0.007, 0.0036, 0xffcf7b, 12);
  }
  return prop(k);
}

function drainer(root: T.Group) {
  const hook = new T.Group();
  root.add(hook);
  const k = furnishing(2.13);
  const z = -0.041;
  const base = -0.445;
  const jade = 0x286b63;
  k.filament([
    [0.032, -0.018, 0], [0.031, 0.018, 0], [0, 0.039, 0], [-0.031, 0.014, 0],
    [0, -0.045, 0], [0, -0.081, 0.024], [0, -0.127, 0.042],
  ], 0.005, bronze, 24);
  for (const s of [-1, 1]) k.filament([
    [0, -0.12, 0.042], [s * 0.046, -0.173, 0.041],
    [s * 0.083, -0.234, 0.003], [s * 0.086, -0.296, z],
  ], 0.0037, 0xe4b361, 12);
  // Open slats let the backlight come through. The basket, wire, foot and
  // spoon share a single baked mesh and need no additional textures.
  k.vessel(0, base, z, [
    [0.064, -0.006], [0.071, -0.006], [0.076, -0.002],
    [0.076, 0.009], [0.065, 0.009], [0.064, -0.006],
  ], jade, 28);
  for (let j = -6; j <= 6; j++) {
    const x = j * 0.0104;
    k.cuboid(x, base, z, 0.0074, 0.006, 2 * Math.sqrt(0.068 ** 2 - x * x), 0x427f73);
  }
  for (const d of [-0.025, 0.025]) k.cuboid(0, base - 0.004, z + d, 0.127, 0.006, 0.007, jade);
  for (let i = 0; i < 32; i++) {
    const a = (2 * pi * i) / 32;
    k.cuboid(
      0.079 * Math.sin(a),
      base + 0.083,
      z + 0.079 * Math.cos(a),
      0.011,
      0.169,
      0.004,
      i % 2 ? 0xd99a4c : 0xf4c978,
      0,
      a,
      0.069,
    );
  }
  for (let i = 1; i < 10; i++) {
    k.circlet(0, base + i * 0.0161, z, 0.075 + 0.0011 * i, 0.0032, i % 3 ? 0xb27238 : 0xe8b259, pi / 2, 0, 30);
  }
  for (const [h, r] of [[0.006, 0.076], [0.16, 0.086]]) {
    k.circlet(0, base + h, z, r, 0.008, jade, pi / 2, 0, 32);
    k.circlet(0, base + h + 0.007, z, r, 0.003, 0xf4d799, pi / 2, 0, 32);
  }
  k.filament([
    [0.006, base, z + 0.02], [0.008, -0.31, z + 0.025], [0.022, -0.238, z + 0.027],
  ], 0.008, 0xfaf2dd, 8);
  k.shape(0.032, -0.209, z + 0.024, 0.051, 0.079, 0.018, 0xfff8dc, 0.24, 0.21, -0.31, 18);
  k.shape(0.03, -0.21, z + 0.016, 0.04, 0.067, 0.009, 0xa9d3d6, 0.24, 0.21, -0.31, 16);
  const one = chopsticks(false);
  const two = chopsticks(true);
  const water = furnishing(2.2);
  water.shape(0, 0, 0, 0.009, 0.014, 0.009, 0x87bfce);
  water.shape(-0.002, 0.002, -0.003, 0.004, 0.006, 0.003, 0xfff9cf);
  const drip = prop(water);
  hook.add(prop(k), one, two, drip);
  one.position.set(0.012, base + 0.008, z - 0.023);
  one.rotation.set(-0.06, 0.1, -0.36);
  return (t: number, clock: number, reach: T.Mesh, family: boolean) => {
    hook.visible = !family && t > 6.018;
    if (!hook.visible) return;
    const rise = ramp((t - 6.018) / 0.83);
    const seat = ramp((t - 6.688) / 0.251);
    const ring = Math.max(0, t - 6.87);
    const settle = Math.max(0, t - 8.78);
    const swing = Math.exp(-ring * 2.4) * Math.sin(6.8 * ring);
    const tap = Math.exp(-settle * 3.1) * Math.sin(12 * settle);
    hook.position.set(
      -0.116 - 0.3 * (1 - rise),
      bar - 1.21 * (1 - rise) - seat * 0.018 + 0.041 * Math.sin(pi * seat),
      near - 0.24 * (1 - rise),
    );
    hook.rotation.set(
      0.019 * Math.sin(1.54 * clock),
      0.13 * swing + 0.057 * Math.sin(1.23 * clock),
      0.093 * swing - 0.027 * tap - 0.13 * (1 - rise),
    );
    // Form a bead on the underside, then let it fall. Both drops are
    // timed to the film so a replay or a skip never leaves one suspended.
    const first = t < 8;
    const age = t - (first ? 7.64 : 9.72);
    drip.visible = age > -0.28 && age < 0.34;
    if (drip.visible) {
      const size = ramp((age + 0.28) / 0.28);
      const fall = Math.max(0, age);
      drip.scale.set(size, size * (1 + 2.4 * fall), size);
      drip.position.set(first ? 0.022 : -0.032, base - 0.007 - 0.007 * size - 4.9 * fall ** 2, z - 0.025);
    }
    if (t < 7.73) {
      reach.position.copy(hook.position);
      const leave = ramp((t - 7.004) / 0.61);
      reach.position.x += 0.041 - 0.186 * leave;
      reach.position.y -= 0.057 + 1.041 * leave;
      reach.position.z += 0.012 - 0.217 * leave;
      reach.visible = true;
      two.visible = false;
      return;
    }
    // Clear the near rim before lowering the pair. Use only film time so
    // skipping or replaying the shot lands on exactly the same pose.
    const lift = ramp((t - 7.73) / 0.591);
    const over = ramp((t - 8.201) / 0.291);
    const lower = ramp((t - 8.472) / 0.308);
    const release = ramp((t - 8.788) / 0.656);
    two.visible = true;
    two.position.set(
      -0.025 - 0.122 * (1 - lift),
      base + 0.008 - 0.85 * (1 - lift) + 0.189 * (1 - lower),
      z - 0.014 - 0.136 * (1 - over),
    );
    two.rotation.z = 0.076 + 0.244 * release + tap * 0.067;
    reach.visible = release < 1;
    const grip = 0.223;
    reach.position.set(-grip * Math.sin(two.rotation.z), grip * Math.cos(two.rotation.z), 0);
    reach.position.add(two.position).applyEuler(hook.rotation).add(hook.position);
    reach.position.x += 0.047 - 0.21 * release;
    reach.position.y -= 0.03 + 0.91 * release * release;
    reach.position.z -= 0.017 + 0.242 * release;
  };
}

// A worn oxford shirt with a chest pocket and a bias-cut collar. The upper
// seam follows the hanger. Only the free lower folds lag behind the slide.
function shirt(parent: T.Group) {
  const geo = new T.PlaneGeometry(1, 1, 58, 43);
  const tex = paint(512, 768, (c, w, h) => {
    c.fillStyle = "#93b2bd";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#dce4df6b";
    for (let i = 0; i < w; i += 8) c.fillRect(i, 0, 2, h);
    c.fillStyle = "#425f6d43";
    for (let i = 0; i < h; i += 3) c.fillRect(0, i, w, 1);
    c.fillStyle = "#52696766";
    c.fillRect(239, 0, 34, h);
    c.strokeStyle = "#455e64";
    c.lineWidth = 3;
    c.strokeRect(90, 125, 110, 122);
    c.fillStyle = "#dce6db";
    c.fillRect(90, 125, 110, 9);
    for (let y = 79; y < h; y += 87) {
      c.beginPath();
      c.arc(255, y, 7, 0, pi * 2);
      c.fill();
    }
    c.fillRect(0, h - 25, w, 5);
    c.fillRect(0, h - 11, w, 4);
  });
  const shirtBody = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      map: tex,
      side: T.DoubleSide,
      vertexColors: true,
    }),
  );
  parent.add(shirtBody);
  const { position, uv } = geo.attributes;
  const rgb = [];
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i) - 0.5;
    const v = 1 - uv.getY(i);
    const width = 0.659 - 0.201 * ramp((v - 0.25) / 0.045);
    const hem = Math.max(0, 0.5 - v);
    const y = -0.127 - 0.767 * v - (0.4 * Math.abs(u) + 0.149 * Math.exp(-228 * u * u)) * hem;
    const z = (0.012 + 0.006 * v) * Math.cos(u * 32 + v * 2);
    position.setXYZ(i, width * u, y, z - 0.023);
    const shade = 0.794 + 0.166 * Math.cos(u * 32 + v * 2 - 1) - 0.23 * Math.abs(u);
    rgb.push(shade * 1.17, shade, shade * 0.86);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  for (const sign of [-1, 1]) {
    piece(parent, bright(0x829eac), 0.047 * sign, -0.166, -0.041, 0.061, 0.117, 0.018).rotation.z =
      sign * 0.376;
  }
  const base = position.array.slice();
  return (clock: number, swing: number) => {
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i);
      const v = 1 - uv.getY(i);
      position.setX(i, base[3 * i] + swing * v * v);
      position.setZ(
        i,
        base[3 * i + 2] +
          v * v * (0.034 * Math.sin(clock * 1.674 + 1.3 * u) + 0.019 * Math.cos(u * 16 + clock)),
      );
    }
    position.needsUpdate = true;
  };
}
export function laundry(root: T.Group) {
  const old = new T.Group();
  root.add(old);
  old.add(frame(false));
  const billow = shirt(old);
  const reach = hand("hang");
  root.add(reach);
  reach.rotation.set(0.53, -0.22, 1.396, "YXZ");
  const drain = drainer(root);
  const pair = [0, 1].map((who) => {
    const hanger = new T.Group();
    root.add(hanger);
    hanger.add(frame(true));
    return (t: number, clock: number, family: boolean) => {
      hanger.visible = family && t > 6.018 + who * 1.91;
      if (!hanger.visible) return;
      const phase = t - 6.018 - who * 1.91;
      const rise = ramp(phase / 0.83);
      const hook = ramp((phase - 0.67) / 0.251);
      const ring = Math.max(0, phase - 0.867);
      const swing = Math.exp(-ring * 1.82) * Math.sin(7.9 * ring);
      hanger.position.set(
        0.182 - who * 0.55 - (1 - rise) * 0.314,
        bar - 1.25 * (1 - rise) - hook * 0.018 + 0.041 * Math.sin(pi * hook),
        near - 0.25 * (1 - rise),
      );
      hanger.rotation.z = 0.076 * swing - 0.241 * (1 - rise);
      hanger.rotation.y = 0.17 * Math.sin(1.73 * clock + who) + 0.37 * swing;
      if (phase > 0 && phase < 1.72) {
        const release = ramp((phase - 0.999) / 0.631);
        reach.position.copy(hanger.position);
        reach.position.x += 0.041 - 0.186 * release;
        reach.position.y -= 0.057 + 1.041 * release;
        reach.position.z += 0.012 - 0.217 * release;
        reach.visible = true;
      }
    };
  });
  return (t: number, clock: number, family: boolean) => {
    const slide = ramp((t - 4.214) / 1.125);
    const pull = ramp((t - 3.65) / 0.64) - ramp((t - 5.319) / 0.577);
    const swing = Math.max(t - 5.328, 0);
    // Leave the moved shirt in shot beside the two hangers waiting for visitors.
    old.position.set(-0.707 - slide * (family ? 0.48 : 0.36), bar - 0.018, near);
    old.rotation.y = 0.132 * Math.cos(clock * 0.88) - 0.46 * Math.sin(pi * slide);
    billow(clock, 0.172 * Math.sin(pi * slide) - 0.087 * Math.exp(-swing * 1.39) * Math.sin(swing * 6.2));
    reach.visible = pull > 0;
    reach.position.set(
      old.position.x + 0.037 - (1 - pull) * 0.293,
      bar - 0.068 - (1 - pull) * 0.975,
      near - 0.033 - (1 - pull) * 0.261,
    );
    pair.forEach((doHanger) => doHanger(t, clock, family));
    drain(t, clock, reach, family);
  };
}
