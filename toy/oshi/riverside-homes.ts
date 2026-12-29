import { basic, paint, std } from './materials';
import type { mall } from './mall';
import { random, type Solid } from './world';
import { compact } from './mobile-profile';

// Upper storeys of the six riverside blocks. Work in the same local level
// frame as the existing windows. Do not redraw the shopfronts below or
// consume the shared street random sequence.
export function riversideHomes() {
  const ink = std('#273241');
  const soffit = std('#202e37');
  const stone = std('#8d8680');
  const ceramic = std('#aea89c');
  const rust = std('#86523e');
  const peacock = std('#24585b');
  const yellow = basic('#f0b96f');
  const milk = basic('#ffe5aa');
  const amber = basic('#cc8446');
  const ice = basic('#9ce2e1');
  const garden = std('#20463b');
  const shade = std('#302f3a');
  const bays = riverWindows();
  return (s: Solid, box: Parameters<typeof mall>[0]) => {
    if (s.type !== 'block' || s.z < 95 || s.z > 104 || s.x < -150 || s.x > 80) return;
    const { x, z, w, d, h } = s;
    const hotel = x === -67.5;
    const middle = x === -0.5;
    const blue = x === 31 || x === -107.5;
    const rows = Math.max(1, Math.round((h - 4.4) / 3.35));
    const storey = (h - 4.4) / rows;
    const axis = hotel ? rust : blue ? peacock : middle ? rust : stone;
    const crown = hotel ? milk : blue ? ice : yellow;
    const ledge = hotel ? 1.13 : middle ? 0.93 : blue ? 0.55 : 0.36;
    const depth = hotel || middle ? 0.74 : 0.54;
    const span = Math.max(3, Math.round(w / 4.3));
    const bay = w / span;
    const front = z + d / 2;
    const rim = (material: Parameters<typeof box>[0], y: number, height: number, size: number) => box(material, x, y, z, w + 2 * size, height, d + 2 * size);
    // A bright undercut and a separate top cap. Silhouettes vary, but
    // the long cornices are visible even looking back from the boat.
    rim(ink, h + 0.27, 0.24, ledge - 0.08);
    rim(crown, h + 0.44, 0.127, ledge - 0.05);
    rim(axis, h + 0.61, 0.23, ledge);
    if (hotel || middle) {
      rim(soffit, h + 0.87, 0.28, ledge * 0.5);
      rim(ceramic, h + 1.04, 0.15, ledge * 0.54);
    }
    const roof = h + (hotel || middle ? 1.1 : 0.72);
    const tower = hotel ? 4.73 : blue ? 3.25 : 2.54;
    const core = x + w * (middle ? 0.19 : blue ? -0.21 : 0);
    const cw = w * (hotel ? 0.54 : blue ? 0.29 : 0.36);
    const cd = d * (hotel ? 0.51 : 0.37);
    box(ink, core, roof + tower * 0.5, z, cw, tower, cd);
    box(axis, core, roof + tower, z, cw + 0.73, 0.38, cd + 0.69);
    box(crown, core, roof + tower - 0.24, z, cw + 0.35, 0.14, cd + 0.42);
    box(shade, core - 0.077 * cw, roof + tower + 0.48, z + 0.117, 0.76 * cw, 0.775, 0.72 * cd);
    const slats = Math.ceil(cw / 1.26);
    for (let i = 0; i < slats; i++) {
      const face = core + ((i - (slats - 1) / 2) * cw) / slats;
      box(i % 3 === 0 ? amber : stone, face, roof + tower * 0.48, z + cd / 2 + 0.042, 0.176, tower * 0.79, 0.102);
    }
    if (hotel) {
      for (const side of [-1, 1]) {
        box(soffit, core + side * cw * 0.41, roof + tower + 0.69, z, 2.13, 1.29, cd * 0.91);
        box(yellow, core + side * cw * 0.41, roof + tower + 1.39, z, 2.27, 0.144, cd * 0.94);
      }
    }
    if (blue && x > 0) {
      const mid = x - bay;
      box(peacock, mid, h * 0.5 + 2.26, front + 0.184, 0.93, h - 4.2, 0.73);
      for (const side of [-1, 1]) box(ice, mid + 0.29 * side, h * 0.5 + 2.41, front + 0.58, 0.069, h - 4.3, 0.066);
    }
    // Change the rhythm over each storefront. Corners wrap, intermediate
    // uprights line up with the true tile divisions of balcony.png.
    for (let j = 0; j <= span; j++) {
      const end = j === 0 || j === span;
      if (!end && !(middle || hotel || blue) && j % 3) continue;
      if (!end && blue && j % 2) continue;
      const bx = x + (j - span / 2) * bay;
      box(end ? axis : stone, bx, 2.39 + h / 2, front + 0.102, end ? 0.45 : 0.205, h - 4.37, end ? 0.44 : 0.21);
      if (end || hotel) box(
        end ? crown : amber,
        bx,
        2.57 + h / 2,
        front + (end ? 0.337 : 0.22),
        end ? 0.128 : 0.057,
        h - 4.84,
        0.055,
      );
    }
    for (const side of [-1, 1]) {
      const end = x + (side * w) / 2;
      const step = blue ? 2 : 3;
      for (let j = 0; j < rows; j += step) {
        box(axis, end + 0.111 * side, 4.72 + storey * j, z, 0.407, 0.178, d + 0.216);
        box(amber, end + 0.318 * side, 4.71 + storey * j, z, 0.037, 0.057, d + 0.275);
      }
    }
    for (let j = 0; j < rows; j++) {
      const y = 4.61 + j * storey;
      if (j === 0 || middle || hotel || (blue ? j % 2 : j % 3 === 0)) {
        box(axis, x, y, front + 0.163, w + 0.562, 0.194, 0.552);
        box(j === 0 || (hotel && j % 3 === 0) ? crown : ceramic, x, y - 0.086, front + 0.442, w + 0.577, 0.095, 0.053);
      }
      const which = (j * 5 + Math.round(Math.abs(x))) % span;
      const left = x + bay * (which + 0.5 - span / 2);
      if (!blue || j % 2) {
        box(soffit, left, y + 0.08, front + 0.47, bay - 0.21, 0.194, depth);
        box(garden, left, y + 0.31, front + 0.5 + depth * 0.25, bay * 0.78, 0.34, 0.29);
        box(axis, left, y + 0.2, front + 0.46 + depth * 0.5, bay * 0.92, 0.242, 0.096);
        if (!compact) for (const side of [-1, 1]) {
          box(garden, left + bay * 0.27 * side, y + 0.45, front + 0.66, 0.41, side < 0 ? 0.23 : 0.38, 0.3);
        }
      } else {
        box(peacock, left, y + storey - 0.386, front + 0.313, bay * 0.916, 0.281, 0.634);
        box(ice, left, y + storey - 0.565, front + 0.565, bay * 0.864, 0.082, 0.088);
      }
    }
    return hotel ? bays : undefined;
  };
}

