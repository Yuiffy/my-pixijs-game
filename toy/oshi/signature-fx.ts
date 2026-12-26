import * as T from 'three';
import { anchor, cutters, parasol } from './loadout';
import { arts } from './arts';
import type { Point } from './world';

export type Flash = {
  m: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>;
  age: number;
  duration: number;
  inward?: boolean;
  alpha?: number;
};
const { sin, cos, PI } = Math;
type Vec = [number, number, number];
type Curve = (t: number, w: number) => Vec;

// Taper the two ends. Local +Z is the attack direction. These are also the
// trails used by the mannequin, at reduced scale for the close-up camera.
function ribbon(curve: Curve, width: number) {
  const points: number[] = [];
  const triangles: number[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const w = width * (0.03 + 0.97 * Math.sin(t * PI) ** 0.68);
    points.push(...curve(t, 0), ...curve(t, w));
    if (i) {
      const k = i * 2;
      triangles.push(k - 2, k - 1, k, k, k - 1, k + 1);
    }
  }
  const shape = new T.BufferGeometry();
  shape.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  shape.setIndex(triangles);
  return shape;
}
export function signatureFx(
  scene: T.Scene,
  list: Flash[],
  n: number,
  beat: number,
  p: Point,
  yaw: number,
  preview = false,
) {
  const tint = arts[n].color;
  const scale = preview ? 0.46 : 1;
  const white = '#fff8e5';
  function stroke(path: Curve, width: number, color: string, duration: number, inward = false, alpha = 0.89) {
    const shape = ribbon(path, width);
    const mesh = new T.Mesh(
      shape,
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    mesh.rotation.y = PI - yaw;
    mesh.position.set(p.x, p.y, p.z);
    scene.add(mesh);
    list.push({ m: mesh, age: 0, duration, inward, alpha });
  }
  if (n === cutters) {
    // The third crossing leaves both cuts in the air at once.
    for (const dir of beat === 2 ? [-1, 1] : [beat === 1 ? -1 : 1]) {
      for (const layer of [0, 1]) {
        stroke(
          (u, v) => {
            const a = (u - 0.5) * 2.28;
            const r = (2.31 - 0.09 * layer - v) * scale;
            return [sin(a) * r * 1.04, 1.11 + dir * (0.14 + sin(a) * 0.86) - 0.37 * v, cos(a) * r + 0.22];
          },
          layer ? 0.046 : 0.177,
          layer ? white : tint,
          beat === 2 ? 0.325 : 0.234,
        );
      }
    }
  } else if (n === parasol) {
    // Concentric ripples break out from the ferrule as the canopy closes.
    for (const i of [0, 1, 2, 3]) {
      stroke(
        (u, v) => {
          const a = u * PI * 1.996 + i * 1.6;
          const r = scale * (0.88 - 0.14 * i - v);
          return [sin(a) * r, 1.02 + cos(a) * r, scale * (1.39 + 0.84 * i)];
        },
        0.071,
        i === 3 ? white : tint,
        0.18 + 0.058 * i,
      );
    }
    for (const side of [-1, 1]) {
      stroke(
        (u, v) => [side * (0.43 * (1 - u) - v) * scale, 1.04 + side * 0.13 * sin(PI * u), (0.41 + u * 3.99) * scale],
        0.065,
        white,
        0.242,
      );
    }
  } else if (n === anchor && !beat) {
    // Three lines recoil inwards before the separate all-around sweep.
    for (const i of [-1, 0, 1]) {
      stroke(
        (u, v) => {
          const d = 0.82 + u * 4.62;
          const a = i * 0.76 * (1 - 0.1 * sin(u * PI));
          return [(sin(a) * d + v) * scale, 0.16 + 0.54 * (1 - u) ** 2 + 0.047 * sin(22 * u), cos(a) * d * scale];
        },
        0.113,
        i ? tint : white,
        0.358,
        true,
      );
    }
    for (const i of [0, 1]) {
      stroke(
        (u, v) => {
          const a = (u - 0.5) * arts[n].arc * 2;
          const r = (5.56 - 0.24 * i - v) * scale;
          return [sin(a) * r, 0.14 + 0.18 * i + v, cos(a) * r];
        },
        0.167,
        i ? '#acf9ff' : tint,
        0.38,
        true,
      );
    }
  } else if (n === anchor) {
    for (const i of [0, 1, 2, 3]) {
      stroke(
        (u, v) => {
          const a = 2 * PI * u + i * 1.568;
          const r = (3.37 - i * 0.147 - v) * scale;
          return [sin(a) * r, 0.45 + i * 0.144 + 0.203 * cos(3 * a + i * 0.7) + v * 0.73, cos(a) * r];
        },
        i === 1 ? 0.052 : 0.179,
        i === 1 ? white : tint,
        0.29 + 0.032 * i,
      );
    }
  }
}
export function stepFlashes(items: Flash[], dt: number) {
  return items.filter((o) => {
    o.age += dt;
    if (o.age >= o.duration) {
      o.m.removeFromParent();
      o.m.geometry.dispose();
      o.m.material.dispose();
      return false;
    }
    const f = o.age / o.duration;
    o.m.material.opacity = (o.alpha ?? 1) * (1 - f);
    o.m.scale.setScalar(o.inward ? 1 - 0.7 * f : 0.66 + 0.5 * f);
    return true;
  });
}

// A brief, forked discharge with a white core. Face the viewing direction
// at impact, independent of which way the target is moving.
export function thunderFx(scene: T.Scene, list: Flash[], p: Point, yaw: number) {
  const arcs = [
    [[0, 0.14], [0.17, 0.83], [-0.16, 0.72], [0.19, 1.71], [-0.09, 1.64], [0.35, 2.44], [0.07, 2.33], [0.68, 3.7]],
    [[0.19, 1.71], [-0.44, 1.33], [-0.42, 1.51], [-1, 1.11]],
    [[0.17, 0.83], [0.46, 0.61], [0.47, 0.8], [0.86, 0.42]],
  ];
  for (const core of [false, true]) {
    const positions: number[] = [];
    for (const points of arcs) {
      for (let i = 1; i < points.length; i++) {
        const [x, y] = points[i - 1];
        const [u, v] = points[i];
        const w = (core ? 0.019 : 0.065) * (points === arcs[0] ? 1 : 0.62);
        const z = i * 0.002;
        const a = new T.Vector2(y - v, u - x).normalize().multiplyScalar(w);
        positions.push(x - a.x, y - a.y, z, x + a.x, y + a.y, z, u - a.x, v - a.y, z, u - a.x, v - a.y, z, x + a.x, y + a.y, z, u + a.x, v + a.y, z);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    const m = new T.Mesh(geometry, new T.MeshBasicMaterial({
      color: core ? '#faf3ff' : '#994dff',
      transparent: true,
blending: T.AdditiveBlending,
depthWrite: false,
side: T.DoubleSide,
    }));
    m.position.set(p.x, p.y, p.z);
    m.rotation.y = -yaw;
    scene.add(m);
    list.push({ m, age: 0, duration: core ? 0.193 : 0.295 });
  }
}
