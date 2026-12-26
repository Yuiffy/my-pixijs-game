import * as T from "three";
import { cast } from "./cast";
import { F, StudioBuild, pi, print } from "./studioBuild";
import { brass, green } from "./coffeeTable";

export type Eye = { x: number; z: number };

// A small moving assembly can still use the same porcelain and nickel as
// the machine. Build in local space, then parent only these fittings.
export function assembly(b: StudioBuild, name: string, build: () => void) {
  const first = b.scene.children.length;
  build();
  b.finish(name);
  const root = new T.Group();
  root.add(...b.scene.children.slice(first));
  root.name = name;
  b.scene.add(root);
  return root;
}

function froth(b: StudioBuild) {
  const metal = 0xbabbb3;
  const wand = assembly(b, "蒸汽棒", () => {
    b.rod([0, 0, 0], [0.057, -0.183, 0.098], 0.011, metal);
    b.rod([0.008, -0.023, 0.012], [0.029, -0.087, 0.046], 0.017, 0x313836);
    b.rod([0.057, -0.183, 0.098], [0.075, -0.254, 0.116], 0.013, metal);
  });
  wand.position.set(-1.729, 1.421, 6.228);
  const milk = assembly(b, "奶缸", () => {
    b.cyl(0, 0, 0, 0.057, 0.114, metal, F.metal);
    b.cyl(0, 0.058, 0, 0.059, 0.007, 0xdedaca, F.metal);
    b.cyl(0, 0.062, 0, 0.053, 0.001, 0xf5e4c6, F.matte);
    b.cyl(0, -0.055, 0, 0.056, 0.008, 0xa29074, F.metal);
    b.rim(0.065, 0, 0, 0.061, 0.086, metal, F.metal);
    b.rod([-0.039, 0.037, 0], [-0.066, 0.059, -0.005], 0.013, metal);
  });
  const puff = print(72, 108, (c, w, h) => {
    const haze = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    haze.addColorStop(0, "#fff8de8d");
    haze.addColorStop(0.33, "#e2efe64f");
    haze.addColorStop(1, "#e2eee700");
    c.fillStyle = haze;
    c.fillRect(0, 0, w, h);
  });
  const steam = Array.from({ length: 3 }, () => {
    const m = new T.SpriteMaterial({ map: puff, depthWrite: false, transparent: true });
    const sprite = new T.Sprite(m);
    milk.add(sprite);
    return sprite;
  });
  return (t: number, anchor: T.Vector3, amount: number) => {
    wand.rotation.x = -0.768 * (1 - amount);
    milk.position.copy(anchor);
    milk.position.x -= 0.055;
    milk.position.y = Math.max(1.122, anchor.y + 0.001);
    milk.rotation.z = 0.109 * amount * Math.sin(t * 6.8);
    steam.forEach((sprite, i) => {
      const phase = (t * 0.98 + i / 3) % 1;
      const size = 0.084 + 0.172 * phase;
      sprite.scale.set(size, size * 1.72, 1);
      sprite.position.set(0.04 * phase * Math.sin(t * 4.1 + i), 0.062 + phase * 0.306, 0.026);
      sprite.material.opacity = (0.24 + 0.314 * amount) * Math.sin(phase * pi);
    });
  };
}

function apron(b: StudioBuild) {
  return assembly(b, "冰室围裙", () => {
    b.ball(0, 0.992, 0.08, 0.419, 0.439, 0.256, green, F.cloth);
    b.box(0, 1.249, 0.164, 0.257, 0.307, 0.043, 0x1e5646, F.cloth);
    for (const s of [-1, 1]) {
      b.rod([0.099 * s, 1.383, 0.174], [0.078 * s, 1.493, 0.029], 0.012, 0xfcd68d, F.cloth);
      b.ball(0.103 * s, 1.378, 0.188, 0.016, 0.016, 0.013, brass, F.metal);
      b.rod([0, 1.135, 0.197], [0.193 * s, 1.126, 0.021], 0.015, 0xe1af79, F.cloth);
    }
    b.box(0.046, 1.307, 0.189, 0.098, 0.049, 0.008, 0xe4cb97, F.matte);
    b.box(0.046, 1.311, 0.194, 0.073, 0.006, 0.004, green, F.matte);
    b.box(0.046, 1.296, 0.194, 0.051, 0.004, 0.004, green, F.matte);
  });
}

