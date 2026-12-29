import { gateX as cx, gateZ as cz, gateFlights } from './east-plan';
import * as T from 'three';
import { random, type Solid } from './world';
import { basic, paint, std } from './materials';
import { compact } from './mobile-profile';
import { watchtower } from './watchtower';
import type { mall } from './mall';

const pi = Math.PI;
const sides = [-1, 1];
// One wrapping material for the two wings, the intrados, the battlements
// and the flights. Stains belong to world heights, not individual blocks.
function brickwork() {
  const rnd = random(348);
  const stone = paint(1024, 512, (c, w, h) => {
    c.fillStyle = '#696663';
    c.fillRect(0, 0, w, h);
    const row = h / 20;
    const span = w / 14;
    for (let j = 0; j < 20; j++) {
      const offset = (j % 2) * 0.49 + rnd() * 0.23;
      let x = (offset - 1) * span;
      for (let k = 0; k < 15; k++) {
        const next = (k + offset + (k % 14 ? (rnd() - 0.5) * 0.23 : 0)) * span;
        const y = j * row;
        const v = 103 + 49 * rnd();
        const ochre = rnd() ** 3 * 24;
        c.fillStyle = `rgb(${v + ochre},${v + 1},${v + 4 - ochre * 0.52})`;
        c.beginPath();
        c.rect(x + 0.8, y + 0.64, next - x - 1.2, row - 1.3);
        c.fill();
        c.fillStyle = '#fff2d956';
        c.fillRect(x + 4, y + 0.8, next - x - 7, 1.45);
        c.fillStyle = '#191c255a';
        c.fillRect(x + 2, y + row - 2.09, next - x - 4, 1.73);
        x = next;
      }
    }
    for (let i = 0; i < (compact ? 2100 : 10400); i++) {
      c.fillStyle = ['#3f403d23', '#ffffec2c', '#2019111a', '#c2af8252'][i % 4];
      c.fillRect(rnd() * w, rnd() * h, 1 + rnd() ** 4 * 31, 1 + rnd() ** 2 * 7);
    }
    const data = c.getImageData(0, 0, c.canvas.width, c.canvas.height);
    for (let i = 0; i < data.data.length; i += 4) {
      const n = rnd() * 48 - 24;
      for (let j = 0; j < 3; j++) data.data[i + j] += n;
    }
    c.putImageData(data, 0, 0);
  });
  stone.wrapS = T.RepeatWrapping;
  stone.wrapT = T.RepeatWrapping;
  return new T.MeshStandardMaterial({ map: stone, bumpMap: compact ? null : stone, bumpScale: 0.022, roughness: 0.93, vertexColors: true });
}

// Horizontal inscriptions are read from the right when facing the wall.
export function tablet(text: string, gold: boolean) {
  return basic('#fff', paint(gold ? 512 : 288, 176, (c, w, h) => {
    c.fillStyle = gold ? '#28191b' : '#24262c';
    c.fillRect(0, 0, w, h);
    c.lineWidth = 4;
    c.strokeStyle = gold ? '#987148' : '#68605a';
    c.strokeRect(6, 6, w - 12, h - 12);
    c.lineWidth = 1.4;
    c.strokeRect(12, 12, w - 24, h - 24);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold 124px KaiTi, STKaiti, Kaiti SC, SimSun, serif';
    const ink = c.createLinearGradient(0, 20, 0, h);
    ink.addColorStop(0, gold ? '#ffcb6b' : '#fffce2');
    ink.addColorStop(0.42, gold ? '#fff1b4' : '#fffbe5');
    ink.addColorStop(1, gold ? '#c08a3b' : '#d6c7a8');
    Array.from(text).forEach((ch, i) => {
      const u = 14 + ((text.length - 0.5 - i) * (w - 28)) / text.length;
      c.fillStyle = '#0a0806';
      c.fillText(ch, u + 2, h / 2 + 5, 121);
      c.fillStyle = ink;
      c.fillText(ch, u, h / 2 + 3, 121);
    });
  }));
}

