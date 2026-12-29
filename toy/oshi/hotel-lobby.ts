import { basic, paint } from './materials';
import { random } from './world';

// One room across the whole glazed frontage. The last quarter of the same
// atlas is the bronze privacy screen used between bays on the service side.
export function hotelLobby() {
  return basic('#ffffff', paint(2048, 512, (c, w, h) => {
    const rand = random(7325);
    const pi = Math.PI;
    const room = w * 0.75;
    const box = (x: number, y: number, a: number, b: number, fill: string | CanvasGradient) => {
      c.fillStyle = fill;
      c.fillRect(x, y, a, b);
    };
    function line(x: number, y: number, u: number, v: number, width: number, color: string) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(u, v);
      c.stroke();
    }
    function ellipse(x: number, y: number, a: number, b: number, color: string) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, a, b, 0, 0, pi * 2);
      c.fill();
    }
    function band(y: number, b: number, ...colors: string[]) {
      const g = c.createLinearGradient(0, y, 0, y + b);
      colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
      return g;
    }
    function light(x: number, y: number, a: number, b: number, color: string) {
      c.save();
      c.translate(x, y);
      c.scale(a, b);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, color);
      g.addColorStop(1, '#ffb14400');
      box(-1, -1, 2, 2, g);
      c.restore();
    }
    function palm(x: number, y: number, size: number) {
      c.save();
      c.translate(x, y);
      c.scale(size, size);
      ellipse(0, 0, 86, 11, '#130f18ac');
      for (let i = 0; i < 32; i++) {
        const u = (rand() - 0.5) * 166;
        const v = -102 - rand() * 191 + Math.abs(u) * 0.82;
        const k = 4 + rand() * 14;
        const m = u * 0.53;
        line(0, -40, m, v * 0.83, 2.3, '#576036');
        c.fillStyle = ['#16272a', '#24453c', '#536334', '#293f2d'][i % 4];
        c.beginPath();
        c.moveTo(0, -69);
        c.quadraticCurveTo(m - k, v - 25, u, v);
        c.quadraticCurveTo(m + k, v - 5, 0, -69);
        c.fill();
      }
      box(-22, -64, 44, 61, '#69462d');
      box(-24, -65, 48, 7, '#efb765');
      box(-16, -57, 9, 54, '#b37846');
      box(-21, -9, 42, 3, '#c88d52');
      c.restore();
    }
    // Warm recessed ceiling, fluted wall and a deep, cool stone floor.
    box(0, 0, room, h, band(0, 386, '#18171e', '#a66239', '#654532', '#36262a'));
    for (let x = -670; x < 2400; x += 178) {
      const end = room / 2 + (x - room / 2) * 0.48;
      line(x, 0, end, 119, 10, '#2a202080');
      line(x, 0, end, 119, 2, '#ffc97c');
      line(end, 389, x, h, 2, '#ffca8f33');
    }
    box(0, 76, room, 34, band(76, 34, '#2b2225', '#4e3021', '#d18742'));
    box(0, 90, room, 3, '#f5b566');
    box(0, 110, room, 7, '#ffedb2');
    for (let x = 0; x < room; x += 12) {
      box(x, 122, 3, 254, '#21182484');
      box(x + 3, 122, 2, 254, '#ffbd6f74');
    }
    for (let x = 64; x < room; x += 128) {
      light(x, 130, 86, 208, '#ffcb7988');
      ellipse(x, 107, 13, 3, '#fff4bf');
    }
    // Backlit ink landscape, with the same disc and river as the roof garden.
    box(472, 126, 592, 225, '#2b2328');
    box(481, 136, 574, 203, band(136, 202, '#ffdb96', '#ddab67', '#824837'));
    ellipse(767, 203, 44, 44, '#fff6bf');
    for (let k = 0; k < 3; k++) {
      c.fillStyle = ['#af7751', '#675044', '#283637'][k];
      c.beginPath();
      c.moveTo(481, 320);
      for (let x = 481; x < 1056; x += 2) {
        const y = 252 + 21 * k - (0.17 * Math.abs(768 - x) + 14) * (0.4 + 0.55 * Math.sin(x * 0.044 + k * 3.5) + 0.12 * Math.sin(x * 0.12)) + rand() * 2;
        c.lineTo(x, y);
      }
      c.lineTo(1055, 320);
      c.fill();
    }
    for (const x of [173, 1138]) {
      box(x, 144, 226, 204, '#412825');
      for (let i = 1; i < 5; i++) {
        box(x + 45 * i, 144, 3, 194, '#1c1b20');
        box(x + 2, 143 + i * 39, 222, 4, '#b77b40');
        for (let j = 0; j < 37; j++) {
          if (rand() < 0.45) continue;
          const height = 9 + rand() * 21;
          box(x + 5 + 5.8 * j, 143 + i * 39 - height, 4, height, ['#ada675', '#876047', '#6b4133', '#b37938'][j % 4]);
        }
      }
      palm(x + 114, 375, 0.64);
    }
    box(0, 370, room, h - 370, band(370, h - 370, '#352831', '#987055', '#37313a', '#171f29'));
    for (const y of [380, 399, 430, 475]) box(0, y, room, 2, '#1c1a204e');
    for (let x = -450; x < 2200; x += 210) {
      line(room / 2 + (x - room / 2) * 0.48, 370, x, h, 2, '#171d2459');
    }
    for (const x of [38, 310, 525, 1011, 1226, 1498]) light(x, 418, 62, 121, '#efa95399');
    ellipse(768, 391, 308, 24, '#1c161cb4');
    box(551, 306, 432, 82, band(306, 81, '#274042', '#0c242b', '#181a21'));
    for (let i = 561; i < 983; i += 9) box(i, 315, 2, 64, '#d7bb8188');
    box(541, 299, 454, 7, '#332728');
    box(545, 306, 446, 5, '#ffdf88');
    box(553, 379, 429, 5, '#ffa551');
    for (const x of [635, 855]) {
      box(x, 273, 52, 23, '#18202a');
      box(x + 18, 296, 14, 5, '#282530');
    }
    for (const x of [568, 969]) {
      box(x, 255, 4, 44, '#eba661');
      box(x - 18, 252, 39, 24, '#fff1bb');
      light(x, 263, 66, 59, '#ffcb65b5');
    }
    // Upholstery, a planter and a chandelier near the glass create depth.
    for (let i = 0; i < 2; i++) {
      c.save();
      if (i) {
        c.translate(room, 0);
        c.scale(-1, 1);
      }
      ellipse(246, 439, 220, 23, '#101a20ae');
      box(67, 344, 292, 80, band(340, 71, '#628377', '#264448', '#0e222a'));
      box(76, 391, 288, 25, band(391, 25, '#486662', '#172e36'));
      for (const u of [69, 344]) {
        box(u, 373, 25, 49, '#182c31');
        box(u + 8, 422, 5, 13, '#cd955a');
      }
      box(140, 346, 2, 44, '#233135');
      box(270, 346, 2, 44, '#233135');
      box(100, 358, 38, 34, '#c4894b');
      box(297, 358, 38, 34, '#b06842');
      box(261, 411, 7, 41, '#a77947');
      ellipse(265, 450, 32, 4, '#77564c');
      ellipse(265, 410, 90, 9, '#ce9b72');
      palm(452, 418, 1.01);
      palm(44, 458, 1.32);
      c.restore();
    }
    for (const x of [206, 768, 1330]) {
      for (let i = -3; i <= 3; i++) {
        const u = x + 32 * i;
        const v = (x === 768 ? 66 : 157) - 18 * Math.abs(i) + rand() * 30;
        line(u, 0, u, v, 2, '#553925');
        box(u - 5, v - 18, 10, 10, '#b58e5a');
        light(u, v, 54, 54, '#ffb436a8');
        ellipse(u, v, 13, 13, '#ffefbc');
      }
    }
    box(0, 0, room, h, band(0, h, '#12283266', '#13455918', '#1028342b', '#0d172396'));
    for (let i = 0; i < 10; i++) {
      const x = rand() * room;
      line(x, 0, x - 300, h, 6 + rand() * 120, '#90dced0a');
    }
    const cx = room + 256;
    box(room, 0, 512, h, band(0, h, '#111f29', '#485347', '#152831', '#15252c'));
    light(cx, 201, 222, 250, '#ffb9589a');
    for (let x = room; x < w; x += 17) {
      box(x, 0, 9, h, '#20222a');
      box(x + 8, 0, 2, h, '#aa7d4b');
    }
    for (const r of [149, 159]) {
      c.strokeStyle = '#d8a358';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(cx, 232, r, 0, pi * 2);
      c.stroke();
    }
    palm(cx - 50, 481, 1.23);
    palm(cx + 54, 473, 0.86);
    for (let i = 0; i < 3; i++) box(room, 464 + 8 * i, 512, 4, '#39282b');
  }));
}
