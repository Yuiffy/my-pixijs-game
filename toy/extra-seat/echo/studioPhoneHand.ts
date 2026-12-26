import * as T from "three";
// eslint-disable-next-line import/extensions
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { currentLook, attire } from "./linWardrobe";

// Millimetres relative to the centre of a 77 x 157 mm handset. The front is
// +Z. Index, middle and ring fingers curl around the far side of the frame.
type Knot = [number, number, number, number, number];
function sculpt(knots: Knot[], n = 16) {
  const path = new T.CatmullRomCurve3(knots.map(([x, y, z]) => new T.Vector3(x, y, z)));
  const gauge = new T.CatmullRomCurve3(knots.map(([, , , a, b], j) => new T.Vector3(j, a, b)));
  const m = 4 * (knots.length - 1);
  const tube = new T.TubeGeometry(path, m, 1, n);
  const p = tube.attributes.position;
  const up = new T.Vector3(0, 0, 1);
  const point = new T.Vector3();
  const axis = new T.Vector3();
  for (let i = 0; i <= m; i++) {
    const t = i / m;
    const center = path.getPoint(t);
    const tangent = path.getTangent(t);
    const normal = axis.crossVectors(up, tangent).normalize();
    up.crossVectors(tangent, normal).normalize();
    const radii = gauge.getPoint(t);
    for (let j = 0; j <= n; j++) {
      const k = i * (n + 1) + j;
      const a = (2 * Math.PI * j) / n;
      point
        .copy(center)
        .addScaledVector(normal, radii.y * Math.cos(a))
        .addScaledVector(up, radii.z * Math.sin(a));
      p.setXYZ(k, point.x, point.y, point.z);
    }
  }
  tube.computeVertexNormals();
  // The seam in the geometry carries split UVs. Average both normals so
  // the soft highlight continues across the front of the wrist.
  const average = new T.Vector3();
  const normals = tube.attributes.normal;
  for (let row = 0; row <= m; row++) {
    const start = row * (n + 1);
    const end = start + n;
    average.fromBufferAttribute(normals, start).add(axis.fromBufferAttribute(normals, end)).normalize();
    for (const i of [start, end]) normals.setXYZ(i, average.x, average.y, average.z);
  }
  return tube;
}

function surface(parent: T.Group) {
  const pieces: T.BufferGeometry[] = [];
  const light = new T.Vector3(-0.61, 0.79, 0.44).normalize();
  const normal = new T.Vector3();
  function add(geo: T.BufferGeometry, tint: number, gloss = 0.036, cloth = false) {
    const color = new T.Color(tint);
    const { position, normal: normals } = geo.attributes;
    const rgb = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i++) {
      normal.fromBufferAttribute(normals, i);
      if (normal.z < 0) normal.negate();
      const x = position.getX(i);
      const behind = position.getZ(i);
      let luminous = 0.413 + 0.411 * Math.max(0, normal.dot(light));
      if (tint === 0xffceb4) {
        const y = position.getY(i);
        const skin = T.MathUtils.smoothstep(-y, 33, 56) * T.MathUtils.smoothstep(x, 21, 40);
        const along = x + 0.44 * (y + 86) - 54;
        const shadow = 1 - 0.193 * Math.exp(-(((y + 88 - 0.506 * (x - 55)) / 3.96) ** 2));
        const rim = 0.513 + 0.146 * Math.exp(-(((along + 11) / 15) ** 2));
        luminous = T.MathUtils.lerp(luminous, rim * shadow, skin);
      }
      const contact =
        1 -
        0.307 *
          Math.max(0, 1 - Math.abs(behind - 5) / 11) *
          Math.max(0, 1 - Math.abs(Math.abs(x) - 38) / 14);
      const clothNap = cloth ? 0.945 + 0.115 * Math.sin(i * 27.4 + normal.y) : 1;
      const key = luminous * contact * clothNap;
      const specular = gloss * Math.max(0, normal.x * -0.26 + normal.y * 0.271 + normal.z * 0.91) ** 26;
      const bounce = Math.max(0, Math.min(1, (behind + 6) / 11)) * 0.064;
      rgb[3 * i] = key * color.r + specular + bounce;
      rgb[3 * i + 1] = key * color.g * 0.905 + specular + bounce;
      rgb[3 * i + 2] = key * color.b * 0.861 + specular + bounce * 1.17;
    }
    geo.setAttribute("color", new T.BufferAttribute(rgb, 3));
    pieces.push(geo);
  }
  function finish() {
    const all = mergeGeometries(pieces);
    const mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
    parent.add(new T.Mesh(all, mat));
    return mat;
  }
  return { add, finish };
}

