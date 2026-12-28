import * as T from "three";
import { costume, gauss, pi, skeleton, smooth, type Rig, type Person } from "./castBody";
import { sculpt } from "./castFace";
import { dressRig } from "./castLight";
import { cloth, Loom } from "./castSurface";
import { sew } from "./castWardrobe";
import { setCastGeometry } from "./firstFrame";
import type { Room } from "./hoursKit";

function palmLeaf(m: Loom, r: Rig) {
  const b = r.held;
  const { prop } = r.limbs[0];
  // Keep the curled hand of the existing cup rig. The new joint grips
  // a bound wood stem and the cup bone stays inside the handle.
  prop.scale.setScalar(0.001);
  b.position.copy(prop.rest);
  b.position.x -= 0.009;
  m.spindle(
    b,
    0x986538,
    cloth,
    [
      [-0.064, 0.002, 0.002],
      [-0.057, 0.014, 0.014],
      [-0.038, 0.019, 0.018],
      [0.053, 0.018, 0.014],
      [0.107, 0.009, 0.009],
      [0.221, 0.002, 0.002],
    ],
    { cols: 11, rows: 16 },
  );
  const leaf = (u: number, t: number) => {
    const v = 2 * u - 1;
    const f = Math.sin(pi * t) ** 0.64;
    return {
      x: 0.139 * v * f,
      y: 0.067 + t * 0.288 - 0.013 * f * v * v,
      z: 0.023 * v * v * f + 0.003 * Math.sin(12 * pi * u) + 0.021 * Math.sin(t * pi),
    };
  };
  m.patch(b, 0xe1bc72, cloth, 55, 29, (u, t) => ({
    ...leaf(u, t),
    shade: 0.87 + 0.064 * Math.sin(31 * pi * u) + 0.077 * Math.cos(39 * pi * t) + 0.07 * t,
  }));
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const rim = i === 0 || i === 14;
    const path = Array.from({ length: 24 }, (_, j): [number, number, number] => {
      const pt = leaf(u, j / 23);
      return [pt.x, pt.y, pt.z];
    });
    m.strand(b, rim ? 0x964f33 : 0xb5843e, cloth, path, rim ? 0.0035 : 0.00146, { sides: 5, steps: 24 });
  }
  for (let i = 0; i < 5; i++) m.loop(b, 0x933a24, cloth, [0, 0.054 + i * 0.004, 0], 0.019, 0.016, 0.0022);
}

// Solve in chest space. As her head moves, the near side of the cup
// still meets her lips; the elbow bends outwards beside the seat.
function teaBreak(r: Rig, p: Person) {
  const { arm, hand, elbow, prop } = r.limbs[0];
  const dir = new T.Vector3();
  const reach = new T.Vector3();
  const pole = new T.Vector3();
  const down = new T.Vector3(0, -1, 0);
  const grip = new T.Quaternion();
  const shoulder = new T.Quaternion();
  const forearm = new T.Quaternion();
  const aim = new T.Euler(0, 0, 0, "YXZ");
  return (amount: number) => {
    if (amount <= 0) return;
    const slope = pi / 2 + 0.297 + 0.095 * amount;
    grip.setFromEuler(aim.set(-slope - r.chest.rotation.x, r.head.rotation.y, 0, "YXZ"));
    dir.set(0, 0.043, -0.036).applyQuaternion(prop.quaternion).add(prop.position).applyQuaternion(grip);
    reach
      .set(0, p.head - p.neck - 0.059, 0.103)
      .applyQuaternion(r.head.quaternion)
      .add(r.head.position)
      .sub(dir)
      .sub(arm.position);
    const d = reach.length();
    dir.copy(reach).normalize();
    const projection = (p.upperArm ** 2 + d * d - p.lowerArm ** 2) / (2 * d);
    pole.set(-0.151, -0.243, 0.166);
    pole
      .addScaledVector(dir, -pole.dot(dir))
      .setLength(Math.sqrt(Math.max(0, p.upperArm ** 2 - projection ** 2)));
    pole.addScaledVector(dir, projection);
    shoulder.setFromUnitVectors(down, dir.copy(pole).normalize());
    arm.quaternion.slerp(shoulder, amount);
    shoulder.invert();
    forearm.setFromUnitVectors(down, reach.sub(pole).applyQuaternion(shoulder).normalize());
    elbow.quaternion.slerp(forearm, amount);
    grip.premultiply(shoulder).premultiply(forearm.invert());
    hand.quaternion.slerp(grip, amount);
  };
}

