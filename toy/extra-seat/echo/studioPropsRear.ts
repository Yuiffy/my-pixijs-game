import * as T from "three";
import { F, half, pi, type StudioBuild } from "./studioBuild";
import { makeWish } from "./studioPropsWish";
import { fern } from "./studioProps";
import { plate, stock } from "./studioSigns";
import { apartment, compressor, conduit, drain, lantern, remnants, shutter, wire } from "./studioStreet";

declare const scans: Record<string, string>;
const { old, brass, steel, white, dark } = stock;

function river(b: StudioBuild) {
  const id = "studio-river.webp";
  const skyline = new T.TextureLoader().load(typeof scans === "undefined" ? `panoramas/${id}` : scans[id]);
  skyline.colorSpace = T.SRGBColorSpace;
  // A cylindrical projection keeps the far bank at eye level while the real
  // alley rail, steam and awnings slide past in perspective.
  const dawn = new T.Mesh(
    new T.SphereGeometry(28, 28, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: { sunrise: { value: skyline } },
      vertexShader: `
      varying vec3 horizon;
      void main() {
        vec4 world=modelMatrix*vec4(position,1.);
        horizon=world.xyz-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
      fragmentShader: `
      varying vec3 horizon;
      uniform sampler2D sunrise;
      void main(){
        vec3 r=normalize(horizon);
        float x=atan(-r.x,r.z);
        float y=atan(r.y,max(.001,length(r.xz)));
        vec2 uv=vec2(.5+x/2.427,.516+y/1.036);
        vec3 sky=texture2D(sunrise,uv).rgb;
        float edge=smoothstep(.43,.52,abs(uv.y-.5));
        edge=max(edge,smoothstep(.469,.51,abs(uv.x-.5)));
        vec3 air=mix(vec3(.157,.172,.209),vec3(.721,.654,.653),smoothstep(-.53,.062,y));
        sky=mix(sky,air,edge);
        sky+=vec3(.24,.165,.117)*exp(-8.5*length(vec2(x+.026,y-.071)));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  dawn.position.set(0, 1, 28);
  b.scene.add(dawn);
  b.box(0, 0.081, 30.53, 11.4, 0.162, 0.347, 0x877963, F.plaster);
  for (let i = -3; i < 3; i++) {
    const x = (i + 0.5) * 1.721;
    b.box(x, 0.529, 30.552, 0.108, 1.058, 0.119, 0x32484b, F.metal);
    b.box(x, 1.076, 30.552, 0.145, 0.04, 0.147, brass, F.metal);
    b.ball(x, 1.137, 30.552, 0.103, 0.103, 0.103, brass, F.metal);
  }
  for (const y of [0.363, 0.691, 1.025]) b.rod([-5.316, y, 30.552], [5.316, y, 30.552], y > 1 ? 0.043 : 0.022, 0x365152);
  for (let i = -11; i <= 11; i++) b.cyl(i * 0.43, 0.593, 30.552, 0.011, 0.866, 0x314447, F.metal);
  b.glow(0.184, 2.462, 40.637, 8.994, 7.544, 0xfda751, 0.378);
  return makeWish(b, skyline);
}

function bike(b: StudioBuild) {
  const x = -2.147;
  const z = 25.267;
  const frame = 0x2b5b60;
  for (const j of [-1, 1]) {
    const v = z + j * 0.561;
    b.rim(x, 0.331, v, 0.69, 0.69, 0x28292a, F.cloth, half);
    b.rim(x, 0.331, v, 0.623, 0.623, steel, F.metal, half);
    b.cyl(x, 0.331, v, 0.031, 0.156, steel, F.metal, half, half);
    for (let i = 0; i < 11; i++) {
      const t = (i * pi) / 11;
      const c = Math.cos(t) * 0.311;
      const s = Math.sin(t) * 0.311;
      b.rod([x, 0.331 + s, v + c], [x, 0.331 - s, v - c], 0.003, steel);
    }
    b.rod([x + j * 0.05, 0.331, z - 0.561], [x + j * 0.05, 0.921, z - 0.39], 0.019, frame);
    b.rod([x + j * 0.05, 0.331, z + 0.561], [x + j * 0.05, 0.764, z + 0.106], 0.014, frame);
    b.rod([x + j * 0.05, 0.331, z + 0.561], [x + j * 0.05, 0.313, z + 0.051], 0.017, frame);
    b.rod([x + j * 0.055, 0.345, z + 0.561], [x + j * 0.105, 0.751, z + 0.563], 0.009, old);
  }
  b.box(x, 0.771, z + 0.505, 0.255, 0.033, 0.444, old, F.metal);
  b.rod([x, 0.281, z + 0.039], [x, 0.933, z + 0.133], 0.027, frame);
  b.rod([x, 0.319, z + 0.039], [x, 0.823, z - 0.411], 0.034, frame);
  b.rod([x, 0.626, z + 0.092], [x, 0.759, z - 0.424], 0.022, frame);
  b.ball(x, 0.943, z + 0.128, 0.193, 0.086, 0.278, 0x633f2d, F.cloth);
  b.rod([x, 0.76, z - 0.427], [x, 1.077, z - 0.381], 0.023, steel);
  b.rod([x - 0.287, 1.077, z - 0.381], [x + 0.287, 1.077, z - 0.381], 0.017, steel);
  for (const j of [-1, 1]) {
    const u = x + j * 0.279;
    b.rod([u, 1.077, z - 0.381], [u, 1.116, z - 0.248], 0.027, dark);
    b.rod([x + j * 0.105, 0.312, z + 0.051], [x + j * 0.105, 0.312 + j * 0.163, z + 0.083], 0.017, steel);
    b.box(x + 0.151 * j, 0.312 + j * 0.163, z + 0.083, 0.113, 0.038, 0.101, dark, F.metal);
  }
  b.rim(x + 0.071, 0.312, z + 0.051, 0.191, 0.191, steel, F.metal, half);
  b.rod([x + 0.077, 0.312, z + 0.105], [-1.818, 0.021, z + 0.268], 0.018, dark);
  b.box(x, 0.866, z - 0.667, 0.409, 0.242, 0.333, 0x865331, F.wood);
  b.box(x, 0.989, z - 0.667, 0.432, 0.026, 0.361, 0xbe874a, F.wood);
  b.box(x, 1.007, z - 0.667, 0.362, 0.011, 0.282, 0x483227, F.cloth);
  for (const v of [z - 0.821, z - 0.498]) b.box(x, 0.877, v, 0.417, 0.033, 0.018, brass, F.metal);
  fern(b, -1.877, 0.012, 24.426, 0.582, 0x975b35);
}

function steamer(b: StudioBuild, z: number, count: number, open: boolean) {
  const x = 2.185;
  const wood = 0xcf985d;
  for (let i = 0; i < count; i++) {
    const y = 0.957 + i * 0.133;
    b.cyl(x, y, z, 0.242, 0.128, wood, F.wood);
    b.cyl(x, y + 0.041, z, 0.244, 0.021, 0x975926, F.wood);
    b.cyl(x, y - 0.041, z, 0.244, 0.018, 0x9e6736, F.wood);
  }
  const y = 0.889 + count * 0.133;
  b.cyl(x, y, z, 0.216, 0.017, open ? 0x947044 : 0xd4a66e, F.wood);
  if (open) {
    for (let j = 0; j < 6; j++) {
      const t = (j * pi) / 3;
      b.ball(
        x + Math.cos(t) * 0.133,
        y + 0.027,
        z + Math.sin(t) * 0.133,
        0.117,
        0.089,
        0.117,
        0xffdfb5,
        F.cloth,
      );
    }
  } else {
    b.box(x, y + 0.032, z, 0.16, 0.049, 0.034, 0x9f6d39, F.wood);
  }
  for (let i = 0; i < 5; i++) {
    const vapor = b.glow(x, y, z, 0.348, 0.681, 0xffefd3, 0.1);
    b.animate((time, stage) => {
      if (stage < 8) return;
      const t = (i / 5 + time * 0.417 + z) % 1;
      vapor.position.x = x - 0.24 * t + 0.031 * Math.cos(i + t * 8);
      vapor.position.z = z + 0.073 * Math.sin(t * 3 + z + i);
      vapor.position.y = y + 0.076 + t * 0.893;
      vapor.material.opacity = (open ? 0.226 : 0.138) * Math.sin(t * pi);
      vapor.scale.set(0.231 + t * 0.379, 0.521 + t * 0.388, 1);
    });
  }
}

function dimSum(b: StudioBuild) {
  b.box(2.259, 0.421, 28.188, 0.804, 0.842, 2.318, 0x832b22, F.wood);
  b.box(2.249, 0.863, 28.198, 0.898, 0.052, 2.499, steel, F.metal);
  for (const y of [0.139, 0.763]) b.box(1.855, y, 28.185, 0.05, 0.028, 2.317, brass, F.metal);
  b.box(2.723, 1.163, 28.206, 0.066, 2.311, 2.853, 0x432e25, F.tile);
  for (const h of [1.359, 1.917]) {
    b.box(2.536, h, 28.245, 0.329, 0.046, 2.318, old, F.wood);
    for (let i = 0; i < 7; i++) {
      const z = 27.301 + i * 0.314;
      const n = 1 + (i % 4);
      for (let j = 0; j < n; j++) b.cyl(
          2.549,
          h + 0.075 + 0.053 * j,
          z,
          0.102,
          0.093,
          i % 2 ? white : 0x9db4b1,
          F.glass,
          0,
          pi,
          0,
          true,
        );
    }
  }
  for (let j = 0; j < 9; j++) {
    const z = 26.914 + 0.323 * j;
    const cloth = j % 2 ? 0xc2b18f : 0xa14638;
    b.box(2.11, 2.721, z, 1.309, 0.034, 0.323, cloth, F.cloth, 0, 0, 0.173);
    b.box(1.462, 2.541, z, 0.033, 0.184, 0.322, cloth, F.cloth);
  }
  b.box(2.292, 2.49, 28.2, 0.132, 0.054, 2.307, 0xffdf93, F.dawn);
  b.glow(2.215, 2.34, 28.14, 1.368, 1.122, 0xffb951, 0.486);
  plate(
    b,
    "荣 记 早 茶",
    "虾 饺  ·  叉 烧 包  ·  肠 粉",
    2.559,
    3.162,
    28.135,
    2.45,
    0.679,
    -half,
    "#802c1e",
    "#f4d4a3",
  );
  plate(b, "早 茶", "六 时 开 档", 2.245, 0.457, 26.983, 0.673, 0.443, pi, "#742918", "#ffd89b");
  steamer(b, 27.368, 3, false);
  steamer(b, 27.942, 1, true);
  steamer(b, 28.504, 4, false);
  b.cyl(2.164, 1.087, 29.094, 0.169, 0.376, steel, F.metal);
  b.cyl(2.164, 1.286, 29.094, 0.182, 0.042, steel, F.metal);
  b.cyl(2.164, 1.341, 29.094, 0.051, 0.078, dark, F.metal);
}

export function morningLane(b: StudioBuild) {
  b.box(0, -0.109, 26.43, 5.668, 0.218, 8.26, 0x939089, F.wet);
  for (const side of [-1, 1]) {
    const x = 2.812 * side;
    b.box(x, 5.982, 26.662, 0.226, 11.97, 8.736, side > 0 ? 0x957854 : 0x829093, F.brick);
    b.box(x, 1.776, 26.512, 0.236, 3.57, 8.412, side > 0 ? 0xc3a574 : 0xa4a592, F.plaster);
    b.box(x, 3.721, 26.472, 0.561, 0.273, 8.611, 0xb9a68a, F.plaster);
    b.box(x, 0.552, 26.512, 0.257, 1.117, 8.412, 0x575949, F.tile);
    shutter(b, side * 2.624, 24.625, 3.678, side > 0 ? 0x395044 : 0x474f4e);
    if (side < 0) shutter(b, side * 2.624, 28.451, 3.517, 0x38515b);
    for (const z of [22.68, 26.621, 30.343]) conduit(b, side, 2.674, z, 11.67);
    for (const z of [24.582, 28.527]) {
      for (let i = 0; i < 3; i++) apartment(
          b,
          side,
          2.708,
          z + (i % 2 ? -0.143 : 0.321),
          1.919,
          4.968 + i * 2.692,
          i === 1 && side > 0 ? 0xd48e54 : 0,
        );
    }
    compressor(b, side, 2.681, 26.387, 4.121);
    drain(b, side, 2.611, 26.405, 7.985);
    const y = side < 0 ? 2.546 : 2.513;
    const z = side < 0 ? 25.539 : 29.727;
    b.rod([side * 2.639, 3.152, z], [side * 1.928, 3.152, z], 0.021, dark);
    lantern(b, side * 2.04, y, z, 0.745, 3.152);
    wire(b, [side * 2.362, 4.019, 22.77], [side * 2.491, 4.153, 30.599], 0.686);
  }
  wire(b, [-2.652, 4.628, 23.298], [2.631, 4.073, 25.239], 0.591);
  wire(b, [-2.631, 4.845, 27.721], [2.631, 4.836, 28.914], 0.839);
  wire(b, [-2.649, 4.619, 27.733], [2.625, 4.829, 28.981], 0.936);
  b.box(0, 7.65, 22.207, 5.61, 8.26, 0.227, 0xa08a6a, F.brick);
  plate(
    b,
    "沿 江 路",
    "Y A N J I A N G   L U",
    -2.509,
    2.178,
    29.254,
    1.372,
    0.491,
    half,
    "#2f615e",
    "#e2eccd",
  );
  remnants(b, -1.557, 27.261, 6);
  bike(b);
  dimSum(b);
  const wish = river(b);
  b.finish("光记 · 江边早市");
  return wish;
}
