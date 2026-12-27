import * as T from 'three';
import type { Puppet } from './actors';
import { mascot } from './crew';
import { grip, localBone, releasePose, wrap } from './home-grip';
import { seated } from './home-hobby-pose';
import type { Spot } from './loft';
import { serving } from './meal-model';
import { inBowl, isDrink, validMeal, noodles, bun } from './provisions';
import { cookTime, mealTempo, warming } from './supper';

const served = new WeakMap<Puppet, ReturnType<typeof serving>>();
const contact = new T.Vector3();
const head = new T.Vector3();
const lip = new T.Vector3();
const { smoothstep: step } = T.MathUtils;

export function clearMeal(b: Puppet) {
  const job = served.get(b);
  if (!job?.group.visible) return;
  job.group.visible = false;
  if (!job.home) releasePose(b);
}

function hold(b: Puppet, arm: 'Right' | 'Left', prop: T.Object3D, x: number, y: number, z: number, tight = 0.71) {
  contact.set(x, y, z).applyQuaternion(prop.quaternion).add(prop.position);
  grip(b, arm, contact.x, contact.y, contact.z, arm === 'Right' ? -0.79 : 0.79, -1, -0.32);
  wrap(b, arm, tight);
}

function portion(b: Puppet, id: number, home: boolean) {
  let job = served.get(b);
  if (!job || job.id !== id || job.home !== home) {
    job?.group.removeFromParent();
    job = serving(id, home);
    b.root.add(job.group);
    served.set(b, job);
  }
  job.group.visible = true;
  return job;
}

// Match the opening doors and withdraw the chosen item from the middle
// shelf. Use the eating prop throughout so the cup or ice cream never swaps.
function takeOut(b: Puppet, id: number, elapsed: number) {
  const { dish, bag } = portion(b, id, true);
  if (bag) bag.visible = false;
  const reach = step(elapsed, 0.094, 0.63);
  const back = step(elapsed, 0.691, 1.23);
  const lean = reach - back;
  const scale = step(elapsed, 0.483, 0.664);
  const ice = id === 8;
  dish.scale.setScalar(scale);
  dish.rotation.set(0, -0.197 * back, 0);
  if (mascot(b.role)) {
    b.pivot.rotation.x = lean * 0.181;
    dish.position.set(0, 0.559 + 0.27 * lean, 0.38 + 0.24 * lean);
    return;
  }
  b.turn('Spine', 0.102 + 0.257 * lean);
  b.turn('Head', 0.132 + 0.117 * back);
  if (!localBone(b, 'Head', head)) head.set(0, b.size * 0.79, 0.08);
  const base = head.y - 0.433;
  const shelf = ice ? 1.406 : 1.385;
  dish.position.set(-0.143, T.MathUtils.lerp(shelf, base + (ice ? 0.149 : 0.11), back), 0.312 + 0.392 * lean);
  hold(b, 'Right', dish, ice ? -0.006 : -0.058, ice ? -0.083 : -0.013, 0.017);
  const open = step(elapsed, 0, 0.434);
  grip(b, 'Left', 0.13 + 0.315 * open - 0.201 * back, 1.294 - 0.356 * back, 0.598 - 0.438 * open, 0.741, -1, 0);
  wrap(b, 'Left', 0.25 + 0.312 * (1 - back));
}

