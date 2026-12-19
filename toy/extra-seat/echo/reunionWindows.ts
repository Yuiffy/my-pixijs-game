import * as T from "three";
import { box, glow, half, pi, plane, pool, scene, tube, vec } from "./art";
import {
  bronze,
  coal,
  cord,
  dice,
  gradient,
  grain,
  haze,
  metal,
  pick,
  range,
  ring,
  spindle,
  surface,
  textPlate,
  unlit,
} from "./reunionCraft";

const banks = new Map<boolean, T.MeshBasicMaterial>();
function skyline(restaurant: boolean) {
  const known = banks.get(restaurant);
  if (known) return known;
  const backdrop = unlit(2048, 1024, (c, w, h) => {
    gradient(
      c,
      0,
      0,
      w,
      h,
      restaurant
        ? ["#070b16", "#1b2033", "#604052", "#975644", "#15262b", "#0c1620"]
        : ["#091522", "#0c2033", "#315164", "#837265", "#14363b", "#061c22"],
      true,
    );
    for (let i = 0; i < 48; i++) {
      haze(
        c,
        w * dice(),
        h * range(0.2, 0.64),
        range(62, 350),
        pick(["#babad00f", "#abfbff0e", "#11131711"]),
      );
    }
    for (let level = 0; level < 3; level++) {
      let x = -12;
      while (x < w) {
        const ww = Math.floor(range(14, 42) + level * 14);
        const y = Math.floor(range(377, 493) + level * 28);
        const height = 650 - y;
        c.fillStyle = ["#3d4855", "#2b3645", "#14212f"][level];
        c.fillRect(x, y, ww, height);
        c.fillRect(x + ww * 0.2, y - 7, ww * 0.57, 9);
        c.fillRect(x + ww * 0.44, y - 15, 2, 16);
        for (let j = y + 4; j < 650; j += 7 + level * 2) {
          for (let u = x + 4; u < x + ww - 5; u += 5 + level * 2) {
            if (dice() < 0.54) continue;
            c.fillStyle = pick([
              "#ffba7e70",
              "#83b7cc6b",
              "#ffeea48f",
              "#fccaacbc",
            ]);
            c.fillRect(u, j, 3 + level, 2.7 + level);
          }
        }
        if (dice() > 0.73) {
          c.fillStyle = pick(["#68cdf5", "#ae4969", "#f69c66"]);
          c.fillRect(x, y - 1, ww, 1);
        }
        x += ww + range(-3, 3);
      }
    }
    for (const [x, y, width] of [
      [520, 240, 93],
      [644, 314, 79],
      [977, 321, 60],
      [1167, 260, 106],
      [1414, 251, 127],
      [1567, 357, 69],
    ]) {
      gradient(c, x, y, width, 650 - y, [
        "#0f263a",
        "#182635",
        "#253147",
        "#0b1627",
      ]);
      for (let k = y + 8; k < 646; k += 7) {
        c.fillStyle = pick(["#294963", "#162738", "#394967"]);
        c.fillRect(x, k, width, 3);
        for (let u = x + 2; u <= x + width - 6; u += 9) {
          if (dice() < 0.5) continue;
          c.fillStyle = pick(["#ffd6a5", "#c7c4b7", "#6da1cb", "#26465c"]);
          c.fillRect(u, k, 7, 3);
        }
      }
      if (y < 300) {
        c.fillStyle = "#74d1f1";
        c.fillRect(x, y, 2, 650 - y);
        c.fillRect(x + width - 2, y, 2, 650 - y);
        c.fillStyle = "#15253f";
        c.fillRect(x + 12, y - 15, width - 24, 15);
        c.fillStyle = "#d684ad";
        c.fillRect(x + 12, y - 15, width - 24, 3);
        haze(c, x + width * 0.5, y, width * 0.86, "#c95f9355");
      }
    }
    // The river and a waisted observation mast locate the apartment without a caption.
    c.save();
    c.translate(814, 0);
    const mast = c.createLinearGradient(0, 205, 0, 628);
    ["#d15e78", "#63729e", "#284663", "#44738c", "#3a8477", "#455969"].forEach(
      (tone, i) => mast.addColorStop(i / 5, tone),
    );
    for (let k = 230; k < 625; k++) {
      const radius = 13 + (k - 383) * (k - 383) * 0.00038;
      c.fillStyle = mast;
      c.fillRect(-radius, k, 2 * radius, 1.12);
      for (let i = 0; i < 8; i++) {
        const a = k * 0.0141 + i * pi * 0.25;
        c.fillStyle = i % 2 === 0 ? "#efda8eaa" : "#b4c9df8e";
        c.fillRect(Math.sin(a) * radius, k, 1.37, 1.29);
        c.fillStyle = "#1f34468b";
        c.fillRect(Math.sin(-a + 0.92) * radius, k, 1.04, 1.38);
      }
      if (k % 8 === 0) {
        c.fillStyle = "#191c2aac";
        c.fillRect(-radius, k, radius * 2, 0.76);
      }
    }
    for (const y of [230, 236, 242, 249, 282, 294]) {
      c.fillStyle = y === 236 ? "#edd8c1" : "#bc6a77";
      c.fillRect(-23, y, 46, 3.03);
    }
    c.fillStyle = "#d59392";
    c.fillRect(-2, 167, 4, 69);
    c.fillStyle = "#ff5548";
    c.fillRect(-3, 164, 6, 6);
    haze(c, 0, 237, 55, "#f8488042");
    c.restore();
    gradient(c, 0, 560, w, 129, ["#0c1a2500", "#101c29b9", "#101c29"], true);
    c.fillStyle = "#16212a";
    c.fillRect(0, 654, w, 370);
    for (let i = 0; i < 92; i++) {
      const bx = dice() * w;
      const rgb = pick([
        "253,189,129",
        "134,167,204",
        "221,109,125",
        "120,198,191",
      ]);
      c.fillStyle = `rgb(${rgb})`;
      c.fillRect(bx, 644, range(3, 7), range(2, 3));
      haze(c, bx, 640, range(7, 53), `rgba(${rgb},.43)`);
      for (let j = 0; j < 51; j++) {
        c.fillStyle = `rgba(${rgb},${range(0.01, 0.27)})`;
        c.fillRect(
          bx + range(-9, 8),
          660 + dice() ** 2 * 170,
          range(1, 18),
          range(1, 2.4),
        );
      }
    }
    for (let i = 0; i < 1200; i++) {
      c.fillStyle = "#080e1318";
      c.fillRect(w * dice(), 665 + dice() * 360, range(6, 87), 1.5);
    }
    grain(c, w, h, 42000, 0.062);
  });
  backdrop.fog = false;
  banks.set(restaurant, backdrop);
  return backdrop;
}
function casement(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  ry: number,
  count: number,
) {
  const u = Math.sin(ry);
  const v = Math.cos(ry);
  for (let i = 0; i <= count; i++) {
    const offset = (i / count - 0.5) * w;
    const px = x + v * offset;
    const pz = z - u * offset;
    box(px, y, pz, 0.049, h, 0.085, 0x253437, 5, ry);
    box(
      px + u * 0.047 + v * 0.014,
      y,
      pz + v * 0.047 - u * 0.014,
      0.015,
      h,
      0.012,
      0x62716d,
      5,
      ry,
    );
  }
  for (const t of [0.48, 0.279, -0.48]) {
    box(x, y + h * t, z, w + 0.05, 0.053, 0.093, 0x293231, 5, ry);
    box(
      x + u * 0.052,
      y + h * t + 0.008,
      z + v * 0.052,
      w,
      0.014,
      0.018,
      0x667677,
      5,
      ry,
    );
  }
}
function glass(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  ry: number,
  warm: boolean,
) {
  const material = unlit(
    1024,
    384,
    (c, W, H) => {
      const green = "#95ffe24e";
      const amber = "#ffd49155";
      gradient(
        c,
        0,
        0,
        W,
        H,
        ["#9197ae4f", "#706a8205", "#12172600", "#30393506", "#17202929"],
        true,
      );
      gradient(c, 0, 0, W, H, [
        "#2e454f76",
        "#3f847903",
        "#fbc38707",
        "#37655d02",
        "#23465451",
      ]);
      for (let i = 0; i < 14; i++) {
        const cx = W * dice();
        const cy = H * dice();
        const r = range(2, 19);
        haze(c, cx, cy, r * 2.1, warm ? amber : green);
        if (i % 3 === 1) {
          c.fillStyle = warm ? "#f4aa5b1b" : "#82c3c119";
          c.fillRect(cx - r, cy, r * 2.4, r * 5.8);
        }
      }
      if (!warm) {
        for (let i = 0; i < 930; i++) {
          const cx = dice() * W;
          const cy = H * dice();
          const r = range(0.31, 1.61);
          c.fillStyle = "#41626e77";
          c.beginPath();
          c.ellipse(cx, cy, r, r * 1.34, 0.1, 0, pi * 2);
          c.fill();
          c.fillStyle = "#d4f5f6b0";
          c.beginPath();
          c.ellipse(
            cx + r * 0.32,
            cy + r * 0.23,
            r * 0.48,
            r * 0.63,
            0,
            0,
            pi * 2,
          );
          c.fill();
        }
        for (let i = 0; i < 39; i++) {
          c.fillStyle = "#bfdeff17";
          c.fillRect(W * dice(), H * dice(), 1, range(7, 102));
        }
      }
      grain(c, W, H, 8100, 0.039);
    },
    true,
  );
  return plane(material, x, y, z, w, h, ry);
}
function curtain(
  x: number,
  z: number,
  side: number,
  height: number,
  width: number,
  shade: number,
  ry = 0,
) {
  const cu = Math.cos(ry);
  const su = Math.sin(ry);
  const tie = 0.612;
  const fabric = (u: number, v: number, inset = 0) => {
    const d = Math.abs(v - tie) / (v < tie ? tie : 1 - tie);
    const spread = 0.354 + 0.674 * Math.sin(d * 1.53) ** 1.47;
    const billow = Math.sin(v * pi * 0.879);
    const local = width * spread * (u - 0.5);
    const flare =
      width * side * (0.043 + 0.367 * Math.exp(-((v - tie) ** 2) / 0.092));
    const angle =
      u * 12 * pi + Math.sin(v * 6.6 + u * 9.62) * 0.572 + 1.261 * u * u;
    const wave = Math.sin(angle) + 0.123 * Math.sin(angle * 2 + 0.281);
    const fold =
      wave * (0.054 + 0.017 * spread) + 0.037 * Math.sin(u * 4 * pi + 1.8 * v);
    const depth = fold * (0.72 + 0.28 * spread) + 0.063 * billow + inset;
    const y =
      height +
      0.076 -
      v * (height + 0.017) -
      0.024 * wave * (v + 0.16) -
      0.03 * Math.sin(u * 7.71 + v * 8) * v;
    return vec(
      x + (local + flare) * cu + depth * su,
      y,
      z - (local + flare) * su + depth * cu,
    );
  };
  const make = (u: number, v: number) => fabric(u, v);
  const cols = ry === 0 ? 66 : 44;
  const rows = ry === 0 ? 25 : 17;
  surface(cols, rows, make, shade);
  surface(cols, rows, make, shade, 5, true);
  const hem = ry === 0 ? 0x80958c : 0xb8874b;
  const bottom = Array.from({ length: 49 }, (_, i) => fabric(i / 48, 0.974, 0.005).toArray());
  cord(0.005, hem, bottom, 64);
  const outer = Array.from({ length: 21 }, (_, i) => fabric(side < 0 ? 0.994 : 0.006, i / 20, 0.004).toArray());
  cord(0.005, hem, outer, 28);
  const p = fabric(0.5, tie);
  const local = (a: number, b: number, front: number) => vec(p.x + cu * a + su * front, p.y + b, p.z - su * a + cu * front);
  const arc = (u: number, v: number) => local(
      width * 0.215 * Math.cos(u * 2 * pi),
      -0.035 * Math.sin(u * 2 * pi) - 0.058 * v,
      0.149 * Math.sin(2 * pi * u),
    );
  surface(24, 2, arc, bronze);
  surface(24, 2, arc, bronze, 5, true);
  const end = local(-0.096 * side, -0.264, 0.149);
  cord(
    0.012,
    hem,
    [
      local(-0.157 * side, -0.025, 0.099).toArray(),
      local(-0.108 * side, -0.11, 0.128).toArray(),
      end.toArray(),
    ],
    8,
  );
  spindle(end.x, end.y, end.z, 0.033, 0.035, bronze, 10);
  spindle(end.x, end.y - 0.072, end.z, 0.029, 0.109, hem, 10);
}
function fallingRain(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  count: number,
  ry: number,
) {
  const points = new Float32Array(count * 6);
  const arc = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const p = range(-w * 0.5, w * 0.5);
    const q = range(-h * 0.5, h * 0.5);
    const s = range(-2.6, 0);
    points.set([p, q, s, p - 0.017, q, s], i * 6);
    arc[i * 2 + 1] = range(0.079, 0.198);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(points, 3));
  geo.setAttribute("arc", new T.BufferAttribute(arc, 1));
  const phase = { value: 0 };
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { phase, H: { value: h } },
    vertexShader: `
    uniform float phase;
    uniform float H;
    attribute float arc;
    varying float alpha;
    void main(){
      vec3 p=position;
      float a=phase*(6.2-position.z);
      p.y=mod(p.y-a+H*.5,H)-H*.5+arc;
      p.x+=.09*sin(phase+position.z*.6)-.09*p.y;
      alpha=.081+.027*position.z;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `
    varying float alpha;
    void main(){
      gl_FragColor=vec4(.50,.70,.81,alpha);
      #include <colorspace_fragment>
    }`,
  });
  const mesh = new T.LineSegments(geo, material);
  mesh.position.set(x, y, z);
  mesh.rotation.y = ry;
  scene.add(mesh);
  return (t: number) => {
    phase.value = t;
  };
}
// One continuous skyline remains visible through oblique sightlines, even
// as the room behind the viewer is culled.
export function streetBackdrop() {
  const city = skyline(false);
  plane(city, 100, 3.28, -22.19, 59, 27.7);
  for (const s of [-1, 1]) {
    plane(city, 100 + s * 18, 2, -9.63, 36, 27, -s * half);
  }
  plane(city, 118.85, 3.3, 20.2, 46, 23, -half);
  plane(skyline(true), 118.02, 3.63, 58.7, 49, 24.7, -half);
}
export function apartmentWindows() {
  for (const s of [-1, 1]) {
    // Adjacent buildings have projecting balconies and lit curtains, not a flat facade.
    const bx = 100 + s * 6.23;
    box(bx, 1.5, -9.51, 7.56, 13, 0.81, 0x637574, 1);
    for (let i = -1; i <= 1; i++) {
      const y = 1.52 + i * 3.03;
      box(bx, y - 0.975, -8.68, 7.9, 0.154, 0.96, 0x576468, 1);
      for (let j = -1; j <= 1; j++) {
        const xx = bx + j * 2.459;
        const shade = pick([
          0xfbc27d, 0xebb27c, 0x355263, 0x183336, 0x1e2a35, 0x697e87, 0x66c2c3,
        ]);
        const curtainMap = unlit(128, 128, (c, w, h) => {
          c.fillStyle = `#${shade.toString(16)}`;
          c.fillRect(0, 0, w, h);
          gradient(
            c,
            0,
            0,
            w,
            h,
            ["#181d26c0", "#dcece536", "#292b260b", "#04091da9"],
            true,
          );
          for (let k = 0; k < 21; k++) {
            c.fillStyle = "#152f400f";
            c.fillRect(range(0, 123), 0, range(1, 7), 128);
          }
          if (dice() > 0.63) {
            c.fillStyle = "#12191c89";
            c.beginPath();
            c.arc(73, 86, 10, 0, pi * 2);
            c.fill();
            c.fillRect(58, 94, 30, 35);
          }
        });
        plane(curtainMap, xx, y, -9.046, 1.827, 1.714, 0);
        for (const dx of [-0.908, 0, 0.908]) {
          box(xx + dx, y, -8.991, 0.041, 1.748, 0.08, coal);
        }
        for (const dy of [-0.858, 0.435, 0.858]) {
          box(xx, y + dy, -8.989, 1.89, 0.049, 0.077, coal);
        }
      }
      tube(
        bx - 3.9,
        y + 0.042,
        -8.195,
        bx + 3.9,
        y + 0.042,
        -8.195,
        0.036,
        metal,
      );
      for (let j = 0; j < 22; j++) {
        box(bx - 3.85 + j * 0.359, y - 0.469, -8.19, 0.025, 0.971, 0.025, coal);
      }
    }
    for (const j of [-1, 1]) {
      tube(
        bx + j * 3.562,
        -4,
        -8.983,
        bx + j * 3.562,
        7.5,
        -8.983,
        0.053,
        metal,
      );
    }
    const acx = bx - s * 2.35;
    box(acx, 1.079, -8.55, 1.037, 0.596, 0.463, 0xb7b8a7);
    tube(
      acx - s * 0.105,
      1.074,
      -8.335,
      acx - s * 0.105,
      1.074,
      -8.304,
      0.254,
      coal,
    );
    for (let k = 1; k < 6; k++) {
      ring(acx - s * 0.105, 1.074, -8.293, k * 0.047, 0.005, metal, 0, 0, 24);
    }
    for (let k = 0; k < 4; k++) {
      box(
        acx - s * 0.105,
        1.074,
        -8.282,
        0.009,
        0.512,
        0.012,
        metal,
        5,
        0,
        k * pi * 0.25,
      );
    }
    cord(0.029, metal, [
      [acx + s * 0.5, 1.23, -8.57],
      [acx + s * 0.65, 1.33, -8.65],
      [acx + s * 0.75, 1.28, -8.87],
      [acx + s * 0.72, 0.62, -8.96],
    ]);
    pool(acx, 2.59, -7.8, 0x8dbcc2, 2.13, 4.8);
  }
  for (let k = 0; k < 4; k++) {
    cord(
      0.007,
      0x0f181e,
      [
        [92, 3.45 + k * 0.05, -6],
        [100, 2.144 + k * 0.11, -6.4],
        [110, 3.176 + k * 0.135, -6.67],
      ],
      22,
    );
  }
  cord(
    0.009,
    0x111417,
    [
      [95, 0.32, -5.4],
      [98, 1.18, -5.47],
      [103, 2.611, -5.59],
      [106, 3.35, -5.88],
    ],
    8,
  );
  box(97.193, 1.597, -7.982, 0.756, 3.6, 0.18, 0x66332b);
  const red = textPlate(
    97.193,
    1.597,
    -7.868,
    0.638,
    3.43,
    0,
    "",
    "#ffedb4",
    "#661f23",
  );
  red.material = unlit(224, 1024, (c, w, h) => {
    gradient(c, 0, 0, w, h, ["#421822", "#a54335", "#861b27", "#521526"]);
    c.lineWidth = 5;
    c.strokeStyle = "#fb8661";
    c.strokeRect(12, 12, w - 24, h - 24);
    c.font = "bold 153px SimSun";
    c.fillStyle = "#ffe8a5";
    c.textAlign = "center";
    c.textBaseline = "middle";
    Array.from("单间出租").forEach((ch, i) => c.fillText(ch, w * 0.5, i * 230 + 154));
    grain(c, w, h, 19000, 0.14);
  });
  glow(97.181, 1.563, -7.632, 0xff332c, 2.15, 5.47, 0.44);
  glow(99.986, 1.287, -12.144, 0x80d9ed, 6.47, 3.66, 0.13);
  pool(97.15, 1.82, -6.13, 0xd55531, 3.565, 3.48);
  casement(100, 1.699, -3.738, 5.875, 1.921, 0, 5);
  glass(100, 1.7, -3.789, 5.827, 1.81, 0, false);
  for (const t of [-1, 1]) {
    curtain(100 + 2.724 * t, -3.342, t, 2.741, 1.18, 0x567672);
    tube(
      100 + 2.102 * t,
      0.808,
      -3.64,
      100 + 2.102 * t,
      2.576,
      -3.64,
      0.011,
      0x303638,
    );
  }
  tube(96.523, 2.799, -3.349, 103.477, 2.799, -3.349, 0.034, bronze);
  for (const x of [96.523, 103.477]) {
    tube(x, 2.799, -3.401, x, 2.799, -3.286, 0.064, bronze);
  }
  return fallingRain(100, 1.588, -4.023, 9, 7.2, 1478, 0);
}
export function liftView() {
  casement(103.82, 1.736, 20.206, 6.324, 1.727, -half, 5);
  glass(103.873, 1.746, 20.213, 6.318, 1.681, -half, false);
  for (const y of [1.149, 1.78, 2.35]) {
    tube(103.702, y, 17.1, 103.702, y, 23.3, 0.019, coal);
  }
  return fallingRain(104.03, 1.74, 20.2, 8.7, 6.2, 1212, -half);
}
function firework(
  x: number,
  y: number,
  z: number,
  tint: number,
  speed: number,
  offset: number,
) {
  const count = 79;
  const positions: number[] = [];
  const speeds: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = 2.399963 * i;
    const q = (i / (count - 1)) * 2 - 1;
    const r = Math.sqrt(1 - q * q);
    for (let j = 0; j < 5; j++) {
      for (const k of [j, j + 1]) {
        positions.push(Math.sin(a) * r, q, Math.cos(a) * r);
        speeds.push(2.5 + 0.41 * Math.sin(i * 43.1), k * 0.066, i);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("speed", new T.Float32BufferAttribute(speeds, 3));
  const time = { value: 0 };
  const material = new T.ShaderMaterial({
    uniforms: { time, tint: { value: new T.Color(tint) } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
   uniform float time;
   attribute vec3 speed;
   varying float opacity;
   void main(){
     float d=clamp(time-speed.y,0.,2.);
     vec3 p=position*speed.x*(1.-exp(-1.4*d));
     p.y-=d*d*.71;
     p.z+=d*.36;
     opacity=smoothstep(.0,.09,time)*(1.-smoothstep(.47,2.,time))*(1.-speed.y*2.9)*(.59+.41*sin(d*14.+speed.z));
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
    fragmentShader: `
   uniform vec3 tint;
   varying float opacity;
   void main(){
     gl_FragColor=vec4(tint,opacity);
     #include <colorspace_fragment>
   }`,
  });
  const sparks = new T.LineSegments(geometry, material);
  sparks.position.set(x, y, z);
  scene.add(sparks);
  geometry.boundingSphere = new T.Sphere(new T.Vector3(), 6.3);
  const flash = glow(x, y, z, tint, 5.2, 5.2, 0.0);
  return (t: number) => {
    const now = (t + offset) % speed;
    time.value = now;
    sparks.visible = now < 2;
    flash.material.opacity = 0.581 * Math.exp(-now * 5.3);
    flash.visible = now < 0.94;
  };
}
export function dinnerView() {
  const sparks = [
    firework(114.3, 2.853, 55, 0xffae65, 5.37, 0.32),
    firework(114.65, 3.714, 61.4, 0xff624b, 6.73, 4.39),
    firework(115.8, 2.434, 64, 0x6ceae5, 6.73, 3.66),
    firework(113.92, 2.58, 58.9, 0xffcd8b, 7.1, 5.23),
  ];
  for (const [z, w] of [
    [54.563, 4.09],
    [58.631, 2.982],
    [62.741, 4.17],
  ]) {
    casement(108.991, 2.28, z, w, 2.969, -half, 2);
    glass(109.038, 2.268, z, w, 2.921, -half, true);
    box(108.877, 0.864, z, 0.388, 0.094, w + 0.11, 0xb98d65, 1);
    box(108.826, 0.816, z, 0.214, 0.042, w + 0.1, bronze);
    for (const s of [-1, 1]) {
      curtain(
        108.683,
        z + (w * 0.5 - 0.108) * s,
        s,
        3.81,
        w * 0.183,
        0x8b3128,
        -half,
      );
    }
  }
  for (const z of [52.37, 56.907, 60.35, 64.84]) {
    box(108.693, 2.32, z, 0.109, 2.849, 0.114, bronze);
  }
  box(108.684, 3.872, 58.71, 0.37, 0.354, 12.71, 0x581c18, 2);
  for (const s of [-1, 1]) {
    box(108.49, 3.875 + s * 0.101, 58.71, 0.032, 0.017, 12.71, bronze);
  }
  return (t: number) => {
    for (const f of sparks) f(t);
  };
}
// Beyond the second opening the same jambs look out onto a distant, wet
// terrace. Sample by view direction: it has depth even immediately at the
// threshold, and the banquet room behind it never peeks through the edges.
export function rainPortal() {
  const backdrop = skyline(false);
  const view = unlit(1536, 1024, (c, w, h) => {
    c.drawImage(backdrop.map!.image as HTMLCanvasElement, 0, -176, w, 1136);
    gradient(
      c,
      0,
      0,
      w,
      h,
      ["#04172fdc", "#07233c3b", "#06404824", "#061725b8"],
      true,
    );
    const ground = 616;
    gradient(
      c,
      0,
      ground,
      w,
      h - ground,
      ["#133544", "#122a39", "#081627"],
      true,
    );
    for (let i = 0; i < 2420; i++) {
      const x = dice() * w;
      const y = ground + dice() * (h - ground);
      const v = (y - ground) / (h - ground);
      c.fillStyle = pick(["#bac3cc0c", "#1cbdb515", "#c49b7616", "#030d1c21"]);
      c.fillRect(x, y, range(1, 28) + v * 21, range(0.54, 1.38));
    }
    for (let i = -7; i <= 7; i++) {
      const px = w * 0.5 + i * 96;
      const color = pick([
        "74,160,177",
        "197,156,106",
        "118,182,217",
        "66,189,189",
      ]);
      haze(c, px, ground + 11, 112, `rgba(${color},.18)`);
      for (let j = 0; j < 49; j++) {
        c.fillStyle = `rgba(${color},${range(0.05, 0.24)})`;
        c.fillRect(
          px + range(-36, 24),
          ground + range(2, 179),
          range(3, 48),
          range(1, 3),
        );
      }
    }
    // Balcony glazing, handrails and two towers on the far bank.
    for (let i = 0; i < 16; i++) {
      const x = i * 106;
      c.fillStyle = "#0d222a";
      c.fillRect(x, 542, 5, 86);
      c.fillStyle = "#548580";
      c.fillRect(x, 542, 1, 82);
    }
    c.fillStyle = "#102530";
    c.fillRect(0, 542, w, 6);
    c.fillStyle = "#5c9798";
    c.fillRect(0, 541, w, 2);
    for (const side of [-1, 1]) {
      const px = 768 + side * 243;
      c.fillStyle = "#081a20";
      c.fillRect(px, 113, 31, 628);
      c.fillStyle = "#467379";
      c.fillRect(px + 12 - side * 12, 139, 3, 571);
      for (const offset of [0, 56]) {
        c.fillStyle = "#0b2027";
        c.fillRect(px + side * offset, 642, 67, 93);
        for (let i = 0; i < 28; i++) {
          const tx = px + side * offset + range(-33, 82);
          const ty = range(541, 641);
          c.beginPath();
          c.moveTo(px + side * offset + 28, 650);
          c.quadraticCurveTo(tx - 18, ty + 24, tx, ty);
          c.quadraticCurveTo(tx + 23, ty + 44, px + side * offset + 28, 650);
          c.fillStyle = pick(["#183739", "#2f5545", "#0d2b29", "#134244"]);
          c.fill();
        }
      }
    }
    c.fillStyle = "#0e1d23";
    c.fillRect(0, 0, w, 234);
    c.fillStyle = "#31545a";
    c.fillRect(0, 231, w, 5);
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.moveTo(0, 187 + k * 23);
      c.quadraticCurveTo(697, 327 + 77 * k, 1536, 202 + k * 23);
      c.strokeStyle = "#0e2126";
      c.lineWidth = 3;
      c.stroke();
    }
    for (let j = 0; j <= 42; j++) {
      const t = j / 42;
      const x = t * w;
      const y = 235 + 41 * t + 111 * 4 * t * (1 - t);
      haze(c, x, y, range(13, 39), "#ffa45b68");
      c.fillStyle = "#ffebbe";
      c.beginPath();
      c.arc(x, y, range(2.8, 5.4), 0, pi * 2);
      c.fill();
    }
    c.fillStyle = "#182e31";
    c.fillRect(611, 282, 315, 122);
    c.strokeStyle = "#96cabb";
    c.lineWidth = 2;
    c.strokeRect(616, 287, 305, 112);
    haze(c, 765, 348, 143, "#238f9857");
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "600 49px SimSun,serif";
    c.fillStyle = "#d8fff2";
    c.fillText("汀 岸 里", 769, 330);
    c.font = "600 19px Microsoft YaHei, sans-serif";
    c.fillStyle = "#a0d5c6";
    c.fillText("3 F     ·     空 中 花 园", 769, 376);
    grain(c, w, h, 52000, 0.082);
  });
  const t = { value: 0 };
  const mat = new T.ShaderMaterial({
    uniforms: { sky: { value: view.map }, t },
    vertexShader: `
    varying vec3 at;
    varying vec2 p;
    void main(){
      at=(modelMatrix*vec4(position,1.)).xyz;p=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }
   `,
    fragmentShader: `
    varying vec3 at;varying vec2 p;
    uniform float t;uniform sampler2D sky;
    float rain(vec2 uv,float k){
      vec2 q=uv*vec2(k,2.8);
      q.x+=uv.y*3.5;
      float id=fract(sin(floor(q.x)*43.51)*187.712);
      float edge=abs(fract(q.x)-.5);
      float y=abs(fract(q.y+t*(1.1+id)+id*14.)-.5);
      return (1.-smoothstep(.0,.076,edge))*(1.-smoothstep(.0,.109,y))*id;
    }
    void main(){
      vec3 d=normalize(at-cameraPosition);
      vec2 v=vec2(.5-d.x*.504,.5+d.y*.612);
      v+=vec2(.026*(100.-cameraPosition.x),.024*(cameraPosition.y-1.56));
      float ripple=sin(t*1.24+v.y*186.)*sin(v.x*144.+v.y*1.31+t*1.23)*.0017;
      v.x+=ripple*(1.-smoothstep(.11,.43,v.y));
      vec3 c=texture2D(sky,v).rgb;
      c+=vec3(.16,.29,.31)*(rain(p,126.)+.52*rain(p,181.));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }
   `,
  });
  const beyond = plane(mat, 100, 1.518, 46.291, 4.336, 3.178, pi);
  const drops = glass(100, 1.512, 46.266, 4.336, 3.178, pi, false);
  const spill = glow(100, 2.332, 46.013, 0x5ac8db, 2.922, 1.282, 0.331);
  const sill = plane(
    new T.MeshBasicMaterial({ color: 0x1a2d34 }),
    100,
    0.009,
    46.163,
    4.342,
    0.333,
    0,
    0,
    -half,
  );
  const outside = [beyond, drops, spill, sill];
  for (const face of outside) face.visible = false;
  return (clock: number, second: boolean) => {
    for (const face of outside) face.visible = second;
    t.value = clock;
  };
}
