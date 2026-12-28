import * as T from "three";
import { carryOnTerrace } from "./firstFrame";
import type { Play } from "./play";
import { grasp } from "./palms";
import { ramp } from "./walker";
import { reelCase } from "./dateReelCase";
import { reelFilm } from "./dateReelFilm";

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

  function wind(spool: number) {
    film.wind(spool);
    metal.wind(spool);
    const a = metal.crank.rotation.z;
    right.rotation.set(-Math.PI / 2, 0, -1.12 - a + 0.1 * Math.sin(a), "ZXY");
  }
  return { root, wind };
}

export function dateReel(camera: T.Camera) {
  let prop: ReturnType<typeof instrument> | undefined;
  return (p: Play) => {
    const s = p.story;
    const b = s.before;
    if (s.chapter !== "date" || s.round !== 1 || s.chase || b.viewer <= 0.001) {
      if (prop) prop.root.visible = false;
      return;
    }
    if (!prop) {
      prop = instrument();
      carryOnTerrace(camera, prop.root);
    }
    const { root } = prop;
    root.visible = true;
    prop.wind(b.spool);
    const lift = ramp(b.viewer);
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
      -scale * (span * (0.252 + 0.6 * (1 - lift)) + 0.98 * bob + 0.81 * pulse),
      -scale * span * lens[5] * 0.5,
    );
    root.rotation.set(
      -0.065 - 0.38 * (1 - lift),
      0.016 + 0.012 * pulse,
      0.014 * pulse + 0.003 * bob - 0.23 * (1 - lift),
    );
  };
}
