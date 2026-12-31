import * as T from 'three';
import { Batch, group, place, tint, blend, rgb } from './paint';
import { objectShape } from './craft';
import { Hiker, palette, walkerHat, inktips, feathers } from './walk';
import { sameTree } from './perch';
import { ground, distance, clamp } from './island';

const { sin, cos, tan, PI, max, min, abs } = Math;
const closeUp = 7.3;

// Hand and prop are drawn in the same pass as the rest of the world.
// The rig occupies a small, fixed part of the frustum on either screen orientation.
export function firstPerson(cam: T.PerspectiveCamera, mat: T.Material) {
  const wrist = group(cam);
  const lift = group(wrist);
  const arms = palette.map((color) => {
    const sleeve = new Batch();
    sleeve.tube([-0.32, -0.81, -0.332], [-0.089, -0.31, -0.082], 0.245, 0.158, color, 11);
    sleeve.tube([-0.128, -0.414, -0.145], [-0.081, -0.306, -0.076], 0.172, 0.183, tint(color, 0.87), 11);
    sleeve.oval(-0.065, -0.229, -0.067, 0.169, 0.195, 0.146, 0xfff6df, 10, 7);
    sleeve.oval(0.029, -0.175, -0.126, 0.102, 0.149, 0.099, 0xfff6df, 9, 5, 0, 0.57);
    return sleeve.mesh(mat);
  });
  const makeWing = (p: Hiker) => {
    const plume = new Batch();
    const down = rgb(feathers[p.down]);
    const tip = rgb(inktips[p.wing]);
    plume.tube([-0.473, -0.811, -0.33], [-0.207, -0.366, -0.092], 0.244, 0.195, down, 13);
    plume.tube([-0.213, -0.377, -0.101], [-0.134, -0.241, -0.066], 0.202, 0.19, blend(down, tip, 0.48), 11);
    plume.oval(-0.106, -0.239, -0.057, 0.225, 0.184, 0.173, tip, 13, 8, 0, 0.33);
    plume.oval(0.044, -0.161, -0.133, 0.152, 0.085, 0.084, tip, 11, 5, 0, 0.424);
    return plume.mesh(mat);
  };
  let wing: T.Mesh | undefined;
  let shade = -1;
  let currentKey = '';
  let item: T.Mesh | undefined;
  let arm: T.Mesh | undefined;
  return (p: Hiker, t: number, active: boolean, power: number, less: boolean) => {
    const h = p.hand;
    wrist.visible = active && !!h;
    if (!wrist.visible || !h) {
      return;
    }
    const tintKey = p.wing + inktips.length * p.down;
    if (!wing || shade !== tintKey) {
      wing?.geometry.dispose();
      wing = makeWing(p);
      shade = tintKey;
    }
    const limb = p.hat === walkerHat ? arms[p.color] : wing;
    if (arm !== limb) {
      arm?.removeFromParent();
      arm = limb;
      wrist.add(arm);
    }
    const c = h.item;
    const key = c + (c === 'egg' || c === 'tarts' || c === 'snout' || c === 'filefish' ? h.n : '');
    if (key !== currentKey) {
      if (item) {
        item.geometry.dispose();
        item.removeFromParent();
      }
      item = objectShape(h).mesh(mat, lift);
      currentKey = key;
      const plate = c === 'tarts' || c === 'soup' || c === 'chicken' || c === 'oilpot' || c === 'fishpot';
      const hold = c === 'snout' || c === 'pearl';
      item.scale.setScalar(c === 'snout' ? 0.68 : plate ? 0.84 : hold ? 0.82 : 1);
      place(item, 0, plate ? -0.057 : hold ? 0.122 : 0, plate ? 0.08 : 0.041);
      item.rotation.set(plate ? -0.39 : -0.148, c === 'horn' || c === 'flare' ? -0.59 : 0.18, 0.051);
    }
    const portrait = cam.aspect < 0.92;
    const z = 0.384;
    const hh = tan((cam.fov * PI) / 360) * z;
    const hw = hh * cam.aspect;
    const scale = min(hh * 0.615, hw * 0.693);
    const step = less ? 0 : p.body.run;
    const sway = sin(p.body.walk) * step;
    const pose = p.mood === 7 && p.until > t;
    const squeeze =
      c === 'snout' && p.mood === 9 && p.until > t ? clamp(Math.min(1.32 + t - p.until, p.until - t) * 5) : 0;
    if (item && c === 'snout') {
      item.scale.y = 0.68 * (1 - (less ? 0 : 0.158 * squeeze * abs(sin((p.until - t) * 10.8))));
    }
    const windup = clamp(power);
    const y = (portrait ? -0.374 : -0.621) + (pose ? 0.33 : 0) + windup * 0.156;
    wrist.scale.setScalar(scale);
    place(
      wrist,
      -min(hw * 0.625, hh * 1.23) * (1 - squeeze * 0.78) + scale * (0.085 * sway - 0.102 * windup),
      y * hh + scale * (abs(sway) * 0.091 + (less ? 0 : 0.018 * sin(2.26 * t))),
      z,
    );
    wrist.rotation.set(-0.22 * windup, 0.045 * sway, 0.077 + 0.039 * sway - 0.21 * windup);
    lift.rotation.z = pose && !less ? sin(t * 6.7) * 0.12 : 0;
  };
}

