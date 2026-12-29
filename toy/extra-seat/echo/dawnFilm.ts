import type { PerspectiveCamera } from "three";
import type { Play } from "./play";
import { ramp } from "./walker";

export const filmLength = 14;
export const filmCues = [
  [
    [1.02, "bird"],
    [3.78, "linen"],
    [4.59, "tape"],
    [6.5, "softStep"],
    [7.84, "fabric"],
    [8.83, "latch"],
    [11.74, "bird"],
  ],
  [
    [1.18, "bird"],
    [3.67, "curtain"],
    [5.07, "fabric"],
    [6.87, "latch"],
    [8.78, "windowProp"],
    [11.72, "linen"],
  ],
  [
    [0.95, "bird"],
    [3.6, "chair"],
    [5.13, "porcelain"],
    [7.36, "linen"],
    [8.68, "porcelain"],
    [9.94, "fabric"],
    [10.58, "teaTable"],
    [10.89, "teaTable"],
    [12.79, "bird"],
  ],
] as const;

// Dolly rails in room space. Each setup has a hard cut on a sound or a
// gesture, never a spin that fights the player's previous mouse heading.
type Frame = [number, number, number, number, number, number, number];
const daybreak = -7.2;
export function directMorning(g: Play, camera: PerspectiveCamera, t: number) {
  const i = g.echoes.ending;
  const x = (i - 1) * 12;
  if (t < 0.86) {
    camera.fov -= 5 * ramp(t / 1.1);
    return;
  }
  function glide(a: Frame, b: Frame, begin: number, end: number) {
    const f = ramp((t - begin) / (end - begin));
    const n = (k: number) => a[k] + (b[k] - a[k]) * f;
    const breathe = 0.003 * Math.sin(t * 1.86) * (1 - ramp((t - 11) / 2));
    camera.position.set(x + n(0), daybreak + n(1) + breathe, n(2));
    camera.lookAt(x + n(3), daybreak + n(4) + breathe * 0.52, n(5));
    const enlarge = Math.min(1.63, Math.max(1, 1.44 / camera.aspect));
    camera.fov = (360 / Math.PI) * Math.atan(Math.tan(n(6) * (Math.PI / 360)) * enlarge);
  }
  // The sill holds the player's own print, a river still, or a letter.
  if (t < 3.58) {
    if (g.side.visit.drawing) {
      glide(
        [1.634, 0.869, 179.707, 1.518, 0.678, 180.453, 33],
        [1.862, 0.823, 179.586, 1.737, 0.67, 180.447, 39],
        1.249,
        3.418,
      );
    } else {
      glide(
        [1.59, 0.89, 179.74, 1.84, 0.67, 180.45, 38],
        [1.97, 0.86, 179.82, 1.98, 0.67, 180.44, 35],
        0.36,
        4.02,
      );
    }
    return;
  }
  if (i === 0) {
    if (t < 6.7) {
      glide(
        [-3.25, 0.94, 179.96, -3.05, 0.548, 180.44, 34],
        [-3.612, 0.904, 180.065, -3.687, 0.557, 180.43, 36],
        3.23,
        6.93,
      );
    } else if (t < 10.26) {
      glide(
        [-2.78, 0.786, 180.07, -2.95, 0.566, 180.444, 29],
        [-2.99, 0.68, 179.85, -3.11, 0.548, 180.438, 30],
        6.34,
        10.64,
      );
    } else {
      glide(
        [-3.61, 0.84, 179.49, -3.32, 0.62, 180.43, 29],
        [-3.41, 1.135, 178.936, -3.022, 0.588, 180.45, 39],
        9.98,
        filmLength - 0.6,
      );
    }
  } else if (i === 1) {
    if (t < 6.04) {
      glide(
        [-0.015, 1.762, 178.4, -0.657, 2.204, 179.62, 47],
        [-0.248, 1.741, 178.18, -1.052, 2.158, 179.62, 43],
        3.12,
        6.33,
      );
    } else if (t < 10.4) {
      const family = g.echoes.meal.heard;
      glide(
        family ? [0.71, 1.848, 178.92, 0.11, 2.352, 179.63, 43] : [0.46, 1.865, 178.86, 0.02, 2.293, 179.57, 43],
        family ? [-0.594, 1.936, 178.67, -0.235, 2.258, 179.63, 44] : [-0.49, 1.915, 178.72, -0.204, 2.292, 179.58, 40],
        5.63,
        10.93,
      );
    } else {
      glide(
        [0.25, 1.46, 177.58, 0.25, 1.957, 179.62, 45],
        [0.22, 1.393, 176.89, (g.echoes.meal.heard ? 0.38 : 0.59) * ramp(camera.aspect / 1.12), 1.8, 179.62, 45],
        9.48,
        filmLength - 0.74,
      );
    }
  } else if (t < 6.78) {
    glide(
      [2.013, 1.34, 176.58, 2.505, 0.99, 176.855, 39],
      [2.319, 1.452, 176.106, 2.43, 1.045, 176.878, 39],
      3.38,
      7.18,
    );
  } else if (t < 9.89) {
    glide(
      [2.788, 1.238, 177.523, 2.46, 1.063, 177.225, 34],
      [2.573, 1.329, 177.61, 2.467, 1.022, 177.247, 36],
      6.45,
      10.41,
    );
  } else if (t < 11.72) {
    // Leave a beat after the second tap. This time nobody answers from
    // the unoccupied chair.
    glide(
      [2.459, 1.366, 177.573, 2.604, 0.94, 177.264, 34],
      [2.538, 1.323, 177.537, 2.616, 0.934, 177.267, 36],
      9.62,
      11.74,
    );
  } else {
    glide(
      [1.584, 1.456, 177.857, 2.345, 0.974, 176.803, 39],
      [1.23, 1.796, 178.143, 2.11, 1.028, 176.592, 42],
      10.434,
      filmLength - 0.59,
    );
  }
}