// Dishes are placed in root space, so the support hand and the food don't
// bob twice when reaching down or twisting. Both lips and hips follow the rig.
export function mealPose(b: Puppet, id: number, phase: number, t: number, spot?: Spot, delivered = false) {
  const home = !!spot;
  const seat = spot?.act === 'dine';
  const bowl = inBowl(id);
  const cup = isDrink(id);
  const { dish, tool, mouthful, bag } = portion(b, id, home);
  const wave = Math.sin(2.03 * t);
  const lift = step(phase, 0.234, 0.585) - step(phase, 0.745, 0.963);
  const swallow = step(phase, 0.548, 0.692) - step(phase, 0.74, 0.872);
  const reach = step(phase, 0.02, 0.24) - step(phase, 0.86, 1);
  const counter = !seat && !!spot;
  if (counter) {
    // Turn away from the hob to keep elbows clear of the splashback.
    b.root.rotation.y += step(t, 0, 0.773) * (spot.id === 'homeDrink' ? 1.486 : 1.806);
  }
  const table = 0.315;
  if (bag) {
    bag.visible = !delivered && spot?.act !== 'drink' && t < (seat ? 4.37 : 3.28);
    bag.position.set(0.284, seat ? table : 0.767, seat ? 0.606 : 0.346);
    bag.rotation.set(0, seat ? 0.304 : 0.483, 0);
    bag.scale.setScalar(seat ? 1 - step(t, 3.81, 4.36) : 1 - step(t, 2.673, 3.26));
  }
  if (mascot(b.role)) {
    b.pivot.rotation.set(0.033 + lift * 0.287, wave * 0.044, wave * 0.06);
    b.pivot.position.y = Math.abs(wave) * 0.026;
    if (tool) tool.visible = false;
    if (mouthful) mouthful.visible = false;
    dish.position.set(0, (seat ? table : 0.43) + (bowl ? 0 : 0.129) + lift * 0.126, 0.38);
    dish.rotation.x = 0.084 - lift * 0.4;
    return;
  }
  if (seat) seated(b, 0.071, t);
  const tilt = (id === 0 ? -0.473 : cup ? -0.05 : 0.092) * lift;
  // Angle the food toward the open shoulder. The camera, movement
  // direction and the carried passenger stay under player control.
  const turn = delivered || home || b.carried ? 0 : -0.766 * (step(phase, 0, 0.39) - step(phase, 0.75, 1));
  b.turn('Spine', (seat ? 0.181 : 0.102) + reach * 0.069 - lift * (cup ? 0.135 : 0.015), 0.035 * wave + turn * 0.51);
  b.turn('Spine2', 0.032 * wave, turn * 0.29);
  b.turn(
    'Head',
    (1 - lift) * (bowl ? 0.275 : 0.132) + tilt + 0.046 * swallow,
    home ? 0.157 * Math.sin(t * 1.58) * (1 - reach) : turn * 0.2,
    0.024 * wave,
  );
  if (!localBone(b, 'Head', head)) head.set(0, seat ? 0.785 : b.size * 0.79, 0.08);
  if (b.lips) b.root.worldToLocal(b.lips.getWorldPosition(lip));
  else lip.set(head.x - 0.009, head.y + 0.028 - tilt * 0.114, head.z + b.size * 0.091);
  const base = seat ? table : head.y - 0.433;
  const show = delivered ? 1 - step(phase, 0.955, 1) : home ? spot.act === 'drink' && (cup || id === 8) ? 1 : step(t, 0.015, 0.362) : 0.52 + 0.48 * step(phase, 0.01, 0.156) - 0.47 * step(phase, 0.91, 1);
  dish.scale.setScalar(show);
  if (bowl && mouthful && tool) {
    const dip = step(phase, 0.04, 0.206) - step(phase, 0.244, 0.311);
    dish.position.set(0.061 + 0.012 * wave + 0.218 * turn, base + lift * (seat ? 0.052 : 0.135), (seat ? 0.434 : 0.382) - lift * 0.046);
    dish.rotation.set(-0.106 * lift, turn, 0);
    hold(b, 'Left', dish, 0.124, seat ? 0.071 : 0.042, -0.014, 0.408);
    tool.position.copy(dish.position);
    tool.position.x -= 0.065 + dip * wave * 0.032;
    tool.position.y += 0.192 - dip * 0.079 + (id === 7 ? 0.026 : 0);
    tool.position.z -= 0.015 + dip * 0.041;
    tool.position.lerp(lip, lift);
    tool.position.z += (noodles(id) ? 0.015 : 0.028) * lift + 0.061 * Math.sin(lift * Math.PI);
    tool.rotation.set(0.03, 0.14 + lift * 0.65 + turn * 0.68, (noodles(id) ? 0.261 : 0.202) * lift - 0.228 * dip);
    tool.scale.setScalar(show);
    mouthful.position.copy(tool.position);
    const taking = (step(phase, 0.21, 0.296) - step(phase, 0.641, 0.751)) * show;
    mouthful.scale.set(taking, taking * (noodles(id) ? 0.172 + 0.828 * lift : 1), taking);
    mouthful.rotation.z = noodles(id) ? -0.29 * wave : 0;
    hold(b, 'Right', tool, -0.154, noodles(id) ? 0.083 : 0.053, 0, 0.852);
    return;
  }
  const height = id === 0 ? 0.119 : cup ? 0.226 : bun(id) ? 0 : 0.117;
  const depth = bun(id) ? -0.075 : 0;
  const rest = bun(id) ? 0.038 : id === 0 ? 0.068 : cup ? 0.11 : 0.149;
  dish.rotation.set(
    (id === 0 ? -1.716 : cup ? -0.318 : bun(id) ? -0.24 : -0.69) * lift,
    (cup ? -0.186 : -0.31) + 0.117 * wave + turn * 0.84,
    bun(id) ? 0.06 : -0.172 * lift,
  );
  dish.position.set(-0.143 + turn * 0.131, base + rest + 0.05 * reach, seat ? 0.436 : 0.312);
  contact.set(0, height, depth).applyQuaternion(dish.quaternion).multiplyScalar(-1).add(lip);
  dish.position.lerp(contact, lift);
  dish.position.z += 0.079 * Math.sin(lift * Math.PI);
  hold(b, 'Right', dish, cup ? -0.058 : bun(id) ? -0.062 : -0.006, bun(id) ? -0.014 : cup ? -0.013 : -0.083, 0.017);
  if (tool) {
    const twist = step(phase, 0.028, 0.258);
    tool.position.set(0, 0.13, 0).applyQuaternion(dish.quaternion).add(dish.position);
    tool.position.lerp(contact.set(0.219, head.y - 0.373, 0.31), twist);
    tool.rotation.y = twist * 3.4;
    hold(b, 'Left', tool, 0.025, 0.012, 0);
  } else if (bag?.visible && !seat) {
    hold(b, 'Left', bag, 0, bag.scale.y * 0.35, 0);
  } else if (cup || id === 5) {
    hold(b, 'Left', dish, cup ? 0.057 : 0.053, cup ? -0.069 : -0.039, -0.015, 0.39);
  } else {
    grip(b, 'Left', 0.244, seat ? table + 0.035 : head.y - 0.424, seat ? 0.39 : 0.22, 1, -1, -0.33);
    wrap(b, 'Left', 0.19);
  }
}

export function atMeal(b: Puppet, spot: Spot, elapsed: number) {
  const id = spot.dish;
  const t = elapsed - (spot.served || 0);
  if (!validMeal(id)) return false;
  if (spot.act === 'drink' && t < 0 && (isDrink(id) || id === 8)) {
    takeOut(b, id, elapsed);
    return true;
  }
  if (t < 0) return false;
  if (warming(spot, elapsed)) {
    const press = step(t, 0, 0.35) - step(t, 0.42, 0.776);
    b.turn('Spine', 0.125 + 0.184 * press);
    b.turn('Head', 0.083 + 0.133 * Math.sin(t * 1.37));
    grip(b, 'Right', -0.281, 0.892 + press * 0.364, 0.234 + press * 0.498, -0.681, -1, 0);
    grip(b, 'Left', 0.186, 0.851, 0.23, 1, -0.441, -0.107);
    return true;
  }
  const age = t - cookTime(spot);
  const tempo = mealTempo(id);
  mealPose(b, id, (age / tempo) % 1, age, spot);
  return true;
}