export function phoneGrip(parent: T.Group) {
  const skin = surface(parent);
  const palm = 0xffceb4;
  skin.add(
    sculpt(
      [
        [46, -75, -18, 12, 10],
        [35, -62, -21, 21, 14],
        [26, -52, -22, 31, 15],
        [16, -38, -25, 41, 18],
        [8, -14, -22, 29, 15],
        [12, 0, -23, 14, 11],
        [14, 5, -23, 1, 1],
      ],
      25,
    ),
    palm,
  );
  for (let j = 0; j < 3; j++) {
    const y = 9 - 17.9 * j;
    const edge = j === 1 ? -42.6 : -41.3;
    const tip = j === 1 ? -35.1 : -36.4;
    skin.add(
      sculpt(
        [
          [21, y - 19, -19, 11, 10],
          [-6, y - 7, -18, 10, 10],
          [-27, y - 5, -15, 9.6, 8.4],
          [-38, y - 2, -12, 8.2, 7.5],
          [edge, y, -4, 7.9, 7.4],
          [edge, y + 1, 2, 7.5, 6.3],
          [tip, y + 2, 7, 6.2, 4.7],
          [tip + 2.5, y + 2.6, 8, 2.7, 2.2],
          [tip + 3.3, y + 2.6, 8, 0.3, 0.3],
        ],
        24,
      ),
      palm,
    );
    skin.add(
      new T.SphereGeometry(1, 20, 12)
        .scale(5.8, 4.34, 1.07)
        .rotateY(-0.65)
        .rotateZ(0.267)
        .translate(tip - 2.675, y + 2.391, 10.558),
      0xf1b6a8,
      0.207,
    );
  }
  // The little finger braces the lower edge.
  skin.add(
    sculpt([
      [42, -64, -21, 11, 10],
      [31, -74, -14, 9.4, 8.6],
      [22, -80, -10, 8.4, 7.3],
      [8, -81, -5, 7.3, 6.7],
      [-3, -80, -2, 6.3, 5.9],
      [-9, -78, 2, 3.5, 2.5],
      [-10, -78, 3, 0.1, 0.1],
    ]),
    palm,
  );
  // Thumb pad, nail bed and the line of light reflected on the polish.
  skin.add(
    sculpt(
      [
        [75, -122, -13, 24.6, 18],
        [64, -105, -14, 22.9, 17.5],
        [60, -96, -14, 21.4, 16.4],
        [53, -85, -14, 22.1, 17.7],
        [47, -73, -15, 24.2, 18.1],
        [44, -61, -11, 20.1, 14.5],
        [46, -51, -4, 15.8, 12.9],
        [47, -44, 1, 12.1, 11.7],
        [46, -35, 10, 10.5, 9.2],
        [40, -28, 14, 9.5, 8.7],
        [32, -20, 16, 8.3, 8.2],
        [26, -16, 15, 6.4, 6.3],
        [23, -15, 15, 3.5, 3.3],
        [22, -15, 15, 0.1, 0.1],
      ],
      34,
    ),
    palm,
  );
  skin.add(
    new T.SphereGeometry(1, 20, 14)
      .scale(7.55, 5.38, 1.72)
      .rotateY(-0.097)
      .rotateZ(-0.515)
      .translate(32.68, -20.07, 23.57),
    0xf3b4a5,
    0.227,
  );
  skin.add(
    new T.SphereGeometry(1, 12, 6)
      .scale(2.23, 0.603, 0.395)
      .rotateZ(-0.417)
      .translate(30.42, -17.61, 24.897),
    0xffebe0,
  );
  const ring = (x: number, y: number, r: number, cross: number) => new T.TorusGeometry(r, cross, 8, 40)
      .scale(1.074, 1, 0.83)
      .rotateX(Math.PI / 2)
      .rotateZ(0.489)
      .translate(x, y, -15);
  skin.add(ring(53.8, -85.91, 22.68, 1.23), 0xd4a155, 0.44);
  skin.add(ring(55.4, -89.94, 22.94, 0.95), 0xf3ce79, 0.55);
  skin.add(
    new T.TorusGeometry(4.13, 0.77, 7, 29).scale(1, 1.17, 1).translate(51.51, -87.2, 8.711),
    0xe7be79,
    0.58,
  );
  skin.add(
    new T.SphereGeometry(1, 14, 10).scale(3.6, 4.7, 2.8).translate(51.51, -87.2, 8.835),
    0xd8efe3,
    0.34,
  );
  skin.finish();

  const sleeve = surface(parent);
  sleeve.add(
    sculpt(
      [
        [61, -101, -14, 26.9, 22.2],
        [61, -102, -14, 35, 31.3],
        [64, -107, -14, 37, 32.3],
        [66, -111, -14, 35, 31],
        [75, -123, -13, 37.3, 33.42],
        [84, -136, -12, 36.5, 31.7],
        [88, -141, -13, 41, 35],
        [92, -151, -11, 38, 34],
        [115, -193, -5, 44, 39],
        [166, -280, 18, 56, 41],
      ],
      40,
    ),
    0xffffff,
    0.023,
    true,
  );
  const jacket = sleeve.finish();
  const binding = surface(parent);
  binding.add(ring(63.6, -104.79, 34.06, 1.83), 0xffffff);
  binding.add(ring(68.49, -112.88, 33.67, 1.04), 0xe7d9bc);
  const trim = binding.finish();
  let last = -1;
  return () => {
    const look = currentLook();
    if (look === last) return;
    last = look;
    jacket.color.setHex(attire[look].coat);
    trim.color.setHex(attire[look].accent);
  };
}