export function dongmen(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const randomBrick = random(1382);
  const masonry = brickwork();
  const coping = std('#9e9991');
  const oak = std('#432323');
  const cinnabar = std('#8a2c24');
  const brass = std('#ad7d3e');
  const amber = basic('#ffcb80');
  const gate = tablet('東門', false);
  // The small inscription stone is on the west side of the forecourt.
  // Leave the middle open for the arch, stairs and timing circles.
  const slab = std('#82796c');
  const etching = basic('#fff', paint(768, 288, c => {
    c.fillStyle = '#645a50'; c.fillRect(0, 0, 768, 288);
    c.fillStyle = '#d3c5aa'; c.fillRect(9, 9, 750, 270);
    for (let i = 0; i < 16000; i++) {
      c.fillStyle = i % 2 ? '#816c5528' : '#faf6de2e'; c.fillRect(randomBrick() * 768, randomBrick() * 288, 2, 3);
    }
    c.fillStyle = '#62332b'; c.font = 'bold 118px KaiTi,serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('东 门 城 楼', 384, 118);
    c.fillRect(74, 195, 620, 3); c.font = 'bold 36px serif';
    c.fillText('D O N G M E N    G A T E', 384, 234);
  }));
  cube(slab, 177.8, 0.13, 66.89, 3.32, 0.26, 1.12);
  cube(coping, 177.8, 0.382, 66.89, 3.17, 0.235, 1.036);
  blocks(177.8, 0.97, 66.89, 2.97, 1.04, 0.73);
  cube(coping, 177.8, 1.48, 66.89, 3.06, 0.085, 0.789);
  quad(etching, 177.8, 0.96, 67.27, 2.67, 0.926, 0);
  cube(slab, 178.055, 0.218, 65.665, 10.29, 0.431, 1.23);
  const leaves = [std('#50652b'), std('#294535'), std('#556535')];
  for (let i = 0; i < 41; i++) put(new T.DodecahedronGeometry(0.3 + randomBrick() * 0.126).scale(1, 0.85, 1.28)
      .rotateY(i).translate(173.2 + i * 0.241, 0.564, 65.5 + randomBrick() * 0.318), leaves[i % 3]);
  for (const f of [-1, 1]) {
    cube(oak, 177.8 + f * 1.319, 0.534, 67.414, 0.109, 0.15, 0.126);
    cube(amber, 177.8 + f * 1.319, 0.625, 67.414, 0.092, 0.033, 0.118);
  }
  pool(177.8, 0.031, 67.58, 6, 4, '#ffce8a');

  // Low hedges and stone pots leave room to dodge in front of the vault.
  for (const [x, z, w, d] of [[198.675, 65.4, 5.19, 0.7], [165.69, 73.06, 0.9, 6.7]]) {
    const horizontal = w > d;
    const count = horizontal ? 6 : 8;
    cube(slab, x, 0.146, z, w, 0.292, d);
    cube(coping, x, 0.337, z, w + 0.05, 0.098, d + 0.05);
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count - 0.5;
      const tx = x + (horizontal ? w * u : 0);
      const tz = z + (horizontal ? 0 : d * u);
      put(new T.CylinderGeometry(0.34, 0.237, 0.322, 12).translate(tx, 0.507, tz), oak);
      put(new T.CylinderGeometry(0.37, 0.345, 0.068, 12).translate(tx, 0.65, tz), brass);
      for (let j = 0; j < 9; j++) {
        const dir = j * 2.41;
        const b = 0.247 * randomBrick();
        put(new T.IcosahedronGeometry(0.188 + randomBrick() * 0.104, 0).scale(1, 0.8, 1).rotateY(dir)
          .translate(tx + b * Math.sin(dir), 0.787 + randomBrick() * 0.18, tz + b * Math.cos(dir)), leaves[j % 3]);
      }
    }
  }
  function lay(geo: T.BufferGeometry, vault = false) {
    const { position: p, normal: n, uv } = geo.attributes;
    const colors = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) - cx;
      const y = p.getY(i);
      const z = p.getZ(i) - cz;
      const tunnel = Math.abs(x) < 2.43 && Math.abs(z) < 4.504 && y < 3.9;
      const edge = Math.abs(n.getX(i)) > 0.56;
      let u = edge ? z : x;
      let v = Math.abs(n.getY(i)) > 0.65 ? z : y;
      if (vault && Math.abs(n.getZ(i)) < 0.5) {
        const angle = Math.atan2(y - 1.46, x);
        u = z;
        v = 1.46 + 2.4 * angle;
      }
      uv.setXY(i, u / 7.1, v / 3.55);
      const soot = y < 0.65 ? 0.43 * (1 - y / 0.65) ** 1.8 : 0;
      const aged = 0.05 * Math.sin(x * 2.64 + y) + 0.046 * Math.cos(x * 7.78 - 3 * y) + 0.064 * Math.sin(x * 0.79 + z * 2.2);
      const shade = tunnel ? 0.4 + 0.45 * (z / 4.5) ** 2 : 1;
      const tone = Math.max(0.21, 0.91 - soot + aged) * shade;
      colors.set([tone, tone * (1 + soot * 0.22), tone * (0.97 - soot * 0.5)], i * 3);
    }
    geo.setAttribute('color', new T.BufferAttribute(colors, 3));
    put(geo, masonry);
  }
  function blocks(x: number, y: number, z: number, w: number, h: number, d: number) {
    const outside = Math.abs(z - cz) > 4.25;
    lay(new T.BoxGeometry(w, h, d, Math.ceil(w / 0.82), outside ? 1 : Math.ceil(h / 0.55), d > 8 ? 6 : 1).translate(x, y, z));
  }

  // Continuous radial UVs wrap into the tunnel. The carved stones at
  // either mouth have an individually cut, recessed joint.
  const arch = new T.Shape();
  arch.moveTo(-2.4, 3.9);
  arch.lineTo(-2.4, 1.46);
  for (let i = 1; i <= 32; i++) arch.lineTo(-2.4 * Math.cos((i * pi) / 32), 1.46 + 2.4 * Math.sin((i * pi) / 32));
  arch.lineTo(2.4, 3.9);
  arch.closePath();
  lay(new T.ExtrudeGeometry(arch, { depth: 9, steps: 6, bevelEnabled: false }).translate(cx, 0, cz - 4.5), true);
  const rock = ['#8a8580', '#a39e95', '#b0a99a', '#928b81'].map(std);
  for (let i = 0; i < 27; i++) {
    const a = ((i + 0.024) * pi) / 27;
    const b = ((i + 0.976) * pi) / 27;
    const outline = new T.Shape();
    const out = i === 13 ? 2.79 : 2.704;
    outline.moveTo(2.4 * Math.cos(a), 2.4 * Math.sin(a));
    outline.lineTo(out * Math.cos(a), out * Math.sin(a));
    outline.lineTo(out * Math.cos(b), out * Math.sin(b));
    outline.lineTo(2.4 * Math.cos(b), 2.4 * Math.sin(b));
    outline.closePath();
    const block = new T.ExtrudeGeometry(outline, { depth: 0.2, bevelEnabled: false });
    for (const side of sides) put(block.clone().translate(cx, 1.46, cz + side * 4.495 - 0.1), rock[(i + (i % 3)) % 4]);
  }
  const uplight = basic('#fff', paint(128, 256, (c, w, h) => {
    c.translate(w / 2, h);
    c.scale(1, 4);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, w / 2);
    g.addColorStop(0, '#ffdc9c');
    g.addColorStop(0.37, '#ffb05c92');
    g.addColorStop(1, '#fa842700');
    c.fillStyle = g;
    c.fillRect(-w / 2, -h / 4, w, h / 4);
  }));
  uplight.transparent = true;
  uplight.blending = T.AdditiveBlending;
  uplight.depthWrite = false;
  uplight.opacity = 0.53;
  const gateLeaf = basic('#fff', paint(384, 384, (c, w, h) => {
    c.fillStyle = '#291717';
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 8; j++) {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#521f18');
      g.addColorStop(0.7, j % 3 ? '#923a23' : '#863023');
      g.addColorStop(1, '#3e1b16');
      c.fillStyle = g;
      c.fillRect(j * 48 + 2, 0, 46, h);
    }
    c.fillStyle = '#382824';
    for (const v of [18, 170, 340]) c.fillRect(0, v, w, 24);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
      const x = ((i + 0.5) * w) / 7;
      const y = 30 + 80.5 * j;
      const g = c.createRadialGradient(x - 2, y - 3, 1, x, y, 8);
      g.addColorStop(0, '#ffd99a');
      g.addColorStop(0.52, '#ae7532');
      g.addColorStop(1, '#301c14');
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, 8, 0, 2 * pi); c.fill();
    }
  }));
  for (const side of sides) {
    const front = side === 1 ? 0 : pi;
    const face = cz + side * 4.5;
    for (const dx of sides) {
      for (let i = 0; i < 5; i++) cube(rock[(i + 2) % 4], cx + dx * 2.55, 0.146 + 0.292 * i, face, 0.3, 0.279, 0.19);
      cube(rock[1], cx + dx * 2.58, 1.437, face, 0.41, 0.08, 0.28);
      cube(rock[0], cx + dx * 2.61, 0.176, face, 0.418, 0.35, 0.29);
    }
    cube(coping, cx, 4.62, face + side * 0.067, 1.47, 0.807, 0.18);
    quad(gate, cx, 4.62, face + side * 0.166, 1.35, 0.736, front);
    cube(rock[1], cx, 5.075, face + side * 0.04, 1.7, 0.095, 0.424);
    blocks(cx, 4.772, cz + 4.32 * side, 19, 0.544, 0.356);
    cube(coping, cx, 5.085, cz + 4.32 * side, 19.18, 0.09, 0.5);
    for (const x of [cx - 13, cx - 6.3, cx + 6.3, cx + 10.8]) {
      pool(x, 0.03, face + side * 0.26, 6.9, 3.9, '#ffab5d');
      cube(oak, x, 0.109, face + side * 0.231, 0.58, 0.205, 0.238);
      cube(amber, x, 0.223, face + side * 0.21, 0.45, 0.033, 0.174);
      quad(uplight, x, 2.212, face + side * 0.016, 3.75, 4.377, front);
    }
    // Folded leaves sit against the sides of the opening. Retain the
    // original collision width, even when sprinting round the corner.
    const tx = cx + side * 2.393;
    const turn = -(side * pi) / 2;
    quad(gateLeaf, tx, 0.98, cz + 2.14, 2.42, 1.944, turn);
    for (const v of [0.096, 1.916]) cube(oak, tx, v, cz + 2.14, 0.054, 0.122, 2.445);
    for (const v of [0.932, 3.35]) cube(oak, tx, 0.976, cz + v, 0.059, 1.94, 0.085);
    put(new T.TorusGeometry(0.116, 0.018, 5, 15).rotateY(turn).translate(tx - side * 0.035, 1.095, cz + 1.42), brass);
    put(new T.DodecahedronGeometry(0.091).translate(tx - side * 0.032, 1.21, cz + 1.42), brass);
    for (const dz of [-3.4, -0.09]) {
      cube(rock[0], tx, 0.33, cz + dz, 0.13, 0.6, 0.28);
      cube(amber, tx - side * 0.077, 0.333, cz + dz, 0.029, 0.42, 0.164);
      pool(tx, 0.025, cz + dz, 3.98, 2.5, '#ffb858');
      quad(uplight, tx - side * 0.017, 0.842, cz + dz, 2.32, 1.624, turn);
    }
  }
  // The east flight climbs the bank as well as the wall. Keep the stone
  // nosings horizontal while staying within 6.3 cm of the collision tread.
  for (const { x, z, dz, width } of gateFlights) {
    for (const wing of sides) {
      const tx = x + wing * (width / 2 - 0.092);
      for (let i = 0; i <= 6; i++) {
        const tz = z + dz * i * 2;
        const y = i * 0.75;
        cube(rock[3], tx, y + 0.432, tz, 0.232, 0.95, 0.232);
        cube(rock[1], tx, y + 0.873, tz, 0.287, 0.087, 0.287);
        put(new T.CylinderGeometry(0.041, 0.187, 0.155, 4).rotateY(pi / 4).translate(tx, y + 0.991, tz), coping);
        if (!(i % 2)) cube(amber, tx - wing * 0.12, y + 0.485, tz, 0.022, 0.175, 0.099);
      }
      for (const [elev, high, thick] of [[0.075, 0.25, 0.257], [0.375, 0.406, 0.12], [0.702, 0.13, 0.216]]) {
        const beam = new T.BoxGeometry(thick, high, 12);
        const p = beam.attributes.position;
        for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + dz * p.getZ(i) * 0.375);
        beam.computeVertexNormals();
        put(beam.translate(tx, 2.25 + elev, z + 6 * dz), elev === 0.375 ? rock[3] : coping);
      }
    }
  }
  watchtower(cube, quad, pool, put, tablet('出乎震', true));
  return ({ x, y, z, w, h, d, type }: Solid) => {
    if (type === 'rampart') blocks(x, y + h * 0.5, z, w, h, d);
    else if (type === 'stair' && gateFlights.some((a) => a.x === x && (z - a.z) * a.dz > 0 && (z - a.z) * a.dz < 12)) {
      const tread = new T.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
      const p = tread.attributes.position;
      if (x > cx) for (let i = 0; i < p.count; i++) if (p.getY(i) > y + 0.001) {
        p.setY(i, p.getY(i) + (p.getZ(i) - z) * 0.315);
      }
      tread.computeVertexNormals();
      lay(tread);
      const south = x > cx ? 1 : -1;
      const cap = x > cx ? 0.054 : 0;
      cube(coping, x, y + h + cap - 0.027, z + south * (d / 2 - 0.018), w, 0.069, 0.06);
    } else if (type === 'merlon') {
      blocks(x, y + 0.33, z, w, 0.66, d);
      for (let i = 0.6; i < w; i += 1.6) {
        const tx = x - w / 2 + i;
        blocks(tx, y + 0.82, z, 0.97, 0.34, d + 0.06);
        cube(rock[3], tx, y + 0.996, z, 1.06, 0.09, d + 0.102);
      }
      cube(coping, x, y + 0.66, z, w, 0.06, d + 0.1);
    } else if (type === 'lacquer') {
      put(new T.CylinderGeometry(0.241, 0.27, h, 16).translate(x, y + h / 2, z), cinnabar);
      cube(rock[3], x, y + 0.118, z, 0.755, 0.236, 0.755);
      put(new T.CylinderGeometry(0.294, 0.385, 0.278, 12).translate(x, y + 0.364, z), coping);
      for (const v of [0.503, 3.376]) put(new T.CylinderGeometry(0.29, 0.29, 0.075, 16).translate(x, y + v, z), brass);
      for (let i = 0; i < 3; i++) cube(oak, x, y + 3.52 + i * 0.21, z, 0.8 + i * 0.4, 0.19, 0.35, i === 1 ? pi / 2 : 0);
    } else if (type !== 'pavilion') return false;
    return true;
  };
}
