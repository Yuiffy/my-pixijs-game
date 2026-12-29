import * as T from 'three';
import type { mall } from './mall';
import { basic, std } from './materials';
import { compact } from './mobile-profile';

type Put = Parameters<typeof mall>[3];
type Belt = [height: number, rear: number, nose: number, radius: number, bevel: number];

// A stack of chamfered cross-sections. Keep the creases between the
// windscreen, pillars and shoulder without a smoothing pass across them.
function shell(rows: Belt[]) {
  const v: number[] = [];
  const indices: number[] = [];
  const layers = rows.map(([h, a, b, w, k]) => [
    [a + k, h, w], [b - k, h, w],
    [b - k * 0.25, h, w - k * 0.19], [b, h, w - k],
    [b, h, k - w], [b - k * 0.25, h, k * 0.19 - w],
    [b - k, h, -w], [a + k, h, -w],
    [a + k * 0.25, h, k * 0.19 - w], [a, h, k - w],
    [a, h, w - k], [a + k * 0.25, h, w - k * 0.19],
  ]);
  for (let i = 0; i < layers.length; i++) {
    const row = layers[i];
    const end = row.length;
    if (i === 0 || i === layers.length - 1) {
      const j = v.length / 3;
      for (const p of row) v.push(...p);
      for (let k = 1; k < end - 1; k++) {
        if (i) indices.push(j, j + k, j + k + 1);
        else indices.push(j, j + k + 1, j + k);
      }
    }
    if (i === 0) continue;
    const last = layers[i - 1];
    for (let k = 0; k < end; k++) {
      const a = v.length / 3;
      const b = (k + 1) % end;
      v.push(...last[k], ...last[b], ...row[b], ...row[k]);
      indices.push(a, a + 1, a + 2, a, a + 2, a + 3);
    }
  }
  const body = new T.BufferGeometry();
  body.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  body.setIndex(indices);
  body.computeVertexNormals();
  return body;
}

