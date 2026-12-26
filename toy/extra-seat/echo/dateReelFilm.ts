import * as T from "three";
import { filmMark } from "./beforeLin";
import { type Page, sheet, brush, random } from "./dateReelPaint";
import { sugarCart } from "./dateReelStall";

const width = 960;
const height = 392;
const last = 36;
const still = Math.round(filmMark * last);
const sun = 670;

// Low summer sun on the opposite bank. The quayside, ferry and bridge
// are separate exposures, so moving the handle moves the nearer posts first.
function river() {
  const c = sheet(1680, height);
  const { line, box, oval, polygon, gradient, glow } = brush(c);
  const r = random(1996);
  box(gradient(0, 0, 0, 164, "#476374", "#9c8080", "#ed956d", "#ffc472", "#ffe694"), 0, 0, 1680, 175);
  glow(sun, 112, 280, "#ffc468");
  for (let i = 0; i < 105; i++) {
    const x = r() * 1680;
    const y = 8 + r() * 87;
    const w = 15 + r() * 104;
    const h = 1 + r() * 7;
    oval(y < 52 ? "#794e6354" : "#ffe3a652", x, y, w, h, -0.02);
    oval("#ffc08166", x + w * 0.31, y + h, w * 0.67, 1.2, -0.02);
  }
  for (let j = 0; j < 2; j++) {
    for (let x = 0; x < 1690;) {
      const w = 8 + r() * 23;
      const h = 8 + (26 + r() * 39) * (0.47 + 0.53 * Math.sin(x * 0.012 + j * 5)) * r();
      const y = 166 - h;
      box(j ? "#96585da3" : "#ad696c87", x, y, w, h + 8);
      if (r() > 0.49) box("#9f5b5d9c", x + 0.1 * w, y - 4, w * 0.4, 4);
      for (let k = 0; k < 4; k++) box("#ffde7a87", x + r() * (w - 4), y + h * r(), 2.4, 2);
      x += w * 0.89;
    }
  }
  glow(sun, 116, 93, "#ffe389");
  oval("#fff8bf", sun, 112, 31, 31);
  // A long steel truss and silhouettes of the waiting cranes.
  for (let j = 0; j < 3; j++) {
    const left = 80 + j * 154;
    const arch = (x: number) => 157 - 46 * Math.sin(((x - left) * Math.PI) / 154);
    for (let i = 0; i < 14; i++) {
      const x = left + 11 * i;
      line("#633e4ac9", 4, x, arch(x), x + 11, arch(x + 11));
      line("#634453c9", 1.65, x, 156, x, arch(x), x + 11, 156);
    }
    box("#493746", left - 3, 153, 162, 6);
    box("#533946", left - 5, 158, 13, 16);
  }
  for (const x of [44, 550, 1015, 1090, 1315]) {
    line("#76515b", 3, x, 168, x - 2, 104, x - 18, 122, x + 53, 122);
    line("#76515b", 1.2, x, 105, x + 53, 122, x + 34, 122, x + 34, 140);
    polygon("#70505a", x - 11, 165, x - 2, 132, x + 1, 132, x + 8, 165, x, 165, x, 142, x - 6, 165);
  }
  box("#7e4952", 0, 165, 1680, 7);
  for (let i = 0; i < 160; i++) {
    const x = r() * 1680;
    box("#ffe194", x, 165 - r() * 6, 1 + r() * 4, 2);
  }
  box(
    gradient(0, 171, 0, height, "#eb9a61", "#b16d5b", "#6c5962", "#425563", "#253c49"),
    0,
    171,
    1680,
    223,
  );
  for (let i = 0; i < 4800; i++) {
    const x = r() * 1680;
    const h = r() ** 1.6;
    const y = 172 + h * 218;
    const w = (3 + r() * 24) * (0.6 + h);
    box(r() > 0.5 ? "#ffb6725e" : "#231e3954", x, y, w, 1.1 + h * r() * 2);
  }
  for (let i = 0; i < 850; i++) {
    const t = r();
    const x = sun + (r() + r() - 1) * (65 + t * 95);
    const w = 1 + r() * (8 + 34 * t);
    box(i % 5 === 1 ? "#fff5b0" : "#ffbd55b6", x - w * 0.5, 172 + t * t * 218, w, 0.75 + 1.8 * r());
  }
  glow(sun, 153, 197, "#ffc4648f");
  for (const [x, y] of [
    [253, 57],
    [298, 74],
    [326, 44],
    [858, 80],
    [916, 63],
    [1172, 107],
  ]) {
    line("#683f4b", 2.8, x - 11, y - 4, x - 4, y - 3, x, y + 1, x + 3, y - 4, x + 11, y - 7);
  }
  return c.canvas;
}