// The west corner catches the last light from the opposite shore. Each
// window has its own room depth, curtains, reflected buildings and blinds.
// A single atlas (smaller on phones) wraps all four faces of the block.
function riverWindows() {
  const rng = random(583);
  return basic('#fff', paint(768, 672, c => {
    const dusk = c.createLinearGradient(0, 0, 0, 672);
    dusk.addColorStop(0, '#334e71');
    dusk.addColorStop(0.62, '#142941');
    dusk.addColorStop(1, '#091b31');
    c.fillStyle = dusk;
    c.fillRect(0, 0, 768, 672);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) {
      c.save();
      c.translate(i * 96, j * 96);
      const light = rng();
      const bright = light > 0.49;
      const warm = light > 0.13;
      const blind = rng();
      c.fillStyle = '#091725';
      c.fillRect(0, 0, 96, 14);
      c.fillRect(0, 84, 96, 12);
      const interior = c.createLinearGradient(0, 13, 0, 88);
      interior.addColorStop(0, bright ? '#966746' : '#1a2e4b');
      interior.addColorStop(0.28, bright ? '#ffde9e' : warm ? '#1e374a' : '#60848f');
      interior.addColorStop(0.8, bright ? '#976554' : '#152339');
      interior.addColorStop(1, '#19233a');
      c.fillStyle = interior;
      c.fillRect(3, 14, 90, 70);
      c.fillStyle = bright ? '#fff6c7' : '#818d9b';
      c.fillRect(29, 26, 36, bright ? 2.6 : 1.2);
      c.fillStyle = bright ? '#a66c44' : '#283c47';
      c.fillRect(24, 42, 16, 14);
      c.fillStyle = bright ? '#543a39' : '#172033';
      c.fillRect(50, 52, 25, 22);
      c.fillRect(4, 68, 91, 16);
      c.fillStyle = bright ? '#ffbe78' : '#1b2a3c';
      c.fillRect(36, 55, 3, 14);
      c.fillStyle = bright ? '#fff1af' : '#4f647a';
      c.fillRect(32, 51, 11, 8);
      for (const sign of [-1, 1]) {
        const reach = 4 + Math.floor(rng() * (blind > 0.54 ? 8 : 4));
        for (let col = 0; col < reach; col++) {
          c.fillStyle = bright ? ['#b2805b', '#d5a374', '#956647'][col % 3] : ['#324256', '#425266', '#202a3a'][col % 3];
          c.fillRect(sign < 0 ? 3 + col * 3 : 90 - col * 3, 15, 3.02, 67);
        }
      }
      for (let k = 0; k < 8; k++) {
        const top = 29 + Math.floor(35 * rng());
        const x = 4 + k * 11;
        c.fillStyle = bright ? '#21243929' : '#09193970';
        c.fillRect(x, top, 11, 84 - top);
        c.fillStyle = k % 2 ? '#faaf6640' : '#7fc6ff3f';
        for (let row = top + 2; row < 81; row += 5) if (rng() < 0.59) c.fillRect(x + 1, row, 7, 1.8);
      }
      c.fillStyle = '#0c1e33';
      for (const x of [2, 32, 64, 92]) c.fillRect(x, 13, 2.5, 73);
      c.fillRect(0, 34, 96, 1.9);
      c.fillRect(0, 62, 96, 2.2);
      c.fillStyle = '#6e7f89';
      c.fillRect(0, 86, 96, 1.5);
      c.fillStyle = '#644536';
      c.fillRect(0, 89, 96, 5);
      c.fillStyle = '#c5975f';
      c.fillRect(1, 0, 1.4, 96);
      c.restore();
    }
  }));
}
