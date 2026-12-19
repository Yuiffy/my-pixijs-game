import * as T from "three";
import { finishScan } from "./materials";

const quarter = Math.PI / 2;
function paint(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// The estate's repeated floor plan becomes a single lit façade at dusk.
function elevation(alarm: boolean, row: number) {
  let seed = 963 + row * 321;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  return paint(768, 2048, (c) => {
    c.fillStyle = alarm ? "#301817" : "#817371";
    c.fillRect(0, 0, 768, 2048);
    for (let i = 0; i < 8; i++) {
      const x = i * 96;
      c.fillStyle = i % 4 === 1 ? "#130c122b" : "#efc2a51c";
      c.fillRect(x, 0, 96, 2048);
      for (let j = 0; j < 32; j++) {
        const y = j * 64;
        const on = alarm || random() < 0.17;
        c.fillStyle = on
          ? alarm
            ? "#ff3317"
            : random() < 0.8
              ? "#ffcb86"
              : "#aab3c2"
          : "#292e38";
        c.fillRect(x + 12, y + 7, 70, 48);
        c.fillStyle = "#180e16aa";
        c.fillRect(x + 29, y + 7, 3, 48);
        c.fillRect(x + 62, y + 7, 3, 48);
        c.fillRect(x + 12, y + 37, 70, 3);
        c.fillStyle = "#0b101855";
        c.fillRect(x + 12, y + 7, 70, random() * 19);
        if (on && alarm) {
          c.fillStyle = "#260d10";
          c.beginPath();
          c.ellipse(x + 48, y + 24, 4, 5, 0, 0, 2 * Math.PI);
          c.fill();
          c.fillRect(x + 43, y + 29, 10, 25);
        }
        if (i % 4 === 0 || i % 4 === 3) {
          c.fillStyle = "#342729";
          c.fillRect(x, y + 50, 96, 8);
          c.fillStyle = "#a18c76";
          c.fillRect(x, y + 50, 96, 3);
          c.fillStyle = "#24252dec";
          c.fillRect(x, y + 34, 96, 2);
          for (let k = 0; k < 12; k++) c.fillRect(x + k * 8, y + 34, 1, 18);
        }
        if (i === 2 || i === 5) {
          c.fillStyle = "#b8ab94";
          c.fillRect(x + 68, y + 34, 25, 18);
          c.fillStyle = "#5a554c";
          c.beginPath();
          c.arc(x + 77, y + 43, 7, 0, 2 * Math.PI);
          c.fill();
        }
      }
    }
    for (const x of [0, 191, 381, 573, 758]) {
      c.fillStyle = "#17121566";
      c.fillRect(x, 0, 16, 2048);
      c.fillStyle = alarm ? "#3f1d1c" : "#ae957b";
      c.fillRect(x, 0, 8, 2048);
    }
  });
}

export function buildFlat() {
  const scene = new T.Scene();
  scene.background = new T.Color(0xffd6b0);
  const mist = new T.FogExp2(0xffce9b, 0.067);
  scene.fog = mist;
  const cube = new T.BoxGeometry();
    const sheet = new T.PlaneGeometry();
    const tube = new T.CylinderGeometry(0.5, 0.5, 1, 28);
  function box(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    g: T.BufferGeometry = cube,
  ) {
    const o = new T.Mesh(g, m);
    o.scale.set(w, h, d);
    o.position.set(x, y, z);
    o.receiveShadow = true;
    o.castShadow = g !== sheet;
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
    a = 0,
  ) {
    const p = box(m, x, y, z, w, h, 1, sheet);
    p.rotation.y = a;
    return p;
  }
  function light(
    x: number,
    y: number,
    z: number,
    color: number,
    power: number,
    distance: number,
  ) {
    const bulb = new T.PointLight(color, power, distance);
    bulb.position.set(x, y, z);
    scene.add(bulb);
    return bulb;
  }
  const solid = (color: number, roughness = 0.69, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const wall = finishScan(solid(0xdad7ce), 1, 3, 1);
  wall.normalScale.setScalar(0.098);
  const toe = solid(0x685f55);
    const wood = finishScan(solid(0xbba68d), 0);
  const iron = solid(0x27313a, 0.41, 0.46);
    const silver = solid(0xc0c4c4, 0.28, 0.59);
    const ivory = solid(0xf7f0e3, 0.44);
    const black = solid(0x15191e, 0.23);
  const floor = finishScan(solid(0xd0cbc3, 0.26), 2, 3, 4);
  floor.map = paint(1536, 2048, (c) => {
    c.fillStyle = "#fffefa";
    c.fillRect(0, 0, 1536, 2048);
    c.strokeStyle = "#867a69";
    c.lineWidth = 2;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) c.strokeRect(192 * i, 205 * j, 192, 205);
  });
  card(floor, -0.92, 0, 0, 6.16, 8).rotation.x = -quarter;
  card(wall, -0.92, 2.86, 0, 6.16, 8).rotation.x = quarter;
  for (const x of [-4, 2.16]) {
    const side = x < 0 ? 1 : -1;
    card(wall, x, 1.43, 0, 8, 2.86, side * quarter);
    box(toe, x + 0.023 * side, 0.054, 0, 0.04, 0.108, 8);
    box(wall, x + 0.115 * side, 2.759, 0, 0.24, 0.198, 8);
  }
  card(wall, -0.92, 1.43, 4, 6.16, 2.86, Math.PI);
  box(toe, -0.92, 0.054, 3.968, 6.16, 0.108, 0.042);
  box(wall, -0.92, 2.715, -3.921, 6.16, 0.29, 0.21);
  box(wall, -3.419, 1.286, -3.921, 1.161, 2.58, 0.21);
  box(wall, 1.933, 1.286, -3.921, 0.454, 2.58, 0.21);
  box(iron, 0.26, 1.171, 3.93, 1.31, 2.345, 0.11);
  box(wood, 0.26, 1.126, 3.855, 1.171, 2.25, 0.05);
  box(black, -0.207, 1.08, 3.78, 0.071, 0.36, 0.08);
  box(silver, -0.154, 1.057, 3.723, 0.174, 0.042, 0.046);
  box(ivory, 1.28, 1.5, 3.948, 0.285, 0.196, 0.055);
  box(black, 1.28, 1.51, 3.912, 0.233, 0.144, 0.016);
  box(ivory, 1.27, 1.187, 3.956, 0.186, 0.096, 0.04);
  for (const z of [-2.42, 1.74]) {
    box(ivory, 2.14, 0.358, z, 0.032, 0.089, 0.175);
    for (const dx of [-0.034, 0.034]) box(toe, 2.121, 0.36, z + dx, 0.007, 0.023, 0.01);
  }
  for (const z of [2.008, -1.996]) {
    box(iron, -0.39, 2.837, z, 0.466, 0.04, 0.466, tube);
    box(ivory, -0.39, 2.792, z, 0.442, 0.056, 0.442, tube);
  }
  // Smoke-grey glass sink, induction hob and missing refrigerator.
  for (let i = 0; i < 6; i++) {
    const z = 3.59 - i * 0.628;
    box(wood, -3.64, 0.483, z, 0.614, 0.845, 0.621);
    box(toe, -3.39, 0.865, z, 0.165, 0.043, 0.61);
    box(wood, -3.797, 2.259, z, 0.365, 0.758, 0.622);
    box(iron, -3.78, 1.861, z, 0.348, 0.023, 0.623);
  }
  box(ivory, -3.641, 0.921, 2.01, 0.709, 0.063, 3.798);
  box(iron, -3.66, 0.056, 2.01, 0.536, 0.112, 3.789);
  box(silver, -3.596, 0.954, 2.993, 0.446, 0.014, 0.693);
  box(black, -3.593, 0.964, 2.993, 0.402, 0.014, 0.643);
  box(silver, -3.874, 1.14, 2.99, 0.042, 0.371, 0.042, tube);
  box(silver, -3.769, 1.312, 2.99, 0.242, 0.043, 0.046);
  box(silver, -3.668, 1.276, 2.99, 0.049, 0.083, 0.049, tube);
  box(black, -3.609, 0.958, 0.786, 0.52, 0.018, 0.935);
  for (const z of [0.572, 1.007]) {
    box(iron, -3.62, 0.978, z, 0.356, 0.019, 0.356, tube);
    box(black, -3.62, 0.99, z, 0.337, 0.013, 0.337, tube);
  }
  box(iron, -3.715, 1.827, 0.786, 0.574, 0.105, 0.931);
  box(black, -3.411, 1.839, 0.786, 0.069, 0.123, 0.933);
  box(ivory, -3.959, 1.279, 1.764, 0.053, 0.1, 0.209);
  // Office copy of the listing on the edge of a stripped kitchen peninsula.
  box(wood, -2.04, 0.471, 1.61, 1.44, 0.929, 0.799);
  box(ivory, -2.046, 0.949, 1.61, 1.592, 0.066, 0.909);
  box(toe, -2.04, 0.075, 1.61, 1.463, 0.146, 0.821);
  const advert = paint(768, 896, (c) => {
    c.fillStyle = "#f7f5e9";
    c.fillRect(0, 0, 768, 896);
    c.fillStyle = "#1a645b";
    c.fillRect(0, 0, 768, 128);
    c.font = "bold 65px Microsoft YaHei";
    c.fillStyle = "white";
    c.fillText("云岸里   ·   二手房", 47, 90);
    c.fillStyle = "#373132";
    c.font = "46px Microsoft YaHei";
    c.fillText("2 栋 1804     业主急售", 48, 207);
    c.fillStyle = "#b23324";
    c.font = "bold 91px Microsoft YaHei";
    c.fillText("挂牌 148 万", 44, 338);
    c.fillStyle = "#4d4947";
    c.font = "39px Microsoft YaHei";
    c.fillText("广州    近地铁    南向    空置", 44, 422);
    c.strokeStyle = "#55524b";
    c.lineWidth = 13;
    c.strokeRect(62, 489, 635, 282);
    c.strokeRect(422, 489, 275, 136);
    c.strokeRect(62, 489, 174, 208);
    c.fillStyle = "#625e53";
    c.font = "31px Microsoft YaHei";
    c.fillText("客厅", 286, 673);
    c.fillText("卧室", 526, 565);
    c.fillText("本页仅供看房参考", 58, 851);
  });
  box(iron, -1.412, 1.232, 1.603, 0.024, 0.485, 0.414).rotation.z = 0.238;
  const listing = card(
    new T.MeshStandardMaterial({ map: advert }),
    -1.393,
    1.235,
    1.603,
    0.398,
    0.463,
    quarter,
  );
  listing.rotation.order = "YXZ";
  listing.rotation.x = -0.238;
  box(iron, -1.36, 0.999, 1.603, 0.187, 0.033, 0.431);
  for (let i = 0; i < 4; i++) box(ivory, -1.92, 0.99 + i * 0.006, 1.677, 0.408, 0.005, 0.31).rotation.y =
      0.127 * i;
  // Water follows the vertical construction joint. Damp edges catch the sunset.
  const stain = paint(768, 1024, (c) => {
    let seed = 991;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 190; i++) {
      const x = 351 + (rnd() - 0.5) * 245;
        const y = rnd() * 648;
        const r = 30 + rnd() * 118;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "#49311c11");
      g.addColorStop(0.78, "#8e63370a");
      g.addColorStop(0.9, "#5c422314");
      g.addColorStop(1, "#68492500");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 590; i++) {
      const x = 357 + (rnd() - 0.5) * 320;
        const y = rnd() * 712;
      c.fillStyle = "#34201526";
      c.fillRect(x, y, 1 + rnd() * 4, rnd() ** 5 * 251);
      for (let j = 0; j < 14; j++) {
        c.fillStyle = "#28271d67";
        c.fillRect(x + rnd() * 34, y + rnd() * 18, 1 + rnd() * 4, 2);
      }
    }
    c.strokeStyle = "#46261a";
    c.lineWidth = 1.58;
    c.beginPath();
    let x = 401;
    c.moveTo(x, 0);
    for (let y = 0; y < 735; y += 6) {
      x += rnd() * 13 - 6.5;
      c.lineTo(x, y);
    }
    c.stroke();
  });
  card(
    new T.MeshStandardMaterial({
      map: stain,
      transparent: true,
      depthWrite: false,
      roughness: 0.55,
    }),
    2.146,
    1.407,
    0,
    2.023,
    2.701,
    -quarter,
  );
  const drop = box(silver, 2.089, 1.44, 0.028, 0.012, 0.057, 0.011, tube);
  box(iron, 1.932, 0.102, 0.035, 0.381, 0.206, 0.381, tube);
  box(black, 1.932, 0.211, 0.035, 0.366, 0.016, 0.366, tube);
  const shadow = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: paint(512, 512, (c) => {
      const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
      g.addColorStop(0, "#150e05d2");
      g.addColorStop(0.59, "#130b045d");
      g.addColorStop(1, "#110c0300");
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 512);
    }),
  });
  const ao = (x: number, z: number, w: number, h: number) => {
    card(shadow, x, 0.006, z, w, h).rotation.x = -quarter;
  };
  ao(1.935, 0.033, 0.829, 0.733);
  ao(-2.048, 1.616, 2.877, 1.914);
  ao(-3.604, 2.007, 1.884, 6.219);
  const board = finishScan(solid(0xb68e5e), 1);
  board.normalScale.setScalar(0.043);
  const tape = solid(0xb2732d, 0.22);
  const sticker = paint(512, 256, (c) => {
    c.fillStyle = "#e8ddc4";
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = "#503525";
    c.font = "bold 72px KaiTi";
    c.fillText("1804  搬出", 42, 106);
    c.fillText("小心轻放", 42, 209);
  });
  const label = new T.MeshStandardMaterial({ map: sticker });
  function carton(x: number, y: number, z: number) {
    box(board, x, y + 0.292, z, 0.749, 0.581, 0.781);
    box(tape, x, y + 0.585, z, 0.731, 0.007, 0.094);
    box(tape, x + 0.376, y + 0.491, z, 0.011, 0.192, 0.094);
    box(tape, x, y + 0.582, z, 0.103, 0.01, 0.782);
    card(label, x + 0.379, y + 0.241, z + 0.133, 0.342, 0.164, quarter);
    if (y === 0) ao(x, z, 1.802, 1.721);
  }
  carton(-1.739, 0, -1.598);
  carton(-1.747, 0.59, -1.583);
  carton(-2.534, 0, -1.33);
  carton(-2.492, 0, -2.165);
  // Sliding glass enclosure, aluminum track and dusty faint reflections.
  box(floor, -0.559, -0.081, -4.529, 4.512, 0.15, 1.193);
  for (const edge of [-2.808, 1.685]) box(wall, edge, 1.291, -4.478, 0.09, 2.582, 1.192);
  box(wall, -0.559, 2.61, -4.529, 4.512, 0.096, 1.193);
  for (let i = 0; i <= 4; i++) box(iron, -2.809 + i * 1.119, 1.291, -3.861, 0.062, 2.583, 0.101);
  for (const y of [0.039, 2.54]) box(iron, -0.563, y, -3.851, 4.53, 0.073, 0.138);
  for (let i = 0; i < 24; i++) box(iron, -2.79 + i * 0.194, 0.554, -5.028, 0.022, 1.1, 0.022);
  box(iron, -0.558, 1.093, -5.03, 4.526, 0.063, 0.062);
  const pane = paint(1536, 896, (c) => {
    const grad = c.createLinearGradient(0, 900, 940, 0);
    grad.addColorStop(0, "#8aa3b650");
    grad.addColorStop(0.54, "#fffcea0c");
    grad.addColorStop(0.57, "#fffdea34");
    grad.addColorStop(0.66, "#fef5e805");
    grad.addColorStop(1, "#7198ab38");
    c.fillStyle = grad;
    c.fillRect(0, 0, 1536, 896);
    c.fillStyle = "#28283222";
    c.fillRect(746, 327, 208, 444);
    c.fillStyle = "#ffe4c725";
    c.fillRect(182, 541, 516, 53);
    for (let i = 1; i < 4; i++) {
      c.fillStyle = "#253b4a3b";
      c.fillRect(i * 384 - 12, 0, 11, 896);
    }
    for (let i = 0; i < 3500; i++) {
      c.fillStyle = "#f1edce1f";
      c.fillRect(
        (i * 647) % 1536,
        (i * 349) % 896,
        1.5,
        2 + 23 * Math.sin(i) ** 22,
      );
    }
  });
  const glazing = card(
    new T.MeshBasicMaterial({
      map: pane,
      transparent: true,
      depthWrite: false,
    }),
    -0.563,
    1.291,
    -3.843,
    4.47,
    2.513,
  );
  const towers = [0, 1, 2].map((i) => ({
    day: elevation(false, i),
    night: elevation(true, i),
    m: new T.MeshBasicMaterial(),
  }));
  for (let row = 0; row < 3; row++) for (let i = -4; i <= 4; i++) {
      const x = (i + (row === 1 ? 0.48 : 0.06)) * 4.33;
        const z = -9.57 - row * 3.282;
      const y = -4.37 + 1.485 * Math.sin(i * 143 + row * 77);
      const building = box(towers[row].m, x, y, z, 3.135, 16.047, 2.437);
      building.castShadow = false;
      building.rotation.y = -0.172;
      box(
        towers[row].m,
        x - 0.351,
        y + 8.121,
        z,
        1.727,
        0.229,
        1.305,
      ).castShadow = false;
    }
  const sky = paint(32, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#63799c");
    g.addColorStop(0.52, "#ffcda5");
    g.addColorStop(1, "#ffe0a9");
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 512);
  });
  const horizon = new T.MeshBasicMaterial({ map: sky, fog: false });
  card(horizon, 0, 1.3, -18, 40, 24);
  const sun = new T.DirectionalLight(0xffb777, 3.24);
  sun.position.set(-3.68, 4.581, -10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, {
    left: -5,
    right: 5,
    top: 5,
    bottom: -5,
    near: 0.1,
    far: 27,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.019;
  sun.shadow.bias = -0.0002;
  sun.shadow.needsUpdate = true;
  scene.add(sun);
  const fill = new T.HemisphereLight(0xffeddf, 0xae9387, 1.48);
  scene.add(fill);
  const glow = light(-0.474, 1.8, -3.489, 0xffc786, 5.33, 6.5);
  const focus = light(-0.694, 1.453, 1.79, 0xffe3aa, 0.76, 3);
  function tick(t: number, step: number) {
    const dark = step >= 3;
    for (const tower of towers) tower.m.map = dark ? tower.night : tower.day;
    sun.color.setHex(dark ? 0xff3920 : 0xffb777);
    fill.intensity = dark ? 0.36 : 1.48;
    horizon.color.setHex(dark ? 0xff4525 : 0xffffff);
    mist.color.setHex(dark ? 0x6c160d : 0xffce9b);
    scene.background = mist.color;
    glow.color.setHex(dark ? 0xff1d09 : 0xffc786);
    glow.intensity = dark ? 9.81 + Math.sin(t * 4) * 1.7 : 5.33;
    glazing.material.opacity = dark ? 0.44 : 1;
    drop.position.y = 1.35 - (t % 0.76) ** 2 * 2.31;
    if (step === 0) focus.position.set(-0.694, 1.54, 1.79);
    else if (step === 1) focus.position.set(1.72, 1.526, 0.412);
    else focus.position.set(-0.839, 1.234, -1.557);
    focus.intensity = dark ? 0 : 0.674;
  }
  function valid(x: number, z: number) {
    return (
      x > -2.971 &&
      x < 1.846 &&
      z > -3.493 &&
      z < 3.514 &&
      !(x < -0.986 && z > 0.944 && z < 2.317) &&
      !(x < -1.086 && z < -0.639 && z > -2.823) &&
      !(x > 1.483 && Math.abs(z) < 0.437)
    );
  }
  tick(0, 0);
  return { scene, valid, tick };
}