export function ferry(c: Page, frame: number) {
  const { line, box, polygon, oval, gradient, glow, label } = brush(c);
  const x = 384 - 9.3 * frame;
  const y = 292 - 2.06 * frame;
  const size = 1.09 - 0.019 * frame;
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const wake = random(910 + frame);
  for (let i = 0; i < 110; i++) {
    const w = wake() * 126 + 5;
    box(i % 3 ? "#2c283d82" : "#ffc778bc", -270 + wake() * 391, 2 + wake() * 42, w, 1 + wake() * 3);
  }
  // Double deck, tyre fenders, a bell at the bow and a flag on the mast.
  polygon("#292738", -205, -51, 213, -51, 189, -8, 160, 3, -166, 3, -192, -9);
  polygon("#224c52", -205, -50, 215, -50, 205, -35, -200, -39);
  polygon("#c35737", -192, -10, 190, -13, 183, -5, 164, -2, -170, -1);
  polygon("#ffe2a4", -177, -49, -174, -99, 154, -101, 176, -53);
  polygon("#cf7143", 143, -98, 154, -101, 176, -53, 158, -52);
  polygon("#433446", -135, -99, -125, -138, 81, -139, 107, -99);
  box("#e6aa69", -136, -116, 233, 18);
  box("#ffdc99", -129, -136, 209, 24);
  box("#283b46", -189, -104, 362, 7);
  box("#f8d380", -190, -105, 365, 2);
  line("#263140", 4, -139, -137, 85, -139);
  for (let j = 0; j < 2; j++) {
    const windows = j ? 8 : 12;
    const base = j ? -121 : -159;
    const top = j ? -132 : -91;
    for (let i = 0; i < windows; i++) {
      const a = base + i * 26;
      box(gradient(0, top, 0, top + 23, "#282b3b", "#307176"), a, top, 21, j ? 17 : 23, 1.6);
      if ((i + j) % 3 !== 0) {
        box("#ffbb5a", a + 2, top + 3, 16, 7);
        oval("#332a37", a + 10, top + 9, 3.5, 4);
        box("#382d38", a + 5, top + 12, 10, 5, 3);
      }
      box("#fff1b8", a + 18, top + 2, 1.5, 14);
    }
  }
  const steel = "#2b3541";
  line(steel, 3, -193, -46, -188, -77, -173, -77);
  line(steel, 3, 172, -50, 176, -72, 200, -72, 203, -51);
  box("#f7bf6e", -203, -53, 411, 3);
  for (const a of [-173, -126, -81, 58, 113, 160]) {
    oval("#231f2f", a, -37, 9, 14, -0.17);
    oval("#8c645b", a, -37, 4, 8, -0.17);
  }
  label("白 鹅 潭", -9, -33, 20, "#ffdf90");
  box("#402e38", -104, -154, 45, 16);
  box("#de6943", -105, -162, 46, 10);
  box("#e1b269", -104, -160, 10, 18);
  line(steel, 4, 28, -139, 28, -192);
  line(steel, 2, -62, -142, 28, -183, 100, -116);
  polygon("#b7362a", 27, -190, 4, -195, -18, -191, -20, -174, 4, -178, 27, -173);
  line("#efac5f", 2, 27, -190, 4, -195, -18, -191);
  glow(175, -74, 28, "#ffb752c4");
  oval("#fff3b7", 175, -74, 4, 4);
  line("#ffd985ce", 3, -189, 0, -145, 4, 157, 2, 204, -6, 219, -2);
  c.restore();
}

