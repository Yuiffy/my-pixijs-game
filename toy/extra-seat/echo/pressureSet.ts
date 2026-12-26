import * as T from "three";
import type { PressureFrame } from "./pressureFrame";
import { ease, palette, type SetTick } from "./pressureSetKit";
import { house } from "./pressureSetHome";
import { dinner } from "./pressureSetSupper";
import { school } from "./pressureSetSchool";
import { rental } from "./pressureSetFlat";
import { clinic } from "./pressureSetClinic";

function home(p: ReturnType<typeof palette>) {
  const room = house(p);
  const meal = dinner(p);
  return (s: PressureFrame) => {
    room(s);
    meal(s);
  };
}

const sets = { home, school, flat: rental, clinic };
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

// Keep identical geometry between the playable years and the quarrel. The
// remaining locations are only built if their film is actually reached.
export function pressureSet(root: T.Group): SetTick {
  const rooms = new Map<string, { room: T.Group; tick: SetTick }>();
  return (s) => {
    const id = s.scene === "fight" ? "home" : s.scene;
    let active = rooms.get(id);
    if (!active) {
      const room = new T.Group();
      root.add(room);
      active = { room, tick: sets[id](palette(room)) };
      rooms.set(id, active);
    }
    rooms.forEach((v, key) => { v.room.visible = key === id; });
    active.tick(s);
  };
}

type Rail = [number, number, number, number, number, number, number];
export function pressureShots(s: PressureFrame, camera: T.PerspectiveCamera) {
  const t = s.film;
  const glide = (a: Rail, b: Rail, from: number, until: number) => {
    const f = ease((t - from) / (until - from));
    const n = (i: number) => a[i] + (b[i] - a[i]) * f;
    const width = Math.max(1, Math.min(1.83, 1.46 / camera.aspect));
    camera.position.set(n(0), n(1), n(2));
    camera.lookAt(n(3), n(4), n(5));
    camera.fov = (360 / Math.PI) * Math.atan(Math.tan(n(6) * (Math.PI / 360)) * width);
  };
  if (s.scene === "school") {
    if (t < 3.95) glide([0.866, 1.521, 2.16, 0.79, 1.08, 2.523, 38], [0.627, 1.398, 1.828, 0.835, 1.034, 2.386, 39], 0.06, 3.82);
    else if (t < 6.98) glide([-0.852, 1.459, 3.846, -0.428, 1.192, 3.144, 36], [-0.139, 1.174, 3.747, -0.327, 1.04, 3.153, 33], 3.63, 6.971);
    else if (t < 9.91) {
      glide([0.197, 1.211, 1.572, 0.133, 2.235, -0.706, 51], [-0.137, 1.061, 1.223, 0.164, 1.926, -2.034, 52], 6.83, 9.62);
      const r = Math.max(0, t - 8.91);
      if (!reduced.matches) camera.rotation.x += Math.sin(41 * r) * 0.044 * Math.exp(-r * 9);
    } else {
      glide([-0.981, 0.909, -2.107, -1.22, 0.849, -1.608, 38], [-0.468, 1.115, -2.301, 0.607, 1.274, 0.815, 65], 10.45, 13.78);
    }
  } else if (s.scene === "flat") {
    if (t < 3.94) glide([-0.488, 1.094, 0.819, -0.431, 0.638, 1.047, 36], [-0.577, 0.942, 0.714, -0.406, 0.634, 1.038, 38], 0, 4.11);
    else glide([-1.039, 0.877, 0.442, -0.184, 0.685, 1.027, 42], [-1.133, 1.007, -1.527, 0.142, 0.715, 0.944, 52], 3.79, 7.85);
  } else if (s.scene === "clinic") {
    if (t < 10.565) glide([-0.591, 0.892, 0.058, -0.666, 0.596, 0.708, 34], [-0.908, 0.968, 0.022, -0.537, 0.498, 0.661, 39], 7.86, 10.674);
    else glide([-0.457, 1.264, -1.44, -0.623, 1.479, 1.74, 53], [-0.341, 1.38, -2.635, 0.634, 1.077, 1.121, 52], 10.461, 13.796);
  } else if (s.scene === "fight") {
    if (t < 3.645) glide([0.22, 1.245, -0.44, 0.53, 1.06, 1.37, 33], [0.34, 1.208, -0.18, 0.55, 1.15, 1.37, 32], 0, 3.805);
    else if (t < 5.07) glide([-0.19, 1.264, -0.37, -0.54, 1.107, 1.48, 34], [-0.29, 1.176, -0.2, -0.54, 1.086, 1.41, 32], 3.569, 5.25);
    else if (t < 8.9) glide([-1.78, 1.14, 0.19, -0.91, 0.815, 0.635, 32], [-1.52, 0.95, 0.41, -1.08, 0.79, 0.63, 35], 4.88, 9.34);
    else glide([0.23, 1.22, -1.49, 0.28, 1.007, 0.68, 48], [0.61, 1.43, -3.01, 1.06, 0.994, 0.975, 47], 8.88, 13.7);
  }
}
