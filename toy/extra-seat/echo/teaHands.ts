import * as T from "three";
import { furnishing } from "./reunionFurniture";

// The local Y axis runs up from the elbow to the wrist. The hand and
// upper arm each own an endpoint, including when changing places.
export function coatSleeve() {
  const rings = [
    [0.095, -0.52],
    [0.098, -0.36],
    [0.092, -0.27],
    [0.099, -0.21],
    [0.098, -0.197],
    [0.09, -0.184],
    [0.092, -0.137],
    [0.085, -0.11],
    [0.091, -0.08],
    [0.091, -0.067],
    [0.082, -0.047],
    [0.079, 0.103],
    [0.076, 0.251],
    [0.068, 0.308],
    [0.068, 0.321],
    [0.071, 0.337],
    [0.063, 0.359],
    [0.058, 0.364],
    [0.058, 0.414],
    [0.056, 0.441],
    [0.058, 0.445],
    [0.057, 0.452],
    [0.045, 0.457],
    [0.044, 0.494],
    [0.043, 0.501],
    [0.033, 0.501],
    [0.034, 0.48],
    [0.02, 0.465],
  ];
  const buf = new T.LatheGeometry(
    rings.map(([r, y]) => new T.Vector2(r, y)),
    36,
  );
  const pos = buf.getAttribute("position");
  const color = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
  const tint = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const angular = 0.95 + 0.073 * Math.cos(a * 5 + y * 7) + 0.024 * Math.sin(a * 12 + y * 3);
    const fold = y > 0.332 ? 1 : angular;
    const v = y + 0.019 * Math.sin(a + y * 6) * (1 - Math.min(1, Math.max(0, (y - 0.221) * 9)));
    pos.setXYZ(i, x * fold, v, z * fold);
    const cuff = y > 0.342;
    const stripe = y >= 0.441 && y < 0.45;
    tint.setHex(stripe ? 0xad8a5d : y > 0.456 ? 0xb0a580 : cuff ? 0x192b2e : 0x284044);
    const crease = 0.76 + Math.min(0.54, Math.max(-0.27, buf.getAttribute("normal").getY(i) * 0.48));
    tint.multiplyScalar(
      (0.94 +
        0.23 * Math.sin(a - 0.5) +
        0.15 * Math.cos(a * 2.03) -
        0.16 * (i % rings.length === 0 ? 1 : 0)) *
        crease,
    );
    color.setXYZ(i, tint.r, tint.g, tint.b);
  }
  buf.setAttribute("color", color);
  const cloth = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  cloth.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
      #include <color_fragment>
      float linen=sin(vWeft.x*450.)*sin(vWeft.y*630.);
      diffuseColor.rgb*=1.+linen*.093;
    `,
    );
    shader.fragmentShader = `varying vec2 vWeft;\n${shader.fragmentShader}`;
    const body = shader.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\n vWeft=uv;");
    shader.vertexShader = `varying vec2 vWeft;\n${body}`;
  };
  return new T.Mesh(buf, cloth);
}

// Two bent knuckles meet the wood. Keep the fingertip line narrow enough
// to miss the soy dish as the hand moves toward the teacup.
export function tappingFingers() {
  const k = furnishing(1.36);
  const skin = 0xe4a687;
  k.shape(0.083, 0.058, 0.005, 0.112, 0.068, 0.084, skin, 0.059, 0.126, 0.164, 16);
  k.shape(0.134, 0.071, 0.002, 0.096, 0.059, 0.078, skin, 0, 0.09, 0.12, 16);
  for (let i = 0; i < 4; i++) {
    const z = (1.52 - i) * 0.02;
    const x = i < 2 ? 0.011 * i : 0.033 + (i - 2) * 0.014;
    const height = i < 2 ? 0.009 : 0.026 + (i - 2) * 0.009;
    const w = 0.0094 - i * 0.0005;
    k.filament(
      [
        [0.072, 0.064, z],
        [0.028 + x, 0.059, z],
        [0.002 + x, 0.041, z],
        [x, height, z],
      ],
      w,
      skin,
      10,
    );
    k.shape(x, height, z, w * 2.02, w * 2, w * 1.87, 0xe8ae8e, 0.1, 0, 0.02, 10);
    k.shape(x + 0.008, height + 0.007, z, 0.003, 0.013, 0.012, 0xf6c2aa, 0.063, -0.17, 0.16, 8);
  }
  k.filament(
    [
      [0.114, 0.056, -0.021],
      [0.076, 0.04, -0.04],
      [0.043, 0.027, -0.032],
    ],
    0.0116,
    0xe0a583,
    11,
  );
  return new T.Mesh(k.finish(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
}