function quay() {
  const c = sheet(2200, height);
  const { line, box, oval, gradient, polygon, label, glow } = brush(c);
  const r = random(854);
  // Extend planks beyond both ends of the view so any frame can be held.
  c.translate(500, 0);
  polygon("#4f3543", 202, 240, 1710, 227, 1710, 400, -420, 400);
  let y = 243;
  for (let i = 0; i < 11; i++) {
    const h = 5 + i * 2.46;
    const a = 201 - (y - 243) * 3.86;
    const b = a - h * 3.86;
    const color = i % 3 === 0 ? "#b8734c" : i % 3 === 1 ? "#d7844c" : "#aa6246";
    polygon(
      gradient(0, y, 1090, y, color, "#b86a42", "#523441"),
      a,
      y,
      1730,
      y - 12,
      1730,
      y - 12 + h - 1.9,
      b,
      y + h - 1.9,
    );
    line("#ffcb7e98", 1.4, a, y, b, y + h);
    for (let j = 0; j < 54; j++) {
      const x = a + 12 + r() * 1290;
      box(j % 3 ? "#5a344148" : "#ffc37280", x, y + r() * (h - 2) - 0.007 * x, 6 + 45 * r(), 0.8 + r());
    }
    y += h;
  }
  for (let x = 380; x < 1720; x += 302) line("#4e3342a6", 3, x, 237, x + (0.0019 * x - 0.89) * 170, 393);
  c.lineCap = "round";
  for (const x of [212, 389, 740, 911, 1092, 1283, 1450]) {
    c.beginPath();
    c.moveTo(x - 172, 201);
    c.quadraticCurveTo(x - 90, 236, x, 198);
    c.lineWidth = 3;
    c.strokeStyle = "#493240";
    c.stroke();
    box(gradient(x, 0, x + 17, 0, "#f7b368", "#754339", "#452d38"), x - 7, 179, 20, 76, 4);
    oval("#eb9951", x + 2, 180, 10, 3.5);
    for (let i = 0; i < 3; i++) line("#c99560", 3, x - 9, 195 + i * 4, x + 13, 192 + i * 4);
  }

  // A blue enamel pier sign bolted into the timber, a lamp and its cable.
  line("#342d39", 14, 838, 58, 838, 254);
  line("#c38a5a", 3, 833, 61, 833, 252);
  box("#3a282d", 735, 78, 198, 62, 5);
  box("#e5c780", 734, 75, 195, 61, 6);
  box("#27404a", 738, 79, 187, 53, 4);
  label("芳村码头", 831, 108, 36, "#ffedb0");
  for (const x of [744, 918]) oval("#9d8152", x, 104, 3, 3);
  line("#382c39", 6, 838, 77, 838, 33, 796, 29, 784, 48);
  oval("#fffcbc", 784, 53, 10, 11);
  glow(784, 55, 47, "#ffd47fa8");
  polygon("#372937", 761, 50, 778, 38, 789, 38, 804, 50);
  c.beginPath();
  c.moveTo(218, -12);
  c.quadraticCurveTo(530, 51, 838, 33);
  c.quadraticCurveTo(978, 5, 1124, -12);
  c.strokeStyle = "#593c47";
  c.lineWidth = 2.5;
  c.stroke();

  // Waiting passengers at the far end, visible when the player overshoots.
  for (const x of [976, 1016, 1143, 1220, 1352]) {
    const a = x % 2 ? 1 : 0.9;
    const coat = x % 3 ? "#614151" : "#2e4c56";
    line("#272739", 9, x - 5, 242, x - 8, 293);
    line("#272739", 9, x + 5, 243, x + 10, 292);
    oval("#292538", x, 190, 12, 14);
    box(coat, x - 14, 201, 30, 54 * a, 8);
    box("#6f3930", x + 12, 236, 23, 26, 4);
  }
  oval("#ff985e", 1073, 175, 31, 7);
  box("#455659", 1049, 181, 47, 22, 2);
  line("#332a35", 4, 1072, 177, 1072, 275);
  sugarCart(c);

  // Foreground mooring timber, old chalk marks and a ring buoy.
  for (const [x, base] of [
    [111, 400],
    [933, 380],
  ]) {
    polygon(
      gradient(x - 24, 0, x + 27, 0, "#c97941", "#6c4037", "#332838"),
      x - 24,
      266,
      x + 23,
      266,
      x + 32,
      base,
      x - 24,
      base,
    );
    oval("#e2a262", x, 268, 24, 8);
    for (let i = 0; i < 4; i++) {
      line("#c38356", 6, x - 27, 300 - 6 * i, x + 28, 303 - 6 * i);
      line("#f2b364", 1.5, x - 27, 298 - 6 * i, x + 21, 301 - 6 * i);
    }
  }
  c.lineCap = "butt";
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    c.arc(909, 324, 40, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
    c.strokeStyle = i % 2 ? "#fcd998" : "#c5452a";
    c.lineWidth = 15;
    c.stroke();
  }
  return c.canvas;
}