// Frame the actual group in place. Only the printed card uses the posed bodies.
// The camera stays on the viewer's side, preserving the landscape they chose.
export function groupPhoto(camera: T.PerspectiveCamera, me: Hiker, players: Hiker[], yaw: number, aspect: number, seaside = false) {
  const b = me.body;
  const forward = new T.Vector3(sin(yaw), 0, -cos(yaw));
  const right = new T.Vector3(cos(yaw), 0, sin(yaw));
  const inFrame = players.filter(
    (q) => q.here && distance(q.body, b) < closeUp && (abs(q.body.y - b.y) < 4 || sameTree(b, q.body)),
  );
  const points = inFrame.map(({ body }) => new T.Vector3(body.x, body.y + 1.058, -body.z));
  const center = new T.Box3().setFromPoints(points).getCenter(new T.Vector3());
  const fov = aspect < 0.98 ? 64 : 51.5;
  const vv = tan((fov * PI) / 360);
  const hv = vv * aspect;
  let far = max(1.8 / vv, 1.62 / hv);
  center.y += seaside ? 0.89 : 0.46;
  if (seaside) center.x += Math.min(0.97, aspect * 0.85);
  for (const q of points) {
    const offset = q.sub(center);
    far = max(far, max((abs(offset.y) + 1.395) / vv, (abs(offset.dot(right)) + 1.71) / hv) - offset.dot(forward));
  }
  camera.position.copy(center).addScaledVector(forward, -far);
  const c = camera.position;
  c.y = max(center.y + far * (points.length > 4 ? 0.262 : 0.086), ground(c.x, -c.z) + 0.88);
  camera.lookAt(center);
  camera.fov = fov;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
export function smile(p: Hiker, me: Hiker, cam: T.PerspectiveCamera, time: number, seaside = false) {
  const b = p.body;
  if (distance(b, me.body) >= closeUp || (abs(b.y - me.body.y) >= 4 && !sameTree(b, me.body))) {
    return p;
  }
  const facing = Math.atan2(cam.position.x - b.x, -cam.position.z - b.z);
  if (seaside) {
    // Only the postcard gets this gesture. The real bird can still be
    // carrying the tea in its other wing when a friend takes the photo.
    return { ...p, body: { ...b, facing: 0.48, run: 0, bank: 0 }, mood: 10, until: time + 1 };
  }
  const mood = p.until > time && p.mood !== 4 ? p.mood : [0, 3, 7, 6][p.color % 4];
  return { ...p, body: { ...b, facing, run: 0, bank: 0 }, mood, until: time + 1 };
}
