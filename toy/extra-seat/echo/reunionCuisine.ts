import * as T from "three";
import { half, paint, pi } from "./art";
import { grain, haze, pick, range, unlit } from "./reunionCraft";
import type { Furnishing } from "./reunionFurniture";

const gold = 0xe4b969;
const soy = 0x6b2914;
const scallion = 0x639324;

function lemon(f: Furnishing, x: number, y: number, z: number, r: number) {
  f.disk(x, y, z, r, 0.009, 0xe8a629, 13);
  f.disk(x, y + 0.006, z, r * 0.89, 0.006, 0xffdc7d, 13);
  for (let i = 0; i < 8; i++) {
    const a = i * pi * 0.25;
    f.cuboid(
      x + 0.43 * r * Math.sin(a),
      y + 0.01,
      z + 0.43 * r * Math.cos(a),
      0.003,
      0.002,
      0.86 * r,
      0xffecbb,
      0,
      a,
    );
  }
}
// The fish lies on one side, fins splayed in the soy sauce. A tapering
// cross-section keeps both the silvery belly and the edge of the tail thin.
export function seaBass(f: Furnishing, x: number, z: number) {
  f.disk(x, 0.052, z, 0.28, 0.013, soy, 31);
  f.circlet(x, 0.058, z, 0.275, 0.004, 0xd18535, half, 0, 29);
  // Julienned ginger props up the head. The dark ellipse is the contact
  // shadow under the belly, baked into the rotating dish with the sauce.
  f.shape(x + 0.012, 0.058, z, 0.487, 0.037, 0.214, 0x37180d, 0, 0, 0, 14);
  for (let i = -3; i <= 3; i++) {
    f.cuboid(
      x + 0.045 + i * 0.056,
      0.071 + i * 0.003,
      z + 0.019 * Math.sin(i * 2),
      0.027,
      0.029,
      0.194 + 0.021 * Math.cos(i * 4),
      i % 2 ? 0xa96c22 : 0x86702a,
      0,
      0.267 * i,
    );
  }
  for (let i = 0; i < 5; i++) {
    const u = x - 0.152 + i * 0.035;
    f.cuboid(
      u,
      0.062 + i * 0.002,
      z - 0.126 + Math.sin(i * 3) * 0.029,
      0.007,
      0.006,
      0.092,
      i % 2 ? scallion : 0xe0a94b,
      0,
      -0.91 + 0.21 * i,
    );
  }
  const outline = [
    [0, -0.218],
    [0.026, -0.201],
    [0.036, -0.149],
    [0.056, -0.12],
    [0.081, -0.072],
    [0.095, -0.004],
    [0.093, 0.043],
    [0.087, 0.092],
    [0.075, 0.132],
    [0.072, 0.175],
    [0.061, 0.204],
    [0.037, 0.227],
    [0.025, 0.24],
    [0.009, 0.247],
    [0, 0.251],
  ];
  const body = new T.LatheGeometry(
    outline.map(([r, h]) => new T.Vector2(r, h)),
    18,
  );
  body.rotateZ(-half);
  const p = body.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i);
    const v = p.getY(i);
    p.setY(i, 0.116 + 0.64 * v + 0.024 * Math.sin(u * 9 + 0.41));
    p.setZ(i, p.getZ(i) + 0.016 * Math.cos(u * 21));
  }
  body.computeVertexNormals();
  f.add(body.translate(x, 0, z), 0xae7c46, 0.129);
  for (const sign of [-1, 1]) {
    const g = new T.PlaneGeometry(1, 1, 5, 4);
    const pos = g.getAttribute("position");
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 6; i++) {
        const u = i * 0.2;
        const v = (j * 0.25 - 0.5) * sign;
        const end = 0.091 + 0.027 * Math.abs(v);
        const tx = x - 0.169 - u * (end + 0.027 * Math.abs(v) * sign);
        const ty = 0.098 + 0.052 * u + 0.011 * Math.cos(u * 4 + v * 5);
        const tz = z + sign * (0.016 + 0.053 * u + v * (0.029 + 0.061 * u));
        pos.setXYZ((4 - j) * 6 + i, tx, ty, tz);
      }
    }
    g.computeVertexNormals();
    f.add(g, 0x854421, 0.063);
    for (let k = 0; k < 4; k++) {
      const row = k * 6;
      const tail = Array.from({ length: 6 }, (_, j) => [
        pos.getX(row + j),
        pos.getY(row + j) + 0.002,
        pos.getZ(row + j),
      ]);
      f.filament(tail, 0.0032, 0xbc7444, 5);
    }
    f.filament(
      [
        [x + 0.151, 0.166, z + 0.01 * sign],
        [x + 0.126, 0.156, z + 0.048 * sign],
        [x + 0.144, 0.121, z + 0.069 * sign],
      ],
      0.004,
      0x744225,
      6,
    );
    f.filament(
      [
        [x + 0.211, 0.136, z + 0.027 * sign],
        [x + 0.235, 0.132, z + 0.014 * sign],
        [x + 0.248, 0.132, z],
      ],
      0.0037,
      soy,
      5,
    );
    f.shape(
      x + 0.071,
      0.127,
      z + 0.084 * sign,
      0.119,
      0.018,
      0.063,
      0xb87942,
      0.22 * sign,
      0.21,
      -0.14,
      7,
    );
  }
  f.shape(
    x + 0.184,
    0.171,
    z - 0.052,
    0.027,
    0.022,
    0.028,
    0xf7d891,
    0,
    0,
    0,
    9,
  );
  f.shape(
    x + 0.186,
    0.176,
    z - 0.056,
    0.014,
    0.015,
    0.023,
    0x231417,
    0,
    0,
    0,
    8,
  );
  for (let j = -3; j <= 2; j++) {
    const xx = x + j * 0.04;
    const h = 0.183 + 0.018 * Math.sin(0.482 + j * 0.37) - 0.0031 * j * j;
    f.filament(
      [
        [xx - 0.009, h - 0.046, z - 0.058],
        [xx + 0.006, h - 0.013, z - 0.028],
        [xx + 0.014, h, z + 0.012],
        [xx + 0.026, h - 0.027, z + 0.063],
      ],
      0.009,
      j % 2 ? 0xe8c992 : 0xca9351,
      6,
    );
  }
  lemon(f, x + 0.082, 0.069, z - 0.147, 0.067);
  lemon(f, x - 0.003, 0.072, z - 0.164, 0.062);
  for (let i = 0; i < 21; i++) {
    const u = range(-0.104, 0.076);
    const v = range(-0.047, 0.047);
    const c = pick([scallion, 0xbcbc44, 0xe9bd6a, 0x396435, 0xc13e20]);
    f.filament(
      [
        [x + u - 0.061, 0.155 + v * 0.12, z + v - 0.015],
        [x + u, 0.194 + 0.018 * Math.cos(i), z + v],
        [x + u + 0.078, 0.193 + range(-0.021, 0.032), z + v + 0.019],
      ],
      0.0047,
      c,
      6,
    );
  }
  for (let i = 0; i < 4; i++) {
    f.circlet(
      x - 0.103 + i * 0.061,
      0.205 + range(-0.006, 0.007),
      z + 0.032 * Math.sin(i),
      0.017,
      0.005,
      0xbe2c16,
      half + i * 0.238,
      0.2,
      9,
    );
  }
  for (let i = 0; i < 12; i++) {
    const a = i * 2.399;
    const u = x - 0.089 + 0.069 * Math.cos(a);
    const v = z + 0.161 + 0.024 * Math.sin(a);
    f.shape(
      u,
      0.079 + range(0, 0.017),
      v,
      0.052,
      0.017,
      0.091,
      pick([0x5e7c29, scallion, 0x3f6e16]),
      a,
      0.467,
      0,
      7,
    );
  }
}
export function copperWork(f: Furnishing) {
  f.circlet(0, 0.285, 0, 0.394, 0.011, 0xd19955, half, 0, 37);
  f.circlet(0, 0.267, 0, 0.395, 0.007, 0x6d311a, half, 0, 37);
  f.circlet(0, 0.197, 0, 0.371, 0.007, 0xd4954d, half, 0, 36);
  f.circlet(0, 0.433, 0, 0.127, 0.006, 0xc3824a, half, 0, 27);
  f.circlet(0, 0.556, 0, 0.116, 0.007, 0x773324, half, 0, 27);
  for (let i = 0; i < 18; i++) {
    const a = (i * pi) / 9;
    const q = Math.sin(a);
    const p = Math.cos(a);
    f.cuboid(q * 0.228, 0.066, p * 0.228, 0.027, 0.016, 0.005, 0x48170e, 0, a);
    f.shape(q * 0.396, 0.252, p * 0.396, 0.018, 0.018, 0.013, gold, a, 0, 0, 6);
    if (i % 3 === 0) {
      f.shape(
        q * 0.251,
        0.331,
        p * 0.251,
        0.053,
        0.036,
        0.117,
        scallion,
        a,
        0.18,
        0,
        8,
      );
      f.shape(
        q * 0.286,
        0.338,
        p * 0.286,
        0.041,
        0.036,
        0.078,
        0xbaca5c,
        a,
        -0.26,
        0,
        8,
      );
    }
  }
  for (const s of [-1, 1]) {
    f.filament(
      [
        [0.36 * s, 0.25, 0.112],
        [0.477 * s, 0.263, 0.126],
        [0.505 * s, 0.291, 0],
        [0.477 * s, 0.263, -0.126],
        [0.36 * s, 0.25, -0.112],
      ],
      0.014,
      0xc68e4f,
      12,
    );
    f.cuboid(0.502 * s, 0.288, 0, 0.041, 0.041, 0.166, 0x5b2c1c, 0.011);
  }
}
// A soft contact shadow and a broken reflection of the ceiling lamp follow
// the food around the turntable instead of sliding through the plates.
export function glassPlate() {
  const r = 1.46;
  const m = unlit(512, 512, (c, w) => {
    const k = w / (2 * r);
    c.translate(w * 0.5, w * 0.5);
    const g = c.createRadialGradient(0, 0, 14, 0, 0, w * 0.5);
    g.addColorStop(0, "#2f3936");
    g.addColorStop(0.61, "#655f4e");
    g.addColorStop(0.93, "#51605a");
    g.addColorStop(1, "#849077");
    c.fillStyle = g;
    c.fillRect(-w * 0.5, -w * 0.5, w, w);
    for (const radius of [54, 98, 103, 161, 207, 244, 248]) {
      c.lineWidth = radius === 103 ? 2.5 : 1.2;
      c.strokeStyle = radius < 200 ? "#efdb9481" : "#eff1cf71";
      c.beginPath();
      c.arc(0, 0, radius, 0, 2 * pi);
      c.stroke();
    }
    for (let i = 0; i < 31; i++) {
      const x = Math.sin(i * 0.203);
      const z = Math.cos(i * 0.203);
      haze(c, x * 142, z * 142, 29, "#f2b56742");
      c.beginPath();
      c.ellipse(x * 148, z * 148, 10.5, 2.7, -i * 0.203, 0, 2 * pi);
      c.fillStyle = "#f9ebc554";
      c.fill();
    }
    const shade = (x: number, z: number, a: number) => {
      const shadow = c.createRadialGradient(
        k * x,
        k * z,
        k * a * 0.47,
        k * x,
        k * z,
        k * a * 1.109,
      );
      shadow.addColorStop(0, "#150c0ae6");
      shadow.addColorStop(0.53, "#1108079e");
      shadow.addColorStop(1, "#15101100");
      c.fillStyle = shadow;
      c.fillRect(
        k * (x - a * 1.15),
        k * (z - a * 1.15),
        k * a * 2.3,
        k * a * 2.3,
      );
    };
    shade(0, 0, 0.436);
    for (let i = 0; i < 8; i++) {
      const a = i * pi * 0.25;
      shade(1.042 * Math.sin(a), -1.042 * Math.cos(a), i === 0 ? 0.357 : 0.275);
    }
    for (const q of [-1, 1]) {
      shade(q * 0.56, q * 0.21, 0.144);
      shade(q * 0.77, -q * 0.33, 0.135);
    }
    c.translate(-w * 0.5, -w * 0.5);
    grain(c, w, w, 21500, 0.086);
  });
  const disk = new T.Mesh(new T.CircleGeometry(r, 86), m);
  disk.rotation.x = -half;
  disk.position.y = -0.006;
  return disk;
}

