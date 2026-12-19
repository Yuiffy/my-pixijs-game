import * as T from "three";
import { half, pi, scene } from "./art";
import { furnishing } from "./reunionFurniture";
import { reunionActions } from "./reunionPlan";
import type { ReunionFrame } from "./reunionCraft";

// Same ten alternating panels, grip pivot and brass tips as the open canopy.
// The caller owns the parent transform. Local +Y points from grip to ferrule.
function foldSilk() {
  const kit = furnishing(1.48);
  const wood = 0x885135;
  const trim = 0xe5ae76;
  kit.disk(0, 0.421, 0, 0.008, 0.945, 0xb9b0a6, 12);
  kit.disk(0, -0.005, 0, 0.022, 0.18, wood, 16);
  kit.disk(0, 0.121, 0, 0.012, 0.092, 0x3d271e, 10);
  kit.disk(0, 0.099, 0, 0.013, 0.011, trim, 10);
  kit.add(
    new T.TorusGeometry(0.075, 0.017, 7, 20, pi)
      .rotateZ(pi)
      .translate(0.075, -0.09, 0),
    wood,
    0.151,
  );
  kit.disk(0.15, -0.073, 0, 0.017, 0.049, wood, 12);
  kit.disk(0.15, -0.047, 0, 0.017, 0.007, trim, 12);
  kit.circlet(0, 0.061, 0, 0.022, 0.003, trim);
  kit.disk(0, 0.176, 0, 0.03, 0.043, 0x352522, 12);
  const silk = [0xbe4436, 0x912126, 0xaa3025, 0x842725, 0xba442e];
  for (let i = 0; i < 10; i++) {
    const angle = i * 0.2 * pi;
    const g = new T.PlaneGeometry(1, 1, 5, 9);
    const p = g.getAttribute("position");
    for (let j = 0; j <= 9; j++) {
      const v = 1 - j / 9;
      const narrow = 0.029 * Math.exp(-(((v - 0.333) / 0.169) ** 2));
      for (let k = 0; k <= 5; k++) {
        const u = k / 5;
        const pleat = Math.sin(u * pi);
        const a = angle + 0.2 * pi * u - 0.453 * v + 0.158 * pleat;
        const r =
          (0.086 - 0.056 * v + 0.023 * Math.sin(v * 3.61) - narrow) *
          (1 - 0.267 * pleat);
        const y = 0.207 + 0.632 * v + 0.014 * pleat * (1 - v);
        p.setXYZ(j * 6 + k, r * Math.sin(a), y, r * Math.cos(a));
      }
    }
    g.computeVertexNormals();
    kit.add(g, silk[i % 5], 0.027);
    // The fold rolls back inside each rib. Match its hem vertex for vertex
    // so lifting the handle cannot reveal daylight through the closed canopy.
    const lining = new T.PlaneGeometry(1, 1, 5, 1);
    const edge = lining.getAttribute("position");
    for (let k = 0; k <= 5; k++) {
      const a = p.getX(54 + k);
      const b = p.getZ(54 + k);
      edge.setXYZ(k, a, p.getY(54 + k), b);
      edge.setXYZ(k + 6, 0.08 * a, 0.241, 0.08 * b);
    }
    lining.computeVertexNormals();
    kit.add(lining, i % 2 ? 0x8e2227 : 0x71212c, 0.011);
    const x = 0.084 * Math.sin(angle);
    const z = 0.084 * Math.cos(angle);
    kit.disk(x, 0.198, z, 0.007, 0.025, trim, 6);
    kit.filament(
      [
        [x, 0.207, z],
        [x * 0.98, 0.197, z * 0.98],
        [x * 0.12, 0.169, z * 0.12],
      ],
      0.0031,
      0x4f2627,
      5,
    );
  }
  kit.disk(0, 0.418, 0, 0.062, 0.044, 0x8a2120, 21);
  kit.circlet(0, 0.401, 0, 0.062, 0.002, trim, half, 0, 21);
  kit.shape(0, 0.418, -0.061, 0.024, 0.024, 0.009, trim, 0, 0, 0, 8);
  kit.disk(0, 0.848, 0, 0.023, 0.032, 0x5d2625, 12);
  kit.disk(0, 0.876, 0, 0.011, 0.048, 0x302321, 10);
  return kit.finish();
}

// Keep one immutable geometry for the hall, the two homes and guided pickup.
// The caller can still fade its instance independently using the material.
let folded: T.BufferGeometry | undefined;
export function foldedRedUmbrella() {
  folded ??= foldSilk();
  const umbrella = new T.Mesh(
    folded,
    new T.MeshBasicMaterial({ vertexColors: true }),
  );
  umbrella.name = "折伞 · 红绸";
  return umbrella;
}

export function hookUmbrella(): ReunionFrame {
  const umbrella = foldedRedUmbrella();
  const { x, z } = reunionActions.umbrella;
  umbrella.rotation.set(0, -half, pi, "YXZ");
  umbrella.scale.set(0.776, 0.717, 0.756);
  umbrella.position.set(x - 0.057, 1.783, z + 0.019);
  scene.add(umbrella);
  return (_clock, _p, second, _z, state) => {
    umbrella.visible = !!second && !state?.umbrella;
  };
}
