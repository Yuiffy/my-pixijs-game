import type { LightEdge } from "./lightEdge";
import { ground, memories } from "./plan";
import type { Play } from "./play";

// The found version and the fine highlight share one transform. Once
// collected, the copies on the morning sill are only set dressing.
export const mementos = memories.map(({ x, z }, i) => ({
  x,
  z,
  y: ground(z) + [0.905, 0.984, 1.109, 0.92, 0.92, 0.941, 0.941, 0.941, 0.941][i],
  yaw: [0, -1.57, Math.PI, Math.PI, -1.19, Math.PI, 0, 0, 0][i],
}));

export function memoryLight(light: LightEdge, p: Play, target: Play["nearby"]) {
  mementos.forEach(({ x, y, z, yaw }, i) => {
    if (p.items.has(i) || Math.abs(z - p.z) > 12 || Math.abs(x - p.x) > 12) return;
    const hot = target?.kind === "memory" && target.index === i;
    const name = "memory";
    const angle = yaw + Math.PI;
    if (i === 0) {
      for (const side of [-1, 1]) {
        light.face(name, hot, x + side * 0.081, y + 0.044, z - 0.014, 0.214, 0.155, angle + side * 0.21, 1.18, 0.005, 4.6);
      }
    } else if (i === 1) {
      light.top(name, hot, x, y + 0.471, z, 0.221, 0.221, yaw, 1, 4.6);
    } else if (i === 2) {
      light.top(name, hot, x, y + 0.023, z - 0.057, 0.147, 0.147, yaw, 1, 4.6);
    } else if (i === 3) {
      light.face(name, hot, x, y + 0.113, z + 0.051, 0.189, 0.127, angle, 0.18, 0.004, 4.6);
    } else if (i === 4) {
      light.face(
        name,
        hot,
        x - 0.03 * Math.sin(yaw),
        y + 0.118,
        z - 0.03 * Math.cos(yaw),
        0.286,
        0.178,
        angle,
        0,
        0.005,
        4.6,
      );
    } else if (i === 5 || i === 6) {
      light.face(name, hot, x, y + 0.109, z - 0.029 * Math.cos(yaw), 0.333, 0.221, angle, 0.76, 0.004, 4.6);
    } else if (i === 7) {
      light.top(name, hot, x, y + 0.046, z, 0.278, 0.278, yaw, 1, 4.6);
    } else if (i === 8) {
      light.face(name, hot, x, y + 0.144, z - 0.083, 0.222, 0.108, angle, 0, 0.01, 4.6);
    }
  });
}