// The combed hair, hands and clothes are built by the same loom as the
// household upstairs. Each body has its own palette, proportions and pace.
const coats = [0x447180, 0xbd7f49, 0x778f69, 0x94726c];
const variants = [6, 7, 9, 0];

export function neighbour(k: Room, x: number, z: number, yaw: number, id: number) {
  const fan = id === 0;
  const tea = id === 1;
  const p = costume(tea || fan ? "relative" : "self", variants[id]);
  p.coat = coats[id];
  p.trousers = [0x343941, 0x4f4141, 0x403f43, 0x33414f][id];
  p.accent = [0x88a5ad, 0xf0d19b, 0xebe1bf, 0xa5aa8c][id];
  const r = skeleton(p);
  const m = new Loom();
  sew(m, r, p);
  sculpt(m, r, p);
  if (fan) palmLeaf(m, r);
  const levels = m.bake();
  const { act, lamp, mesh, shadow } = dressRig(r, p, levels[1]);
  shadow.visible = false;
  const { root, chest, head, hips, limbs } = r;
  const lift = tea ? teaBreak(r, p) : null;
  const scale = [0.948, 0.974, 0.971, 0.946][id];
  root.position.set(x, 0.002, z);
  root.name = `街坊 ${id}`;
  root.scale.setScalar(scale);
  root.rotation.y = yaw;
  k.root.add(root);
  const turn = Math.atan2(-x, 17.3 - z) - yaw;
  const seatTop = 0.412;
  const height = seatTop / scale + 0.088;
  hips.position.y = height;
  r.hem.position.set(0, 0.135, 0.024);
  const a = p.leg * 0.516;
  const b = p.leg - a;
  const width = p.torsoWidth * 0.48;
  for (const limb of limbs) {
    const { s, thigh, shin, foot } = limb;
    const reach = 0.309 + 0.018 * s * (id % 2 ? 1 : -1);
    const drop = height - p.ankle;
    const d = Math.hypot(reach, drop);
    const bent = pi - Math.acos((a * a + b * b - d * d) / (2 * a * b));
    const flex = -Math.atan2(reach, drop) - Math.acos((a * a + d * d - b * b) / (2 * a * d));
    thigh.rotation.set(flex, s * 0.075, 0, "YXZ");
    shin.rotation.x = bent;
    foot.rotation.set(-flex - bent, s * 0.071, 0, "XYZ");
    const dx = s * (width + 0.028);
    const dz = reach + 0.037;
    k.shade(
      x + dx * Math.cos(yaw) + dz * Math.sin(yaw),
      z + dz * Math.cos(yaw) - dx * Math.sin(yaw),
      0.254,
      0.436,
      0.85,
    );
  }
  const lens = new T.Vector3();
  const at = new T.Vector3();
  let distance = 5;
  mesh.onAfterRender = (_renderer, _scene, camera) => {
    lens.setFromMatrixPosition(camera.matrixWorld);
    at.setFromMatrixPosition(root.matrixWorld);
    distance = at.distanceTo(lens);
  };
  return (time: number, light: number, progress: number, dialogue = true) => {
    const t = time + id * 2.129;
    const settle = smooth(0.69 * light + 0.8 * progress);
    const breath = Math.sin(t * 1.73) * 0.93 + 0.21 * Math.sin(t * 3.27);
    // Only the first screening has the exchange about the ferry terminal.
    const reel = dialogue ? 24 * progress : 0;
    const question = smooth((reel - 2.36) / 0.18) * smooth((4.73 - reel) / 0.29);
    const answer = smooth((reel - 5.07) / 0.17) * smooth((7.13 - reel) / 0.24);
    const aside =
      id === 2
        ? -smooth((reel - 1.84) / 1.14) * smooth((7.31 - reel) / 1.31)
        : fan
          ? smooth((reel - 3.12) / 1.27) * smooth((7.96 - reel) / 1.47)
          : tea && dialogue
            ? -0.36 * gauss(reel, 3.31, 1.31)
            : 0;
    const speech = id === 2 ? question : fan ? answer : 0;
    const reply = gauss((t + 11.71) % 11.71, 4.26, 0.44);
    const sip = tea ? smooth(((t % 17) - 6.86) / 1.1) * smooth((9.58 - (t % 17)) / 1.23) : 0;
    const swish = fan
      ? Math.sin(t * 5.4 + 0.4 * Math.sin(1.2 * t)) *
        (0.49 + 0.51 * Math.sin(t * 0.59)) *
        (1 - 0.67 * settle)
      : 0;
    const lean = (id === 2 ? 0.174 : 0.11) + 0.014 * breath + 0.035 * sip + 0.048 * settle;
    chest.position.y = chest.rest.y + 0.0034 * breath;
    chest.rotation.set(lean, 0.112 * turn + 0.203 * aside, 0.016 * Math.cos(0.73 * t), "YXZ");
    const pitch = -0.141 - 0.063 * settle + 0.023 * Math.cos(0.89 * t) + 0.042 * aside + 0.054 * reply;
    head.rotation.set(
      pitch - lean + 0.143 * sip,
      0.872 * turn + 0.031 * Math.cos(t * 1.23) + aside * (fan ? 1.01 : 0.799),
      0.023 * breath + 0.072 * aside,
      "YXZ",
    );
    const open = speech * (0.55 + 0.29 * Math.sin(18 * t) + 0.15 * Math.sin(13 * t));
    r.jaw.rotation.x = 0.059 * open;
    r.jaw.position.y = r.jaw.rest.y - 0.0039 * open;
    r.eyes.scale.y = 1 - 0.966 * gauss(t % 5.873, 1.473, 0.075);
    r.gaze.position.x = 0.00086 * Math.sin(0.764 * t);
    r.locks.rotation.x = 0.011 * Math.sin(t * 2.18);
    const beckon = fan || tea;
    for (const { arm, hand, s, prop, elbow } of limbs) {
      const active = beckon && s < 0;
      const upper = active
        ? (fan ? -0.276 : -0.426) - 0.299 * sip - 0.032 * swish
        : -0.162 - 0.045 * breath;
      const bend = active ? (fan ? -1.459 : -1.316) - 0.512 * sip + 0.091 * swish : -1.154 + 0.033 * breath;
      const twist = active ? (fan ? -0.187 : 0.214) : -0.299 * s;
      arm.rotation.set(upper, twist, s * (active ? 0.151 : 0.114), "YXZ");
      elbow.rotation.set(bend, 0, 0);
      if (active) {
        hand.rotation.set(
          -pi / 2 - lean - upper - bend + 0.362 * swish - 0.146 * sip - (fan ? 0.179 : 0),
          0.028 * breath,
          0,
          "YXZ",
        );
        prop.rotation.x = pi / 2;
        r.held.rotation.set(pi / 2, -0.069, -0.163);
      } else hand.rotation.set(0.093, s * 0.918, -s * 0.138);
    }
    lift?.(sip);
    r.sync();
    setCastGeometry(mesh, distance < 4.25 ? levels[0] : distance < 9.6 ? levels[1] : levels[2]);
    act.set(t, 0, 0, 1);
    const flicker = light * (0.95 + 0.05 * Math.sin(t * 7.3));
    lamp.set(0.758 + 0.314 * flicker, 0.691 + 0.393 * flicker, 0.588 + 0.477 * flicker);
  };
}