// One shared finish for the whole rotating mesh. Fixed vertex colours carry
// the soft light. Only the little glints on glaze and sauce move with the eye.
export function casseroleMaterial() {
  const fleck = paint(128, 128, (c, w, h) => {
    c.fillStyle = "#818181";
    c.fillRect(0, 0, w, h);
    grain(c, w, h, 11000, 0.43);
  });
  fleck.wrapS = T.RepeatWrapping;
  fleck.wrapT = T.RepeatWrapping;
  fleck.colorSpace = T.NoColorSpace;
  const material = new T.MeshBasicMaterial({ vertexColors: true });
  material.customProgramCacheKey = () => "banquet-glaze";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.fleck = { value: fleck };
    const vary = "varying vec3 dishPosition, dishNormal, dishLocal;\n";
    shader.vertexShader =
      vary +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
    #include <begin_vertex>
    dishPosition = (modelMatrix*vec4(position,1.)).xyz;
    dishNormal = mat3(modelMatrix)*normal;
    dishLocal = position;
    `,
      );
    shader.fragmentShader = `uniform sampler2D fleck;\n${
      vary
    }${shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
    #include <color_fragment>
    vec3 nDish=normalize(dishNormal);
    vec3 vDish=normalize(cameraPosition-dishPosition);
    vec2 uvDish=dishLocal.xz+dishLocal.y*vec2(.47,.86);
    float fine=texture2D(fleck,uvDish*3.7).r;
    float mottled=texture2D(fleck,uvDish*.71).g;
    vec3 reflected=reflect(-vDish,nDish);
    vec2 ringAt=dishPosition.xz-vec2(100.,58.)+reflected.xz*(3.24-dishPosition.y)/max(.21,reflected.y);
    float ringGlow=(1.-smoothstep(.02,.23,abs(length(ringAt)-1.47)))*smoothstep(.23,.59,reflected.y);
    vec3 key=normalize(vec3(100.,3.41,58.)-dishPosition);
    float glint=pow(max(0.,dot(nDish,normalize(vDish+key))),42.);
    float rim=pow(1.-clamp(dot(vDish,nDish),0.,1.),5.);
    diffuseColor.rgb*=clamp(.743+.272*mottled+.192*fine,.71,1.22);
    diffuseColor.rgb+=vec3(1.,.77,.47)*(.172*ringGlow+.113*glint+.044*rim);
    `,
    )}`;
  };
  return material;
}
