import * as T from "three";
import { carryOnTerrace } from "./firstFrame";
import type { Play } from "./play";
import { grasp } from "./palms";
import { ramp } from "./walker";
import { fangReel, reelCase } from "./dateReelCase";
import { reelFilm } from "./dateReelFilm";

// The table and the camera are drawn in that order. Retain only a
// transform, never a reference to an actor from a retired district.
const inHerHand = new WeakMap<T.Camera, T.Matrix4>();
export function offerReel(camera: T.Camera, hand: T.Object3D, height: number) {
  const model = fangReel(height);
  const origin = new T.Matrix4();
  hand.add(model);
  return (p: Play) => {
    const s = p.story;
    const b = s.before;
    const trading = s.chapter === "date" && s.carrying && !s.chase && s.round === 1 && b.carriesReel;
    model.visible = trading && b.viewer <= 0.001;
    if (trading && b.viewer > 0.001 && b.viewer < 1) {
      model.updateWorldMatrix(true, false);
      inHerHand.set(camera, origin.copy(model.matrixWorld));
    } else inHerHand.delete(camera);
  };
}

function instrument() {
  const root = new T.Group();
  const film = reelFilm();
  const metal = reelCase(root, film.map);
  const left = grasp();
  const right = grasp();
  // Body and roller dimensions are millimetres. Reuse Zhou Ning's grip
  // and cuffs, fitting the two different diameters of the wooden rollers.
  left.scale.set(-796, 796, 796);
  left.position.set(-138, -4, -12);
  root.add(left);
  right.scale.setScalar(716);
  right.position.set(29, 0, 53);
  metal.crank.add(right);

  function wind(spool: number, reach: number, detail: number) {
    film.wind(spool);
    // Move the eyepiece over the child's bowl. The print itself never
    // advances or uploads another texture while the player leans in.
    const crop = 0.44 * detail;
    film.map.repeat.setScalar(1 - crop);
    film.map.offset.set(0.62 * crop, 0.55 * crop);
    metal.wind(spool);
    const a = metal.crank.rotation.z;
    right.rotation.set(-Math.PI / 2, 0, -1.12 - a + 0.1 * Math.sin(a), "ZXY");
    const free = 1 - reach;
    left.visible = reach > 0.003;
    right.visible = left.visible;
    left.position.set(-138 - 119 * free, -4 - 308 * free, -12);
    // The crank is free to turn even while the viewer is being lowered.
    const dx = 109 * free;
    const dy = -346 * free;
    right.position.set(29 + dx * Math.cos(a) + dy * Math.sin(a), dy * Math.cos(a) - dx * Math.sin(a), 53);
  }
  return { root, wind };
}

export function dateReel(camera: T.Camera) {
  let prop: ReturnType<typeof instrument> | undefined;
  const relative = new T.Matrix4();
  const anchor = new T.Vector3();
  const orientation = new T.Quaternion();
  const size = new T.Vector3();
  return (p: Play) => {
    const s = p.story;
    const b = s.before;
    if (s.chapter !== "date" || s.round !== 1 || s.chase || (s.phone && b.phase === "found") || b.viewer <= 0.001) {
      if (prop) prop.root.visible = false;
      return;
    }
    if (!prop) {
      prop = instrument();
      carryOnTerrace(camera, prop.root);
    }
    const { root } = prop;
    root.visible = true;
    const lift = ramp(b.viewer);
    const from = b.carriesReel && inHerHand.get(camera);
    if (from) relative.multiplyMatrices(camera.matrixWorldInverse, from).decompose(anchor, orientation, size);
    const loan = !!from && anchor.z < -0.28 && Math.abs(anchor.x) < -1.44 * anchor.z && Math.abs(anchor.y) < -1.11 * anchor.z;
    prop.wind(b.spool, loan ? ramp((b.viewer - 0.115) / 0.385) : 1, b.detail(p));
    const lower = loan ? 0 : 1 - lift;
    const found = b.phase === "found" ? ramp(b.age / 0.83) * lift : 0;
    // Keep the upper half clear for Fang Yao, even while focusing. The
    // aperture stays just above the control hints on a short display.
    const lens = camera.projectionMatrix.elements;
    const aspect = lens[5] / lens[0];
    const span = Math.max(304 - 8 * found, 333 / aspect);
    const scale = 0.00067;
    root.scale.setScalar(scale);
    const bob = Math.sin(s.time * 2.34);
    const pulse = Math.sin(b.spool * 6 * Math.PI);
    root.position.set(
      scale * (2.1 * pulse + 1.1 * bob),
      -scale * (span * (0.209 + 0.6 * lower) + 0.98 * bob + 0.81 * pulse),
      -scale * span * lens[5] * 0.5,
    );
    root.rotation.set(
      -0.065 - 0.38 * lower,
      0.016 + 0.012 * pulse,
      0.014 * pulse + 0.003 * bob - 0.23 * lower,
    );
    if (loan) {
      // Interpolate in screen space. A straight metre-space lerp
      // makes the case leap into the foreground on its last frame.
      const a = -anchor.z;
      const bDepth = -root.position.z;
      const k = (lift * a) / ((1 - lift) * bDepth + lift * a);
      root.position.lerp(anchor, 1 - k);
      root.scale.lerp(size, 1 - k);
      root.quaternion.slerp(orientation, 1 - lift);
    }
  };
}