export function kerbside(put: Put) {
  const rubber = std('#121922');
  const black = std('#1a2933');
  const panels = basic('#152941');
  const tint = basic('#243f5d');
  const streak = basic('#5b7789');
  const shade = basic('#121924');
  const trim = std('#a6adb5');
  const sheen = basic('#8da2ad');
  const amber = basic('#ffa957');
  const led = basic('#fff4c9');
  const red = basic('#ff4932');
  const rear = basic('#a42028');
  const plate = basic('#346d98');
  const mint = basic('#70bc9a');
  const colors = ['#c8c7bb', '#4f686f', '#933d41', '#dfd8c6', '#405677', '#3a6670', '#948476'].map(std);
  const chassis = shell([[0.215, -2.27, 2.27, 0.84, 0.26], [0.414, -2.38, 2.38, 0.978, 0.22]]);
  const body = shell([
    [0.335, -2.295, 2.341, 0.94, 0.24],
    [0.482, -2.397, 2.398, 0.986, 0.201],
    [0.757, -2.382, 2.369, 0.997, 0.24],
    [0.884, -2.32, 2.26, 0.977, 0.28],
    [0.985, -2.214, 1.313, 0.939, 0.235],
  ]);
  const tire = new T.CylinderGeometry(0.354, 0.354, 0.228, compact ? 12 : 20).rotateX(Math.PI / 2);
  const hub = new T.CylinderGeometry(0.223, 0.223, 0.05, 12).rotateX(Math.PI / 2);
  const stud = new T.CylinderGeometry(0.054, 0.054, 0.066, 7).rotateX(Math.PI / 2);
  return (x: number, z: number) => {
    // The seven parked cars share the original 4.8 x 2.1 x 1.51 cover.
    const paint = colors[Math.abs(Math.round(x * 10)) % colors.length];
    const hatch = x < -55 || x === 8 || x === 83;
    const r = hatch ? -2.112 : -1.83;
    const u = hatch ? -1.779 : -1.102;
    const top = hatch ? 1.466 : 1.424;
    const facing = x === 34 || x === -73 || x > 90 ? Math.PI : 0;
    const part = (m: T.Material, g: T.BufferGeometry) => put(g.rotateY(facing).translate(x, 0, z), m);
    const bar = (m: T.Material, a: number, b: number, c: number, w: number, h: number, d: number, angle = 0) => part(m, new T.BoxGeometry(w, h, d).rotateZ(angle).translate(a, b, c));
    part(rubber, chassis.clone());
    part(paint, body.clone());
    part(panels, shell([[0.959, r, 1.258, 0.937, 0.216], [top, u, 0.488, 0.787, 0.184]]));
    part(paint, shell([[top - 0.039, u - 0.054, 0.564, 0.807, 0.184], [top + 0.035, u + 0.111, 0.381, 0.755, 0.126]]));
    const spar = (sign: number, a: number, b: number, width: number, m: T.Material) => {
      const p = new T.Vector3(a, 0.955, sign * 0.933);
      const q = new T.Vector3(b, top - 0.011, sign * 0.787);
      const rod = new T.BoxGeometry(width, p.distanceTo(q) + 0.031, 0.074);
      const rotation = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), q.clone().sub(p).normalize());
      rod.applyQuaternion(rotation);
      const mid = p.lerp(q, 0.5);
      part(m, rod.translate(mid.x, mid.y, mid.z));
    };
    // A dark sun strip, a reflection and a sill along each sloping screen.
    for (const end of [-1, 1]) {
      const a = end < 0 ? r : 1.258;
      const b = end < 0 ? u : 0.488;
      const len = Math.hypot(top - 0.959, b - a);
      const slope = Math.atan2(top - 0.959, b - a);
      for (const [y, w, m] of [[0.54, 0.29, tint], [0.704, 0.024, streak], [0.832, 0.156, shade], [0.115, 0.059, rubber]] as const) {
        bar(m, a + (b - a) * y + 0.009 * end, 0.959 + (top - 0.959) * y, 0, len * w, 0.008, 1.387 - y * 0.213, slope);
      }
    }
    for (const side of [-1, 1]) {
      spar(side, r + 0.129, u + 0.062, 0.178, paint);
      spar(side, 1.17, 0.402, 0.103, paint);
      spar(side, -0.37, -0.333, 0.098, black);
      if (hatch) spar(side, -1.252, -1.235, 0.085, black);
      bar(trim, (r + 1.224) / 2, 0.96, side * 0.953, 1.08 - r, 0.034, 0.032);
      bar(black, -0.034, 0.354, side * 0.954, 2.18, 0.103, 0.057);
      bar(black, 0.971, 0.995, side * 0.94, 0.132, 0.09, 0.136);
      bar(paint, 0.937, 1.06, side * 1.014, 0.216, 0.109, 0.136);
      bar(amber, 0.973, 1.036, side * 1.084, 0.119, 0.025, 0.013);
      for (const a of [-1.15, -0.17]) bar(trim, a, 0.851, side * 0.99, 0.213, 0.031, 0.026);
      bar(black, -0.347, 0.656, side * 0.988, 0.015, 0.519, 0.021);
      if (hatch) bar(black, -0.611, top + 0.045, side * 0.617, 1.741, 0.049, 0.058);
      for (const axle of [-1.51, 1.514]) {
        // Wheel well and fender follow the tyre. The old flat side
        // panel made the wheels appear stuck onto the outside of the car.
        const arch = new T.RingGeometry(0.332, 0.414, compact ? 7 : 13, 1, 0, Math.PI);
        if (side < 0) arch.rotateY(Math.PI);
        part(black, arch.translate(axle, 0.354, side * 1.007));
        part(rubber, tire.clone().translate(axle, 0.354, side * 0.94));
        part(trim, hub.clone().translate(axle, 0.354, side * 1.047));
        if (compact) continue;
        for (let k = 0; k < 3; k++) bar(black, axle, 0.354, side * 1.074, 0.371, 0.049, 0.015, (Math.PI * k) / 3);
        part(sheen, stud.clone().translate(axle, 0.354, side * 1.058));
      }
      bar(black, 2.365, 0.714, 0.671 * side, 0.043, 0.175, 0.444);
      bar(led, 2.391, 0.756, 0.674 * side, 0.018, 0.059, 0.411);
      bar(led, 2.388, 0.692, 0.652 * side, 0.024, 0.065, 0.189);
      bar(amber, 2.362, 0.68, 0.884 * side, 0.068, 0.121, 0.05);
      bar(rear, -2.377, 0.744, 0.681 * side, 0.043, 0.17, 0.485);
      bar(red, -2.399, 0.763, 0.694 * side, 0.023, 0.066, 0.438);
      bar(red, -2.277, 0.746, 0.947 * side, 0.24, 0.099, 0.061);
      bar(amber, -2.398, 0.692, 0.601 * side, 0.013, 0.036, 0.19);
    }
    bar(black, 2.387, 0.501, 0, 0.051, 0.207, 1.543);
    bar(black, 2.37, 0.708, 0, 0.028, 0.137, 0.907);
    bar(trim, 2.39, 0.789, 0, 0.028, 0.032, 0.93);
    bar(led, 2.392, 0.715, 0, 0.016, 0.062, 0.104);
    bar(rear, -2.384, 0.764, 0, 0.029, 0.058, 1.248);
    for (const end of [-1, 1]) {
      bar(black, 2.403 * end, 0.54, 0, 0.042, 0.172, 0.492);
      bar(hatch ? mint : plate, 2.428 * end, 0.54, 0, 0.017, 0.143, 0.454);
      bar(sheen, 2.44 * end, 0.538, -0.036, 0.008, 0.051, 0.256);
    }
  };
}
