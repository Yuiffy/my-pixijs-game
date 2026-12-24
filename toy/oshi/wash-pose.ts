import * as T from 'three';
import type { Puppet } from './actors';
import { box, std } from './materials';
import { grip, localBone } from './home-grip';
import { footBath } from './loft';

const mint = std('#47a69d');
const milk = std('#fff3dd');
const point = new T.Vector3();
const props = new WeakMap<Puppet, ReturnType<typeof toiletries>>();

function toiletries(b: Puppet) {
  const brush = new T.Group();
  brush.name = 'toothbrush';
  box(brush, mint, -0.108, 0, 0, 0.258, 0.022, 0.021);
  box(brush, milk, -0.169, 0, 0, 0.106, 0.029, 0.026);
  box(brush, milk, 0, 0, -0.022, 0.045, 0.025, 0.032);
  const towel = new T.Group();
  towel.name = 'face-towel';
  for (const s of [-1, 1]) {
    const fold = new T.Group();
    fold.rotation.y = 0.41 * s;
    box(fold, milk, s * 0.091, 0, 0, 0.183, 0.22, 0.043);
    box(fold, mint, s * 0.091, -0.071, 0, 0.184, 0.018, 0.047);
    towel.add(fold);
  }
  b.root.add(brush, towel);
  return { brush, towel };
}

export function hideToiletries(b: Puppet) {
  const items = props.get(b);
  if (items) {
    items.brush.visible = false;
    items.towel.visible = false;
  }
}

export function washPose(b: Puppet, elapsed: number, towelOnly: boolean) {
  let items = props.get(b);
  if (!items) {
    items = toiletries(b);
    props.set(b, items);
  }
  // Let the hands dip to the counter between brushing and drying the face.
  const phase = elapsed % 10;
  const brushing = !towelOnly && phase < 5.8;
  const t = towelOnly ? elapsed % 5 : brushing ? phase : phase - 5.8;
  const end = towelOnly ? 5 : brushing ? 5.8 : 4.2;
  const lift = T.MathUtils.smoothstep(t, 0, 0.68) * T.MathUtils.smoothstep(end - t, 0, 0.68);
  const beat = Math.sin(t * (brushing ? 16.7 : 4.1)) * lift;
  const bend = 0.11 + 0.42 * (1 - lift);
  b.turn('Spine', bend);
  b.turn('Head', -0.45 * bend + beat * 0.019, Math.sin(t * 1.85) * 0.083);
  items.brush.visible = brushing;
  items.towel.visible = !brushing;
  const item = brushing ? items.brush : items.towel;
  if (!localBone(b, 'Head', point)) point.set(0, b.size * 0.73, 0.05);
  const mouth = b.size * 0.092;
  item.position.set(
    (brushing ? 0.043 : 0.022) * beat,
    T.MathUtils.lerp(1.09, point.y + (brushing ? 0.028 : 0.099 + 0.062 * beat), lift),
    T.MathUtils.lerp(0.6, point.z + mouth + (brushing ? 0.036 : 0.042), lift),
  );
  item.rotation.z = brushing ? 0.17 + 0.06 * beat : 0.07 * beat;
  for (const side of [-1, 1]) {
    const arm = side > 0 ? 'Left' : 'Right';
    b.turn(`${arm}UpLeg`, -0.09);
    b.turn(`${arm}Leg`, 0.12);
    b.turn(`${arm}Arm`, -0.7, 0, -0.23 * side);
    b.turn(`${arm}ForeArm`, -1.3);
    if (brushing && side > 0) {
      grip(b, arm, 0.257, 1.04, 0.61, 1, -1, 0);
    } else {
      point
        .set(brushing ? -0.158 : 0.158 * side, 0, brushing ? 0 : -0.057)
        .applyQuaternion(item.quaternion)
        .add(item.position);
      grip(b, arm, point.x, point.y, point.z, side, -1, 0.24);
    }
  }
}

export function soakPose(b: Puppet, elapsed: number) {
  const breath = Math.sin(elapsed * 1.42);
  const glance = T.MathUtils.smoothstep(Math.sin(elapsed * 0.85), 0.18, 0.97);
  if (localBone(b, 'LeftUpLeg', point)) b.pivot.position.y += 0.089 - point.y;
  else b.pivot.position.y = 0.095 - b.size * 0.473;
  b.pivot.position.z = 0.035;
  b.turn('Spine', 0.06 + 0.17 * glance + 0.017 * breath);
  b.turn('Head', -0.12 + 0.47 * glance, 0.095 * breath);
  for (const side of [-1, 1]) {
    const limb = side > 0 ? 'Left' : 'Right';
    const wave = Math.sin(elapsed * 3.1) * side;
    const knee = 1.31 + 0.08 * wave;
    b.turn(`${limb}UpLeg`, -1.54 - 0.025 * wave, 0, side * 0.025);
    b.turn(`${limb}Leg`, knee);
    b.turn(`${limb}Foot`, 1.61 - knee);
    b.turn(`${limb}Arm`, -0.48, 0, -0.2 * side);
    b.turn(`${limb}ForeArm`, -0.78);
    if (localBone(b, `${limb}Leg`, point)) {
      grip(
        b,
        limb,
        point.x + side * 0.035,
        point.y + 0.084,
        Math.min(footBath.basin - 0.11, point.z - 0.052),
        side,
        -1,
        -0.3,
      );
    }
  }
}