// Only the photograph in the gate is uploaded. A stopped crank also stops
// the wake, registration jitter, scratches and dust, even on a long pause.
export function reelFilm() {
  const c = sheet(width, height);
  const map = new T.CanvasTexture(c.canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  const bank = river();
  const pier = quay();
  const { box, oval, glow } = brush(c);
  const vignette = c.createRadialGradient(480, 188, 122, 480, 188, 522);
  vignette.addColorStop(0, "#34132300");
  vignette.addColorStop(0.68, "#4720340f");
  vignette.addColorStop(1, "#271831bc");
  const grain = sheet(width, height);
  const dust = random(218);
  const dots = grain.createImageData(width, height);
  for (let i = 0; i < dots.data.length; i += 4) {
    const q = dust() > 0.5 ? 244 : 29;
    dots.data[i] = q;
    dots.data[i + 1] = q;
    dots.data[i + 2] = q;
    dots.data[i + 3] = dust() * 27;
  }
  grain.putImageData(dots, 0, 0);
  let shown = -1;
  function wind(spool: number) {
    const frame = Math.round(spool * last);
    if (frame === shown) return;
    shown = frame;
    const r = random(29203 + frame * 419);
    const offset = frame === still ? 0 : r() * 2.1 - 0.9;
    c.drawImage(bank, -frame * 17, 0);
    ferry(c, frame);
    c.drawImage(pier, (still - frame) * 49 - 500, offset);
    if (frame < 15) {
      // A near post moves out of view well ahead of the boat.
      const x = 892 - frame * 68;
      box("#392535", x - 17, 305, 43, 113, 7);
      oval("#ba7049", x + 4, 307, 22, 6);
      for (let i = 0; i < 4; i++) box("#d39356", x - 18, 324 + 6 * i, 47, 4.8, 2);
    }
    c.drawImage(grain.canvas, 3 - r() * 6, 2 - r() * 4);
    box(vignette, 0, 0, width, height);
    glow(-64, 343, 235, "#f3683b55");
    for (let i = 0; i < 47; i++) oval(i % 3 ? "#fff0b280" : "#4c263c87", r() * width, r() * height, 0.55 + r(), 0.6 + 1.3 * r());
    if (frame !== still && frame % 3 === 1) box("#ffe8a836", 750 + 90 * r(), 0, 1, height);
    map.needsUpdate = true;
  }
  return { map, wind };
}
