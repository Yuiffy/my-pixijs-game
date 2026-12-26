import * as T from "three";
import { blend, mix, profile, shade, type Person, type Rig } from "./castBody";
import { cloth, enamel, knit, tress, type Loom } from "./castSurface";

// A washed-out cotton check showing through the open front of his cardigan.
// Stitch the pattern straight into the same mesh instead of another texture.
export function shirt(m: Loom, r: Rig, p: Person) {
  const y = p.shoulder - r.chest.bind.y;
  const rows = [
    [-0.164, 0.002, 0.15],
    [-0.079, 0.037, 0.148],
    [-0.026, 0.059, 0.125],
    [0.018, 0.074, 0.104],
    [0.053, 0.073, 0.084],
    [0.079, 0.054, 0.063],
  ] as const;
  const panel = (x: number, h: number) => profile(h, rows, 2) - 2.6 * x * x;
  const stripe = (n: number) => Math.max(0, 1 - Math.abs(n - Math.round(n)) * 6);
  const plaid = (x: number, h: number) => {
    const a = x * 28 + 0.32;
    const b = h * 28;
    const band = stripe(a) + stripe(b);
    return blend(blend(0xc4bca7, 0x435468, band), 0x963926, 0.5 * (stripe(a + 0.34) + stripe(b + 0.38)));
  };
  m.patch(r.chest, 0xbeb79e, cloth, 36, 53, (u, v) => {
    const h = mix(-0.164, 0.068, v);
    const x = profile(h, rows) * (2 * u - 1);
    return {
      x,
      y: y + h,
      z: panel(x, h),
      color: plaid(x, h),
      shade: 0.89 - 0.26 * v ** 3 - 0.19 * stripe(x * 4 - 0.04),
    };
  });
  m.spindle(r.chest, 0x908e7f, cloth, [
    [y + 0.055, 0.086, 0.081],
    [y + 0.081, 0.074, 0.069],
    [y + 0.094, 0.062, 0.063],
  ], { cols: 40, rows: 11, alter: (q) => { q.color = shade(plaid(q.x, q.y), 0.82); } });
  for (const s of [-1, 1]) {
    m.patch(r.chest, p.coat, knit, 6, 28, (u, v) => {
      const h = mix(-0.166, 0.058, v);
      const x = s * (profile(h, rows) - 0.004 + u * 0.022);
      return {
        x,
        y: y + h,
        z: panel(x, h) + 0.002 + 0.003 * Math.sin(u * Math.PI),
        shade: 0.79 + 0.42 * Math.sin(u * Math.PI),
      };
    });
    m.patch(r.chest, 0xbeb79e, cloth, 18, 29, (u, v) => {
      const x = s * mix(0.011 + 0.059 * u, 0.058, v);
      const h = mix(0.065 + 0.027 * u, -0.033, v);
      return {
        x,
        y: y + h,
        z: panel(x, h) + 0.013 + 0.004 * Math.sin(u * Math.PI),
        color: plaid(x + s * 0.08 * h, h + x * 0.24),
        shade: 0.93 + 0.21 * v,
      };
    });
  }
  for (const h of [-0.109, -0.042, 0.025]) {
    m.ell(r.chest, 0xc4b494, enamel, [0.003, y + h, panel(0, h) + 0.002], [0.005, 0.005, 0.002], 9, 5);
  }
}

// Her old bun is still visible from the side. The shorter waves at her
// temples show where the first grey strands are growing out.
export function templeLocks(m: Loom, r: Rig, p: Person) {
  const y = p.head - p.neck;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const a = i / 6;
      const twist = Math.sin(a * 3.14);
      const h = y + 0.014 * a;
      m.strand(r.head, shade(p.hair, 1.08 + 0.22 * Math.cos(i * 2.26)), tress, [
        [0.023, h + 0.096, 0.038, 0.005],
        [side * 0.033, h + 0.081, 0.08 - 0.012 * a, 0.016],
        [side * (0.06 + 0.004 * twist), h + 0.064, 0.066, 0.016],
        [side * (0.076 + 0.005 * a), h + 0.044, 0.045, 0.014],
        [side * 0.081, h + 0.025, 0.002 - 0.055 * a, 0.014],
        [side * 0.065, h - 0.049 + 0.018 * twist, -0.052, 0.008],
        [side * 0.046, h - 0.064 - 0.016 * a, -0.063, 0.001],
      ], 0.008, { sides: 8, steps: 21, flat: 0.68 });
    }
  }
}

// A single small patch per seat. Hand contact should detach as a wrist
// lifts. The edge on the near side of the table is 28 cm from the seat.
export function tableShade(r: Rig, mother: boolean) {
  const points = Array.from({ length: 4 }, () => new T.Vector3());
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { points: { value: points } },
    vertexShader: `
      varying vec2 spot;
      void main() {
        spot = vec2(position.x, .63 - position.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      uniform vec3 points[4];
      varying vec2 spot;
      float contact(vec3 p, vec2 scale) {
        vec2 dist = (spot - p.xy) * scale;
        return exp(-dot(dist,dist)) * p.z;
      }
      void main() {
        vec2 palm = vec2(14., 10.);
        vec2 tip = vec2(23., 38.);
        float a = contact(points[0], palm) + contact(points[1], palm);
        float b = contact(points[2], tip) + contact(points[3], tip);
        gl_FragColor = vec4(.038,.007,.003, .35 * a + .47 * b);
      }
    `,
  });
  const patch = new T.Mesh(new T.PlaneGeometry(0.95, 0.7), material);
  patch.rotation.x = -Math.PI / 2;
  patch.position.set(0, 0.7612, 0.63);
  r.root.add(patch);
  return () => {
    r.limbs.forEach(({ hand, prop, s }, i) => {
      const tea = i === 0 && !mother;
      const joint = tea ? prop : hand;
      const q = points[i].copy(joint.bind);
      if (!tea) q.y -= 0.104;
      q.applyMatrix4(r.palette[joint.index]);
      const lift = Math.max(0, q.y - (tea ? 0.817 : 0.805));
      q.set(q.x, q.z, Math.exp(-lift * 17));
      const tip = points[i + 2].copy(joint.bind);
      if (tea) tip.y -= 0.057;
      else {
        tip.x -= s * 0.03;
        tip.y -= mother ? 0.156 : 0.164;
      }
      tip.applyMatrix4(r.palette[joint.index]);
      tip.set(tip.x, tip.z, Math.exp(-Math.max(0, tip.y - 0.768) * 66));
    });
  };
}
