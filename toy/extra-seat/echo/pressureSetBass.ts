import * as T from "three";
import { half, pi } from "./art";
import { type Furnishing } from "./reunionFurniture";

const z = 0.723;
const base = 0.797;
const curve = (x: number) => z + 0.011 * Math.cos(16 * x - 0.41);

export function platter(k: Furnishing) {
  const profile = [[0.043, 0], [0.146, 0.001], [0.224, 0.027], [0.274, 0.041], [0.273, 0.049], [0.225, 0.04], [0.191, 0.022], [0, 0.018]];
  const surface = new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), 56);
  k.add(surface.scale(1, 1, 0.49).translate(0, 0.76, z), 0xf6efdc);
  for (const [r, y] of [[0.261, 0.807], [0.252, 0.805]]) {
    const line = new T.TorusGeometry(r, 0.0022, 4, 54).rotateX(half);
    k.add(line.scale(1, 1, 0.49).translate(0, y, z), 0x325766);
  }
  k.add(new T.CylinderGeometry(0.214, 0.198, 0.012, 54).scale(1, 1, 0.465).translate(0, base - 0.009, z), 0x844829, 0.139);
  for (let j = 0; j < 17; j++) {
    const t = 0.737 * j;
    const x = 0.187 * Math.sin(t);
    const d = z + 0.089 * Math.cos(t);
    k.shape(x, base - 0.002, d, 0.008 + 0.004 * Math.cos(t), 0.002, 0.009, 0xdd913d, 0, 0, 0, 6);
  }
}

// A whole sea bass lying on its flank. The cross-sections swell toward the
// gill and narrow into the caudal peduncle. Cut and colour the same surface
// so that the four incisions stay legible under oblique light.
function skin(k: Furnishing) {
  const mesh = new T.PlaneGeometry(1, 1, 85, 34);
  const { position, uv } = mesh.attributes;
  const skinColor = [];
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i);
    const angle = (uv.getY(i) - 0.5) * 2 * pi;
    const x = -0.142 + u * 0.305;
    const section = Math.sin(pi * u ** 1.29) ** 0.75;
    const vertical = 0.013 + 0.024 * section;
    const axis = -Math.sin(angle);
    const face = Math.cos(angle);
    const offset = axis * (0.013 + 0.042 * section);
    const cutline = x + 0.491 * offset;
    const cut = Math.max(0, 1 - Math.abs(cutline - Math.round(cutline / 0.042) * 0.042) / 0.0051)
      * Number(cutline > -0.059 && cutline < 0.098) * Math.max(0, face);
    const y = base - 0.005 + vertical * (0.84 + face) - 0.009 * cut;
    position.setXYZ(i, x, y, curve(x) + offset);
    const scales = 0.074 * Math.sin(291 * u + Math.cos(20 * angle)) + 0.052 * Math.sin(19 * angle + 0.55 * u);
    const shade = 0.451 - axis * 0.261 + scales;
    skinColor.push([shade, cut]);
  }
  mesh.computeVertexNormals();
  k.add(mesh, 0xe9e5d0, 0.177);
  const color = mesh.getAttribute("color");
  for (let i = 0; i < color.count; i++) {
    const [s, d] = skinColor[i];
    color.setXYZ(i, color.getX(i) * (s + d * 0.88), color.getY(i) * (s * 1.082 + d * 0.531), color.getZ(i) * (s * 1.05 + d * 0.395));
  }
  for (let i = 0; i < 21; i++) {
    const x = -0.083 + i * 0.008;
    const d = curve(x) + 0.029 + 0.015 * Math.cos(21 * x);
    k.shape(x - 0.009, base + 0.033, d + 0.014, 0.042, 0.008, 0.009, 0x635f47, 0.753, 0, -0.23, 7);
  }
}

function fins(k: Furnishing) {
  const tail = new T.PlaneGeometry(1, 1, 8, 18);
  const { position, uv } = tail.attributes;
  function point(u: number, v: number) {
    return [
      -0.116 - u * (0.05 + 0.033 * Math.abs(v) ** 0.84),
      base + 0.011 + u * (0.013 - 0.004 * Math.cos(18.8 * v)),
      curve(-0.137) + v * (0.012 + 0.039 * u),
    ];
  }
  for (let i = 0; i < position.count; i++) {
    const [x, y, d] = point(uv.getX(i), 2 * uv.getY(i) - 1);
    position.setXYZ(i, x, y, d);
  }
  tail.computeVertexNormals();
  k.add(tail, 0x817259, 0.035);
  for (let j = -4; j <= 4; j++) k.filament([point(0, j / 4), point(0.43, j / 4), point(1.023, j / 4)], 0.0018, 0x5d503f, 4);
  // Eye, jaw and a curved gill plate are left on the serving dish.
  const h = base + 0.018;
  const d = curve(0.141);
  k.shape(0.144, h, d, 0.081, 0.067, 0.067, 0xb7ad93, 0.015, 0, -0.081, 19);
  k.shape(0.175, h - 0.008, d - 0.012, 0.035, 0.027, 0.036, 0xd1b68d, 0.209, 0, -0.19, 14);
  k.filament([[0.193, h - 0.01, d - 0.013], [0.176, h + 0.001, d - 0.025], [0.151, h + 0.009, d - 0.031]], 0.002, 0x674833, 6);
  k.filament([[0.119, h + 0.019, d - 0.033], [0.11, h + 0.036, d - 0.009], [0.12, h + 0.036, d + 0.023]], 0.0031, 0x776653);
  k.shape(0.149, h + 0.027, d - 0.017, 0.023, 0.014, 0.023, 0xe6d7ad, 0, 0.314, 0, 14);
  k.shape(0.152, h + 0.032, d - 0.018, 0.014, 0.012, 0.015, 0x2e281c, 0, 0, 0, 12);
  k.shape(0.153, h + 0.037, d - 0.022, 0.005, 0.003, 0.005, 0xeed7bf);
}

export function bass(k: Furnishing, leftovers: boolean) {
  fins(k);
  if (leftovers) {
    const spine = Array.from({ length: 7 }, (_, i) => {
      const x = -0.138 + i * 0.043;
      return [x, base + 0.013, curve(x)];
    });
    k.filament(spine, 0.005, 0xeed6a2);
    for (let i = 0; i < 12; i++) {
      const x = i * 0.018 - 0.102;
      const width = 0.021 + 0.028 * Math.cos((i - 7) * 0.224);
      for (const side of [-1, 1]) k.filament([[x, base + 0.014, curve(x)], [x - 0.012, base + 0.019, curve(x) + width * 0.52 * side], [x - 0.026, base, curve(x) + width * side]], 0.0017, 0xedddbe, 5);
    }
  } else skin(k);
  for (let j = 0; j < (leftovers ? 7 : 24); j++) {
    const x = 0.082 * Math.sin(j * 2.48);
    const atSide = leftovers || j % 5 === 2;
    const d = atSide ? z + (j % 2 ? 0.061 : -0.058) : curve(x) + Math.cos(1.56 * j) * 0.011;
    const y = atSide ? base - 0.001 : base + 0.062 - 0.024 * (x < 0 ? -x * 11 : x * 3.3);
    const hue = [0x426f24, 0x63943e, 0xeac365, 0xb43618][j % 4];
    k.filament([[x - 0.029, y, d - 0.008], [x, y + (atSide ? 0.005 : 0.013), d + 0.008 * Math.cos(j)], [x + 0.026, y, d + 0.012 * Math.sin(j)]], 0.0023, hue, 6);
  }
}