export function service(b: StudioBuild) {
  const actor = cast("relative", 8);
  actor.device.scale.setScalar(0.001);
  const clothes = apron(b);
  const scale = actor.height / 1.749;
  clothes.scale.setScalar(scale);
  clothes.position.y = actor.head.position.y - 1.483 * scale;
  // The bib follows the chest joint when he bends over the milk jug.
  actor.head.parent!.add(clothes);
  b.scene.add(actor.root);
  const pour = froth(b);
  const anchor = new T.Vector3();
  const grip = new T.Vector3(-1.599, 1.122, 6.344);
  let last = -1;
  let centre = 0;
  let watch = 0;
  let arrived = -1;
  let stride = 0;
  let atBar = false;
  return (t: number, sun: number, eye?: Eye) => {
    const dt = last < 0 || t < last ? 0.038 : Math.min(t - last, 0.113);
    if (t < last) {
      arrived = -1;
      atBar = false;
      centre = 0;
      watch = 0;
    }
    last = t;
    const d = eye ? Math.hypot(eye.x + 0.255, eye.z - 5.72) : 9;
    const near = d < (atBar ? 2.347 : 1.928);
    if (near && !atBar) arrived = t;
    atBar = near;
    const elapsed = t - arrived;
    const active = near && elapsed < 4.22;
    const target = active ? 1 : 0;
    const prev = centre;
    watch += (target - watch) * (1 - Math.exp(-dt * 5.4));
    centre += (target - centre) * (1 - Math.exp(-dt * (active ? 2.76 : 1.73)));
    const speed = Math.min(1, (Math.abs(centre - prev) / Math.max(0.001, dt)) * 0.947);
    stride += Math.abs(centre - prev) * 0.98;
    const x = -1.649 + centre * 0.988 - 0.019 * Math.cos(t * 1.92);
    const z = 6.901 + 0.021 * Math.sin(t * 1.13);
    const lean = 0.356 * (1 - watch);
    const glance = eye ? Math.atan2(x - eye.x, z - eye.z) : 0;
    const nod = active ? Math.exp(-(((elapsed - 0.674) / 0.197) ** 2)) : 0;
    actor.root.position.set(x, 0, z);
    actor.root.rotation.set(0, pi + lean + glance * 0.304 * watch, 0);
    actor.update({
      time: t,
      walk: speed,
      stride,
      distance: Math.max(0.5, d + 0.7),
      light: 0.93 + sun * 0.16,
      warm: 0.384,
      targetPitch: 0.561 * (1 - watch) + 0.169 * nod + 0.035 * watch,
      targetYaw: -0.121 * (1 - watch) + glance * 0.696 * watch,
      toast: 0.22 + 0.14 * (1 - watch) * Math.sin(t * 4.71) + 0.116 * watch,
      tilt: 0.052 * Math.cos(t * 1.14),
      smile: 0.64 * watch,
      speak: 0.49 * nod,
    });
    actor.device.getWorldPosition(anchor);
    // Shift his weight just enough to keep the wand inside the jug. He
    // swings it up first, walks over, then returns it to the milk.
    const contact = 1 - T.MathUtils.smoothstep(centre, 0.048, 0.28);
    const dx = (grip.x - anchor.x + 0.009 * Math.sin(4.7 * t)) * contact;
    const dz = (grip.z - anchor.z + 0.008 * Math.cos(4.7 * t)) * contact;
    actor.root.position.x += dx;
    actor.root.position.z += dz;
    anchor.x += dx;
    anchor.z += dz;
    pour(t, anchor, (1 - T.MathUtils.smoothstep(watch, 0.0, 0.37)) * contact);
  };
}
