import { finishScan } from "./materials"
import * as T from "three";

type Art = (ctx: CanvasRenderingContext2D) => void;
const half = Math.PI / 2;
function paint(draw: Art) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  draw(c.getContext("2d")!);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function buildNursery() {
  const scene = new T.Scene();
  scene.background = new T.Color(0x101818);
  scene.fog = new T.FogExp2(0x152022, 0.076);
  let seed = 1995;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const solid = (color: number, roughness = 0.72, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const lit = (color: number) => new T.MeshBasicMaterial({ color });
  const unit = new T.BoxGeometry();
  const flat = new T.PlaneGeometry();
  const ball = new T.SphereGeometry(0.5, 20, 16);
  const tube = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  function shape(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    g: T.BufferGeometry = unit,
  ) {
    const o = new T.Mesh(g, m);
    o.scale.set(w, h, d);
    o.position.set(x, y, z);
    o.castShadow = g !== flat;
    o.receiveShadow = true;
    scene.add(o);
    return o;
  }
  function card(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle = 0,
  ) {
    const p = shape(m, x, y, z, w, h, 1, flat);
    p.rotation.y = angle;
    return p;
  }
  function label(
    words: string[],
    bg = "#eee1c0",
    ink = "#28170e",
    stamp = false,
  ) {
    const map = paint((c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, 1024, 512);
      c.strokeStyle = ink;
      c.lineWidth = 4;
      c.strokeRect(17, 17, 990, 478);
      c.fillStyle = ink;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = `bold ${Math.floor(350 / words.length)}px KaiTi,serif`;
      words.forEach((line, i) => c.fillText(line, 512, ((i + 0.5) * 512) / words.length, 935),);
      if (stamp) {
        c.translate(823, 383);
        c.rotate(-0.31);
        c.strokeStyle = "#a81c15aa";
        c.fillStyle = c.strokeStyle;
        c.lineWidth = 9;
        c.beginPath();
        c.arc(0, 0, 91, 0, 2 * Math.PI);
        c.stroke();
        c.font = "bold 55px SimSun";
        c.fillText("存档", 0, 4);
      }
      for (let i = 0; i < 9000; i++) {
        c.fillStyle = "#52240f18";
        c.fillRect(random() * 1024, random() * 512, random() * 6, random() * 4);
      }
    });
    return new T.MeshStandardMaterial({ map, roughness: 0.89 });
  }
  function worn(base: string, kind: string) {
    const map = paint((c) => {
      c.fillStyle = base;
      c.fillRect(0, 0, 1024, 512);
      if (kind === "wall") {
        c.fillStyle = "#437670";
        c.fillRect(0, 307, 1024, 210);
        c.fillStyle = "#244642";
        c.fillRect(0, 299, 1024, 8);
        for (let i = 0; i < 150; i++) {
          const x = random() * 1024;
          const y = random() * 110;
          c.fillStyle = "#301f1024";
          c.fillRect(x, 0, random() * 6, y);
        }
      }
      for (let i = 0; i < 550; i++) {
        const x = random() * 1024;
        const y = random() * 512;
        const r = 3 + random() * 49;
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, "#2d180f26");
        g.addColorStop(1, "#1e110900");
        c.fillStyle = g;
        c.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      for (let i = 0; i < 36000; i++) {
        c.fillStyle = random() < 0.48 ? "#23150224" : "#ffffff21";
        c.fillRect(
          random() * 1024,
          random() * 512,
          kind === "oak" ? random() * 83 : 3,
          random() * 3,
        );
      }
      if (kind === "wall") {
        for (let i = 0; i < 100; i++) {
          const x = random() * 1024;
          const y = i < 75 ? random() * 200 + 307 : random() * 302;
          for (let j = 0; j < 44; j++) {
            c.fillStyle = j % 3 ? "#b4a68a95" : "#72634d6b";
            c.fillRect(
              x + random() ** 3 * 23,
              y + random() ** 3 * 19,
              random() * 5,
              random() * 6,
            );
          }
        }
      }
      if (kind === "floor") {
        for (let x = 0; x < 1024; x += 64) for (let y = 0; y < 512; y += 32) {
            c.strokeStyle = "#423926";
            c.lineWidth = 0.9;
            c.strokeRect(x, y, 64, 32);
            c.fillStyle = random() < 0.5 ? "#62544414" : "#d8d09017";
            c.fillRect(x, y, 64, 32);
          }
      }
      const shade = c.createLinearGradient(0, 0, 0, 512);
      shade.addColorStop(0, "#120d07a0");
      shade.addColorStop(0.21, "#18120b00");
      shade.addColorStop(0.78, "#140b0500");
      shade.addColorStop(1, "#0f0705b0");
      c.fillStyle = shade;
      c.fillRect(0, 0, 1024, 512);
    });
    return new T.MeshStandardMaterial({
      map,
      bumpMap: map,
      bumpScale: 0.009,
      roughness: kind === "floor" ? 0.42 : 0.84,
    });
  }
  const wall = worn("#d6ccb1", "wall");
  const oak = worn("#985432", "oak");
  const floor = worn("#969279", "floor");
  finishScan(oak, 0)
 finishScan(wall, 1, 3, 2)
 finishScan(floor, 2, 4, 4)
 const iron = solid(0x394541, 0.52, 0.35);
  const brass = solid(0xb48341, 0.4, 0.62);
  const dark = solid(0x1f1c17);
  const ivory = solid(0xcebea1);
  const bed = solid(0x87998d);
  const crimson = solid(0x772019);
  card(floor, 0, 0, 0, 8, 8).rotation.x = -half;
  card(wall, 0, 3.35, 0, 8, 8).rotation.x = half;
  for (let i = 0; i < 4; i++) {
    const a = i * half;
    const x = -Math.sin(a);
    const z = -Math.cos(a);
    card(wall, x * 4, 1.675, z * 4, 8, 3.35, a);
    for (const y of [0.09, 3.24]) shape(iron, x * 3.95, y, z * 3.95, 8, 0.14, 0.09).rotation.y = a;
  }
  const shade = new T.MeshBasicMaterial({
    map: paint((c) => {
      c.scale(2, 1);
      const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
      g.addColorStop(0, "#060304ee");
      g.addColorStop(0.53, "#060304a5");
      g.addColorStop(1, "#06030400");
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 512);
    }),
    transparent: true,
    depthWrite: false,
  });
  function shadow(x: number, z: number, w: number, h: number) {
    card(shade, x, 0.01, z, w, h).rotation.x = -half;
  }
  function point(
    x: number,
    y: number,
    z: number,
    tint: number,
    power: number,
    reach: number,
  ) {
    const l = new T.PointLight(tint, power, reach);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  }
  scene.add(new T.HemisphereLight(0xaecade, 0x613c31, 0.48));
  const ceiling = point(-0.6, 2.89, 0.3, 0xffd997, 9, 8);
  ceiling.castShadow = true;
  ceiling.shadow.mapSize.set(1024, 1024);
  ceiling.shadow.bias = -0.0004;
  ceiling.shadow.normalBias = 0.015;
  ceiling.shadow.needsUpdate = true;
  const lamp = lit(0xffeec7);
  shape(iron, -0.6, 3.1, 0.3, 1.58, 0.14, 0.37);
  for (const z of [0.22, 0.38]) shape(lamp, -0.6, 2.998, z, 0.057, 1.38, 0.057, tube).rotation.z = half;
  for (const x of [-1.23, 0.03]) shape(iron, x, 3.23, 0.3, 0.023, 0.24, 0.023, tube);
  // The same steel cots run along the windows, even where the wall is blank.
  const crib = (x: number, z: number) => {
    shadow(x, z, 3.55, 1.8);
    shape(iron, x, 0.58, z, 2.12, 0.12, 0.95);
    shape(bed, x, 0.715, z, 2.07, 0.16, 0.91);
    shape(ivory, x + 0.69, 0.835, z, 0.55, 0.14, 0.67, ball);
    for (const end of [-1, 1]) {
      const edge = x + 1.032 * end;
      for (const side of [-1, 1]) {
        const corner = z + side * 0.45;
        shape(iron, edge, 0.66, corner, 0.05, 1.29, 0.05, tube);
        shape(brass, edge, 1.33, corner, 0.075, 0.082, 0.075, ball);
        shape(iron, edge, 0.071, corner, 0.096, 0.12, 0.096, ball);
      }
      for (let i = -3; i <= 3; i++) shape(iron, edge, 0.963, z + i * 0.115, 0.021, 0.606, 0.021, tube);
      shape(iron, edge, 1.26, z, 0.052, 0.052, 0.94);
    }
  };
  for (let i = -1; i <= 1; i++) crib(2.54, i * 2.16);
  const tag = label(
    ["出 生 医 学 证 明", "周 宁    一九九五年", "母  周桂兰"],
    "#e2d9a9",
    "#224437",
    true,
  );
  const cert = card(tag, 1.418, 1.034, 0.03, 0.63, 0.45, -half);
  cert.rotation.order = "YXZ";
  cert.rotation.x = -0.16;
  shape(brass, 1.38, 1.246, 0.03, 0.144, 0.045, 0.072);
  // Infant blankets, one rising very slowly.
  const blanket = shape(crimson, 2.39, 0.834, 0.019, 1.15, 0.19, 0.71, ball);
  for (const z of [-2.16, 2.16]) shape(bed, 2.31, 0.82, z, 0.86, 0.16, 0.73);
  const moon = lit(0x537d89);
  shape(moon, 3.95, 2.05, 0, 0.04, 1.76, 5.46);
  for (let i = -6; i <= 6; i++) shape(iron, 3.865, 2.05, i * 0.454, 0.11, 1.83, 0.036);
  for (const y of [1.16, 2.36, 2.94]) shape(iron, 3.88, y, 0, 0.18, 0.063, 5.57);
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) {
      shape(
        bed,
        3.69 + 0.043 * Math.sin(i * 2),
        1.92,
        s * (2.36 + 0.067 * i),
        0.15,
        2.14,
        0.11,
        tube,
      );
    }
  point(3.36, 2, 0.36, 0x7fd5f9, 6.3, 6);
  // Station with duty roster and thermos.
  function desk(z: number) {
    shadow(-2.16, z, 3.64, 2.72);
    shape(oak, -2.2, 0.837, z, 2.18, 0.1, 1.24);
    for (const x of [-3.1, -1.25]) for (const s of [-1, 1]) shape(oak, x, 0.413, z + 0.51 * s, 0.09, 0.83, 0.09);
    shape(oak, -2.28, 0.681, z, 1.97, 0.23, 1.13);
    shape(brass, -1.283, 0.692, z, 0.066, 0.044, 0.19);
  }
  desk(1.6);
  desk(-1.6);
  shape(oak, -1.53, 1.29, 1.6, 0.079, 0.8, 1.08);
  card(
    label(
      [
        "夜 班 值 班 表",
        "一月廿七  周桂兰",
        "一月廿八  周桂兰",
        "一月廿九  周桂兰",
        "三十   周桂兰",
      ],
      "#e0ce97",
      "#48210e",
      true,
    ),
    -1.48,
    1.29,
    1.6,
    0.985,
    0.72,
    half,
  );
  shape(brass, -1.469, 1.64, 1.6, 0.038, 0.09, 0.21);
  shape(crimson, -2.49, 1.197, 1.94, 0.208, 0.62, 0.208, tube);
  shape(ivory, -2.49, 1.56, 1.94, 0.159, 0.124, 0.159, tube);
  const file = label(["市工人文化宫", "夜校报名须知"], "#c5b699", "#732312");
  card(file, -2.45, 0.895, 1.36, 0.59, 0.43).rotation.x = -half;
  for (let i = -2; i <= 2; i++) {
    shape(oak, -3.66, 1.23, i * 0.64, 0.57, 2.46, 0.62);
    for (let k = 0; k < 4; k++) {
      shape(iron, -3.362, 0.34 + k * 0.59, i * 0.64, 0.045, 0.54, 0.55);
      shape(brass, -3.314, 0.34 + k * 0.59, i * 0.64, 0.07, 0.034, 0.162);
    }
  }
  // Compact cassette deck and moving reels
  shape(dark, -1.64, 1.11, -1.6, 0.635, 0.445, 1.043);
  shape(iron, -1.311, 1.11, -1.6, 0.036, 0.41, 1);
  for (const s of [-1, 1]) {
    const z = -1.6 + s * 0.324;
    shape(dark, -1.28, 1.106, z, 0.308, 0.02, 0.308, tube).rotation.z = half;
    for (let i = -6; i <= 6; i++) shape(iron, -1.264, 1.106 + i * 0.021, z, 0.014, 0.006, 0.262);
  }
  shape(dark, -1.284, 1.084, -1.6, 0.048, 0.197, 0.327);
  const reels = [-1, 1].map((s) => {
    const z = -1.6 + 0.068 * s;
    shape(ivory, -1.255, 1.09, z, 0.086, 0.02, 0.086, tube).rotation.z = half;
    return shape(dark, -1.241, 1.09, z, 0.017, 0.065, 0.02);
  });
  const rec = lit(0xff2908);
  shape(rec, -1.273, 1.264, -1.51, 0.022, 0.022, 0.022, ball);
  for (let i = 0; i < 6; i++) shape(
      i ? ivory : crimson,
      -1.43,
      1.353,
      -1.77 + i * 0.068,
      0.128,
      0.053,
      0.054,
    );
  card(
    label(["九五年  春"], "#e8dbbc"),
    -1.276,
    1.237,
    -1.63,
    0.17,
    0.054,
    half,
  );
  for (const s of [-1, 1]) shape(iron, -1.78, 1.453, -1.6 + s * 0.38, 0.046, 0.24, 0.042);
  shape(dark, -1.78, 1.572, -1.6, 0.074, 0.064, 0.789);
  // Exit and old enamel sign
  shape(iron, 0, 1.284, -3.93, 1.66, 2.568, 0.12);
  shape(oak, 0, 1.22, -3.84, 1.44, 2.44, 0.092);
  shape(iron, 0, 1.776, -3.782, 1.002, 0.58, 0.059);
  const pane = lit(0x231511);
  shape(pane, 0, 1.776, -3.745, 0.945, 0.523, 0.018);
  for (let i = -3; i <= 3; i++) shape(iron, 0.123 * i, 1.775, -3.69, 0.015, 0.538, 0.021);
  shape(brass, 0.564, 1.03, -3.712, 0.11, 0.11, 0.11, ball);
  card(label(["厨 房"], "#194936", "#f2f1d3"), 0, 2.79, -3.91, 0.83, 0.307);
  card(
    label(["食堂重地", "闲人免进"], "#cfc89f", "#9f140f"),
    -0.23,
    1.165,
    -3.765,
    0.446,
    0.357,
  );
  card(
    label(["市纺织二厂托儿所"], "#812010", "#eed3a7"),
    0,
    2.238,
    3.921,
    3.43,
    0.565,
    Math.PI,
  );
  for (let i = -3; i <= 3; i++) {
    shape(oak, i * 0.67, 0.636, 3.776, 0.649, 1.24, 0.432);
    shape(brass, i * 0.67, 0.921, 3.537, 0.06, 0.056, 0.062, ball);
  }
  const leak = point(0, 1.745, -3.4, 0xff3610, 0.92, 5);
  const focus = point(-1.043, 1.58, 1.6, 0xffcd80, 0.58, 2.5);
  const mote = new T.BufferGeometry();
  mote.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 600 }, () => [
        (random() - 0.5) * 7.4,
        random() * 3.1,
        (random() - 0.5) * 7.5,
      ]).flat(),
      3,
    ),
  );
  const dust = new T.Points(
    mote,
    new T.PointsMaterial({
      color: 0xffead3,
      size: 0.007,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    }),
  );
  scene.add(dust);
  const outline = paint((c) => {
    c.filter = "blur(16px)";
    c.fillStyle = "#0d0301";
    c.beginPath();
    c.ellipse(512, 244, 142, 209, -0.18, 0, 2 * Math.PI);
    c.ellipse(523, 580, 311, 200, 0.03, 0, 2 * Math.PI);
    c.fill();
    c.fillRect(415, 204, 203, 276);
    for (let i = 0; i < 45; i++) {
      const x = 380 + random() * 265;
      c.fillRect(x, 169, random() * 8, 313 * random());
    }
  });
  const silhouette = card(
    new T.MeshBasicMaterial({
      map: outline,
      transparent: true,
      depthWrite: false,
    }),
    0,
    1.776,
    -3.733,
    0.945,
    0.523,
  );
  function tick(t: number, step: number) {
    const dim = Math.sin(t * 3.16) > 0.982 && step > 0;
    ceiling.intensity = (step >= 3 ? 2.3 : 9.5) * (dim ? 0.22 : 1);
    lamp.color.setHex(dim ? 0x60473d : 0xffeec7);
    dust.position.y = 0.12 * Math.sin(t * 0.37);
    dust.rotation.y = 0.07 * Math.sin(t * 0.24);
    const phase = t * 1.74;
    if (step === 0) focus.position.set(-0.94, 1.56, 1.67);
    else if (step === 1) focus.position.set(1.172, 1.49, 0.09);
    else if (step === 2) focus.position.set(-0.87, 1.41, -1.54);
    else focus.position.set(0, 2.36, -3.13);
    focus.intensity = 0.68 + 0.17 * Math.cos(t * 2.3);
    blanket.scale.y = step === 1 ? 0.214 + 0.054 * Math.sin(phase) : 0.155;
    for (const r of reels) r.rotation.x = step >= 2 ? t * 4 : 0;
    leak.intensity = step >= 3 ? 4.7 + 0.3 * Math.sin(t * 6) : 0.89;
    pane.color.setHex(step >= 3 ? 0xff521e : 0x301e18);
    silhouette.visible = step >= 3;
    outline.offset.x = Math.sin(t * 0.83) * 0.59;
  }
  function valid(x: number, z: number) {
    return (
      Math.abs(x) < 3.28 &&
      z > -3.39 &&
      z < 3.18 &&
      !(x < -0.86 && Math.abs(Math.abs(z) - 1.6) < 0.89) &&
      !(x > 1.02 && Math.abs(z - 2.16 * Math.round(z / 2.16)) < 0.78)
    );
  }
  return { scene, valid, tick };
}
