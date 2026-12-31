import { hereBit } from './flags';
import * as T from 'three';
import { beach, OPEN } from './atlas';
import { Batch, group, place, tau, tint, type V } from './paint';
import { clamp, distance, ground, type Point } from './island';
import { copper, catchShape, cup, redStock, seasideDish, tart } from './craft';
import { party } from './orders';
import { devices } from './routebook';
import type { Builder } from './garden';
import type { Session } from './session';
import {
  arrived,
  changedMind,
  courier,
  fishPoint,
  flightTimes,
  flights,
  jug,
  ladles,
  launch,
  nests,
  offset,
  onTray,
  packet,
  pantry,
  photoSpot,
  plateFor,
  presses,
  sand,
  seats,
  served,
  shoals,
  sizeWanted,
  springPot,
  spuds,
  standee,
  wok,
} from './supper';

const { PI, sin, cos, atan2 } = Math;
const coral = 0xed4c32;
const blue = 0x168abc;
const butter = 0xffbe35;
const cream = 0xfff7dc;
const wood = 0x914e31;
const ochre = 0xe79943;
const green = 0x269574;
const ink = 0x392e3f;
const face = (cam: T.Camera, p: Point) => atan2(cam.position.x - p.x, cam.position.z + p.z);
const floor = (p: Point) => ground(p.x, p.z);

function umbrella(b: Batch, x: number, z: number, r: number, c: number, h = 1.64 * r, base = -0.36) {
  b.pole(x, base, z, h - base + 0.1, r * 0.044, r * 0.031, wood);
  for (let j = 0; j < 12; j++) {
    const dye = j % 2 ? c : cream;
    const a = (j * PI) / 6;
    const at = (f: number, d: number, y: number): V => [
      x + r * d * cos(a + (f * PI) / 6),
      h + r * y,
      z + r * d * sin(a + (f * PI) / 6),
    ];
    for (const side of [0, 0.5]) {
      const u = side;
      const v = u + 0.5;
      b.tri([x, h, z], at(u, 0.67, -0.19), at(v, 0.67, -0.19), dye);
      b.tri(at(u, 0.67, -0.19), at(u, 1, -0.42), at(v, 1, -0.42), dye);
      b.tri(at(u, 0.67, -0.19), at(v, 1, -0.42), at(v, 0.67, -0.19), dye);
      b.tri(at(u, 1, -0.42), at(v, 1, -0.42), at(0.5, 1, -0.56), tint(dye, 0.94));
    }
  }
  b.oval(x, h + 0.085, z, r * 0.083, r * 0.082, r * 0.081, butter);
}

function basket(b: Batch, x: number, z: number, r: number, color: number) {
  b.pole(x, -0.17, z, r * 0.68 + 0.17, r * 0.68, r, wood, 12);
  for (let j = 0; j < 3; j++) b.pole(
      x,
      r * (0.145 + j * 0.196),
      z,
      r * 0.105,
      r * (0.86 + 0.07 * j),
      r * (0.884 + 0.07 * j),
      j === 2 ? color : ochre,
      12,
    );
  b.pole(x, r * 0.68, z, 0.06, r * 0.94, r * 0.94, cream, 12);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) b.oval(
        x + side * (1.09 + j * 0.13) * r,
        (0.35 + j * 0.19) * r,
        z,
        (0.29 + j * 0.106) * r,
        0.154 * r,
        0.26 * r,
        j === 0 ? 0xffd479 : cream,
        7,
        4,
        0,
        side * 0.46,
      );
  }
}

function potato(b: Batch, x: number, y: number, z: number, r: number) {
  b.oval(x, y, z, r, 0.72 * r, 0.71 * r, 0xeb9d45, 10, 7, 0.09, 0.14);
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4;
    b.oval(
      x + r * 0.77 * cos(a),
      y + r * (0.366 + 0.112 * cos(a)),
      z + r * 0.57 * sin(a),
      r * 0.089,
      r * 0.061,
      r * 0.085,
      0x9d5422,
      5,
      3,
    );
  }
}

function foot(b: Batch, x: number, y: number, z: number, r: number, c: number, a: number) {
  for (const d of [-0.72, 0, 0.72]) {
    b.tube([x, y, z], [x + r * sin(a + d), y + 0.005, z + r * cos(a + d)], r * 0.21, r * 0.128, c, 5);
  }
}

export function track(b: Batch, x: number, y: number, z: number, r: number, c: number, a: number) {
  // Separated little toes stay distinct when viewed almost edge-on.
  b.oval(x, y, z, r * 0.278, r * 0.071, r * 0.278, c, 7, 4);
  for (const d of [-0.782, 0, 0.782]) {
    const u = sin(a + d);
    const v = cos(a + d);
    const point = (k: number): V => {
      const along = r * (0.657 + (d ? 0.264 : 0.356) * cos((k * PI) / 4));
      const side = r * 0.166 * sin((k * PI) / 4);
      return [x + along * u + side * v, y, z + along * v - side * u];
    };
    const center: V = [x + 0.657 * r * u, y + 0.047, z + 0.657 * r * v];
    for (let k = 0; k < 8; k++) b.tri(center, point(k), point(k + 1), c);
  }
}

function puff(b: Batch, radius: number, color: number) {
  b.oval(0, 0, 0, radius, radius, radius * 0.245, color, 16, 8);
  b.oval(0, 0, 0, radius * 0.925, radius * 0.925, radius * 0.27, cream, 16, 8);
  b.oval(radius * 0.26, -radius, 0, 0.21, 0.21, 0.17, cream);
  b.oval(radius * 0.41, -radius - 0.32, 0, 0.11, 0.11, 0.11, cream);
}

// The bone, striped fish and knotted bag distinguish ingredients by shape.
function drumstick(b: Batch, x: number, y: number, z: number, s: number) {
  b.tube([x, y, z], [x + 0.72 * s, y + 0.52 * s, z], 0.112 * s, 0.08 * s, cream);
  for (const k of [-1, 1]) {
    b.oval(x + (0.71 + k * 0.064) * s, y + (0.53 - k * 0.084) * s, z, 0.129 * s, 0.122 * s, 0.13 * s, cream);
  }
  b.oval(x - 0.157 * s, y - 0.068 * s, z, s * 0.604, s * 0.427, s * 0.44, 0xc35c22, 10, 6, 0.045, 0.55);
  b.oval(x + 0.205 * s, y + 0.182 * s, z, s * 0.288, s * 0.242, s * 0.279, 0xec822b, 7, 4, 0, 0.52);
  b.oval(x - 0.334 * s, y + 0.171 * s, z, s * 0.261, s * 0.117, s * 0.318, 0xffad43, 8, 4, 0, 0.59);
}

// A bent wicker handle with a carved keepsake of the receiving kitchen.
// The two empty baskets on the blanket carry the same pair of carvings.
function hamper(b: Batch, x: number, z: number, r: number, fish: boolean) {
  basket(b, x, z, r, fish ? blue : coral);
  const arch = (i: number): V => [
    x + r * 0.86 * cos((i * PI) / 10),
    r * (0.56 + 1.36 * sin((i * PI) / 10)),
    z + r * 0.59 * sin((i * PI) / 10),
  ];
  for (let i = 0; i < 10; i++) b.tube(arch(i), arch(i + 1), 0.09 * r, 0.09 * r, i % 3 ? wood : ochre, 6, false);
  const height = r * 1.76;
  const back = z + r * 0.55;
  b.pole(x, height, back, r * 0.24, r * 0.39, r * 0.49, fish ? blue : 0xb94421, 11);
  b.pole(x, height + 0.23 * r, back, r * 0.066, r * 0.51, r * 0.51, fish ? 0xa6e8ee : butter, 11);
  b.box(x, height + 0.174 * r, back, r * 1.31, r * 0.094, r * 0.19, ink);
  if (fish) catchShape(b, x, height + 0.404 * r, back, r * 0.92, 1);
  else drumstick(b, x, height + 0.463 * r, back, r * 0.514);
}

function fishSample(b: Batch, size: number) {
  // The upturned pot lid is a gauge. Both sides show the actual length
  // in the pond, including the one to three bars on the fish's back.
  b.tube([0, 0, -0.093], [0, 0, 0.093], 1.964, 1.964, blue, 28);
  b.tube([0, 0, -0.099], [0, 0, 0.099], 1.789, 1.789, 0x96d8dc, 28);
  b.tube([0, 0, -0.107], [0, 0, 0.107], 1.639, 1.639, cream, 28);
  b.box(0, -1.925, 0, 1.066, 0.274, 0.4, wood);
  b.box(0, 2.147, 0, 1.05, 0.17, 0.293, wood);
  for (const side of [-1, 1]) {
    b.box(0.416 * side, 1.974, 0, 0.136, 0.416, 0.228, wood);
    b.box(side * 0.988 * [0.74, 1, 1.27][size], -0.78, 0, 0.064, 0.308, 0.241, blue);
  }
  b.box(0, -0.852, 0, 1.997 * [0.74, 1, 1.27][size], 0.061, 0.241, blue);
  catchShape(b, 0, 0, 0, 1.93, size);
}

function incoming(b: Batch, broth: boolean) {
  // Matching miniature winged baskets are clipped to the pot handles.
  basket(b, 0, 0, 0.771, broth ? blue : coral);
  if (broth) redStock(b, 0, 0.586, 0, 1.67);
  else potato(b, 0, 1.084, 0, 0.822);
}
type Add = (x: number, z: number, detail: number, build: Builder, distant?: Builder, limit?: number) => void;
export function picnicGarden(root: T.Group, add: Add, cover: T.Material, bloom: T.Material, small: boolean) {
  const register = (p: Point, make: Builder, far?: Builder, reach = 179) => add(p.x, p.z, small ? 60 : 83, make, far, reach);
  const mesh = (parent: T.Object3D, draw: (b: Batch) => void, material = cover) => {
    const b = new Batch(small);
    draw(b);
    return b.mesh(material, parent);
  };
  const staticProp =
    (draw: (b: Batch) => void): Builder => (at) => {
      mesh(at, draw);
      return undefined;
    };
  const stockFor = (p: Point) => devices[OPEN].find((q) => q.device === 'supper' && q.x === p.x && q.z === p.z)!.id;

  // Under the launch parasol at the overlook, a trail of webbed footprints
  // turns back towards the matching big umbrella on the sand.
  register(
    standee,
    staticProp((b) => {
      umbrella(b, 0, 0.86, 2.26, coral);
      for (let j = 0; j < 27; j++) {
        const x = 0.34 * j + (j % 2 ? 0.47 : -0.47) + 1.23 * sin(j * 0.39);
        const z = -3.28 - 2.52 * j;
        const y = floor(offset(standee, x, z)) - floor(standee);
        foot(b, x, y + 0.079, z, 0.77, j % 2 ? 0xe1752c : 0xffcf49, PI - 0.2);
      }
    }),
  );

  // Sand moulds are a little lower than the bird's knee once stamped.
  for (const [i, q] of sand.entries()) register(q, (at) => {
      const c = [coral, butter, blue][i];
      const mold = mesh(at, (b) => {
        b.pole(0, -0.08, 0, 1.21, 0.89, 0.664, c, 12);
        b.pole(0, 0.07, 0, 0.142, 0.96, 0.96, cream, 12);
        b.pole(0, 1.123, 0, 0.053, 0.59, 0.59, cream, 12);
        b.tube([-0.69, 0.83, 0], [0, 1.76, 0], 0.067, 0.067, wood);
        b.tube([0, 1.76, 0], [0.69, 0.83, 0], 0.067, 0.067, wood);
        track(b, 0, 1.186, 0.21, 0.493, wood, PI);
        for (const side of [-1, 1]) {
          // The little beach bucket leaves the crenellated edge it bears.
          b.box(0, 0.542, side * 0.783, 0.73, 0.267, 0.114, cream);
          for (const j of [-1, 0, 1]) b.box(j * 0.283, 0.746, side * 0.753, 0.166, 0.174, 0.121, cream);
        }
      });
      const tower = mesh(at, (b) => {
        b.box(0, 0.27, 0, 4.32, 0.58, 1.18, 0xebb654);
        b.pole(0, 0.48, 0, 0.7, 1.09, 0.84, 0xffce71, 9);
        for (let j = 0; j < 6; j++) b.box(cos((j * PI) / 3) * 0.68, 1.26, sin((j * PI) / 3) * 0.68, 0.38, 0.34, 0.37, 0xffdd94);
        b.pole(0, 1.13, 0, 1.26, 0.047, 0.047, wood);
        b.tri([0, 2.41, 0], [0, 1.81, 0], [0.89, 2.19, 0.636], c);
        // Follow the tracks across all three walls, including gaps.
        for (const side of [-1, 1]) {
          track(b, 1.586 * side - 0.242, 0.599, side * 0.096, 0.608, 0x984921, PI / 2);
          track(b, 0.054 + 0.126 * side, 0.09, side * 2.29, 0.68, 0xb57036, side > 0 ? PI : 0);
        }
      });
      const tracks = mesh(at, (b) => {
        b.oval(0, 0, 0, 2.24, 0.14, 1.16, 0xffca64, 13, 5);
        for (const side of [-1, 1]) track(b, -0.37 + side * 0.74, 0.142, side * 0.184, 0.65, 0xb67433, PI / 2);
        for (let j = 0; j < 7; j++) b.oval(cos(j) * 1.47, 0.063, sin(j) * 1.19, 0.21, 0.17, 0.221, 0xffdb96, 6, 4);
      });
      tower.visible = false;
      let stamp = -10;
      return (session, w, _cam, t) => {
        const { built, prints } = w.supper!;
        mold.visible = !hereBit(built, i);
        mold.rotation.z = sin(t * 2 + i) * 0.078;
        if (tower.visible && !mold.visible && hereBit(prints, i)) stamp = session.t.elapsed;
        tower.visible = !mold.visible && !hereBit(prints, i);
        tracks.visible = hereBit(prints, i);
        const hit = sin(PI * clamp((session.t.elapsed - stamp) / 0.42));
        tracks.scale.set(1 + hit * 0.21, 1 + hit * 1.8, 1 + hit * 0.31);
      };
    });

  const shore = (b: Batch) => {
    umbrella(b, 0, 0, 3.54, coral, 8.38);
    // Fringe and a faded gingham weave rather than a floor or a booth.
    for (let j = 0; j < 7; j++) for (let k = 0; k < 13; k++) {
        const c = [cream, 0xffb995, 0xe55e42][(j % 2) + (k % 2)];
        b.box(k - 6, 0.023, j - 3, 1.003, 0.053, 1.003, c);
      }
    for (const d of [-1, 1]) for (let j = 0; j < 22; j++) b.box(d * 6.62, 0.06, -3.34 + 0.32 * j, 0.31, 0.057, 0.136, cream);
    for (const d of [-1, 1]) {
      hamper(b, d * 10.5, 6, 1.41, d > 0);
      b.pole(d * 4.6, 0.033, -1.4, 0.696, 0.73, 0.71, wood);
      b.pole(d * 4.6, 0.716, -1.4, 0.13, 1.21, 1.25, 0xf1a74b, 13);
      b.pole(d * 4.6, 0.838, -1.4, 0.086, 1.055, 1.019, cream, 13);
    }
    const x = jug.x - beach.x;
    const z = jug.z - beach.z;
    b.pole(x, -0.09, z, 0.89, 1.33, 1.27, wood, 12);
    b.pole(x, 0.76, z, 0.15, 1.4, 1.4, 0xf6b86d, 12);
    cup(b, x, 0.916, z, 2.51, false);
  };
  register(
    beach,
    (at) => {
      mesh(at, shore);
      const camera = mesh(at, (b) => {
        puff(b, 1.07, green);
        b.box(0, 0, -0.38, 1.44, 0.91, 0.32, 0x244644);
        b.box(0, 0.47, -0.38, 0.63, 0.28, 0.31, green);
        b.box(0.44, 0.49, -0.4, 0.21, 0.14, 0.17, coral);
        b.tube([0, 0, -0.47], [0, 0, -0.59], 0.394, 0.394, cream, 12);
        b.tube([0, 0, -0.59], [0, 0, -0.68], 0.29, 0.264, blue, 12);
        b.oval(0.097, 0.107, -0.69, 0.075, 0.069, 0.031, cream);
      });
      const treats = mesh(at, (b) => {
        for (const d of [-1, 1]) {
          b.box(d * 2.16, 0.186, 0.97, 2.24, 0.22, 2.05, cream);
          for (let j = 0; j < 4; j++) tart(b, d * (1.67 + (j % 2) * 0.96), 0.308, 0.54 + Math.floor(j / 2) * 0.88, 2.74);
          cup(b, d * 2.15, 0.047, -1.07, 1.39, d > 0);
        }
      });
      const trays = nests.map((q, i) => mesh(at, (b) => seasideDish(b, q.x - beach.x, 1.05, 6, 2.94, !!i)));
      const ribbon = mesh(at, (b) => {
        for (const d of [-1, 1]) for (let j = 0; j < 3; j++) {
            const high = 7 + j * 0.63;
            const end: V = [d * (6.65 + j * 0.91), high, 3 + 0.57 * j];
            b.tube([d * 6.41, 0, 3.45], end, 0.027, 0.022, cream, 4);
            b.oval(...end, 0.671, 0.84, 0.67, [butter, coral, green][j], 9, 7);
          }
      });
      const diners = seats.map((q, i) => {
        const chair = group(at, q.x - beach.x, 0, q.z - beach.z);
        const { body, expressions } = party(i ? 2 : 0, cover, chair);
        body.scale.setScalar(1.27);
        body.rotation.y = i ? 0.27 : -0.27;
        const thought = mesh(chair, (b) => puff(b, 1.285, wood));
        const wish = [false, true].map((fish) => mesh(thought, (b) => seasideDish(b, 0, -0.41, -0.52, 1.8, fish)));
        const cooked = [false, true].map((fish) => mesh(chair, (b) => seasideDish(b, 0, 0.95, 0, 1.88, fish)));
        const noFish = mesh(thought, (b) => {
          b.oval(1.45, 0.79, 0, 0.695, 0.673, 0.26, cream, 12, 7);
          catchShape(b, 1.45, 0.78, -0.28, 0.99, 1);
          b.tube([1, 0.33, -0.48], [1.9, 1.24, -0.48], 0.087, 0.086, coral);
        });
        const heart = mesh(
          chair,
          (b) => {
            for (const d of [-1, 1]) b.oval(0.199 * d, 0, 0, 0.315, 0.49, 0.19, coral, 10, 7, 0, -d * 0.64);
          },
          bloom,
        );
        return (session: Session, cam: T.Camera, t: number) => {
          const s = session.t.trek!.supper!;
          const plate = plateFor(session.t.seed, i);
          const yes = hereBit(s.served, plate);
          expressions[0].visible = !yes;
          thought.visible = !yes;
          expressions[1].visible = yes;
          heart.visible = yes;
          const order = changedMind(s) ? plate : 1;
          noFish.visible = order === 0;
          for (let dish = 0; dish < 2; dish++) {
            wish[dish].visible = order === dish;
            cooked[dish].visible = yes && dish === plate;
          }
          const beat = Math.max(sin(t * 3.72 + i), 0);
          place(body, 0, 0.085 + beat * (yes ? 0.46 : 0.08), -1.97);
          body.rotation.z = sin(t * 2.6 + i) * (yes ? 0.196 : 0.061);
          const icon = yes ? heart : thought;
          place(icon, i ? 0.26 : -0.26, (yes ? 3.62 : 4.42) + beat * 0.18, -1.92);
          icon.rotation.y = face(cam, offset(q, 0, -1.92));
        };
      });
      return (session, w, cam, t) => {
        const s = w.supper!;
        treats.visible = served(s);
        ribbon.visible = treats.visible;
        camera.visible = treats.visible && !cam.userData.seaside && distance(photoSpot, session.me.body) > 2.33;
        camera.rotation.y = face(cam, photoSpot);
        place(camera, 0, 3.23 + sin(t * 2.07) * 0.14, photoSpot.z - beach.z);
        ribbon.rotation.z = 0.023 * sin(t * 1.26);
        diners.forEach((update) => update(session, cam, t));
        trays.forEach((v, i) => {
          v.visible = onTray(s, i, session.t.elapsed);
          v.position.y = 0.142 + 0.142 * sin(t * 2.6 + i);
        });
      };
    },
    staticProp((b) => {
      umbrella(b, 0, 0, 3.54, coral, 8.38);
      b.box(0, 0.065, 0, 13, 0.11, 7, 0xffb995);
      for (const d of [-1, 1]) basket(b, d * 10.5, 6, 1.41, d < 0 ? coral : blue);
    }),
    214,
  );

  const hilltop = (b: Batch) => {
    for (let j = 0; j < 6; j++) {
      const d = j < 3 ? j - 1 : j < 5 ? j - 3.5 : 0;
      potato(b, -6.09 + d * 1.054, j < 3 ? 0.39 : j < 5 ? 1.03 : 1.71, -2.86 + 0.21 * sin(j), 0.721);
    }
    for (const q of presses) {
      const x = q.x - spuds.x;
      const z = q.z - spuds.z;
      b.pole(x, -0.14, z, 0.31, 2.08, 2.12, wood, 15);
      b.pole(x, 0.17, z, 0.077, 1.98, 1.98, 0xf6cd88, 15);
      b.pole(x, 0.248, z, 0.035, 1.7, 1.7, 0xa95629, 15);
    }
  };
  register(
    spuds,
    (at) => {
      mesh(at, hilltop);
      const receiver = mesh(at, (b) => hamper(b, 0, -3.34, 1.6, false));
      const presses3d = presses.map((q, i) => {
        const pivot = group(at, q.x - spuds.x, 0, q.z - spuds.z);
        const tuber = mesh(pivot, (b) => {
          for (let j = 0; j < 3; j++) potato(b, 0.76 * sin((j * tau) / 3), 0.62, 0.76 * cos((j * tau) / 3), 0.76);
        });
        const lid = mesh(pivot, (b) => {
          b.pole(0, -2.13, 0, 1.92, 0.163, 0.151, wood, 7);
          b.pole(0, -0.273, 0, 0.209, 1.53, 1.53, 0x813c23, 14);
          b.pole(0, -0.069, 0, 0.079, 1.402, 1.406, 0xffde87, 14);
          for (const d of [-1, 1]) track(b, d * 0.561, 0.058, -0.39, 0.732, ink, d * 0.187);
        });
        const mash = mesh(pivot, (b) => {
          b.pole(0, 0.26, 0, 0.1, 1.75, 1.76, 0xffeb86, 14);
          for (let j = 0; j < 8; j++) b.oval(
              1.4 * cos((j * PI) / 4),
              0.31,
              1.4 * sin((j * PI) / 4),
              0.47,
              0.15 + (j % 2) * 0.09,
              0.47,
              butter,
              8,
              4,
            );
          track(b, 0, 0.42, -0.37, 1.11, green, 0);
        });
        const scoop = mesh(at, (b) => {
          b.oval(0, 0, 0, 0.474, 0.367, 0.458, butter, 9, 5, 0.078);
          b.oval(0.128, 0.155, 0, 0.297, 0.253, 0.341, 0xffe78b, 7, 4);
        });
        let pressed = -10;
        let before: boolean | undefined;
        return (hit: boolean, now: number, t: number) => {
          if (hit && before === false) pressed = now;
          before = hit;
          const age = now - pressed;
          const pulse = (t * 0.45 + i * 0.28) % 1;
          const f = clamp(pulse * 2);
          const hop = 4 * f * (1 - f);
          tuber.visible = !hit;
          lid.visible = !hit || age < 0.173;
          lid.position.y = hit ? 1.17 - 0.77 * clamp(age / 0.173) : 1.17 + hop * 1.28;
          // Rock both ways so the prints also appear to hikers from uphill.
          lid.rotation.x = hop * 0.71 * sin(tau * f);
          mash.visible = hit;
          mash.scale.y = 1 + 0.44 * sin(PI * clamp(age / 0.4));
          scoop.visible = hit && (receiver.visible || age < 0.48);
          const u = clamp(age / 0.48);
          const x = (q.x - spuds.x) * (1 - u) + (i - 1) * 0.843 * u;
          const z = (q.z - spuds.z) * (1 - u) - 3.41 * u;
          place(scoop, x, 0.53 + 0.87 * u + 2.24 * sin(PI * u), z);
        };
      });
      return (session, w, cam, t) => {
        const { mash, sent } = w.supper!;
        const now = session.t.elapsed;
        receiver.visible = sent[0] < 0;
        presses3d.forEach((update, i) => update(hereBit(mash, i), now, t));
      };
    },
    staticProp(hilltop),
  );

  const hearth = (b: Batch) => {
    b.pole(0, -0.16, 0, 0.5, 2.43, 2.13, wood, 15);
    copper(b, 0, 0.29, 0, 5.61, true);
    for (const q of ladles) {
      const x = q.x - wok.x;
      const z = q.z - wok.z;
      b.pole(x, -0.07, z, 0.203, 2.05, 1.99, wood, 12);
      b.pole(x, 0.134, z, 0.042, 1.83, 1.83, 0xf1ba70, 12);
      // A walking gait on the rim leads around the wok in either direction.
      const a = atan2(x, z) + PI / 2;
      for (const d of [-1, 1]) {
        const step = d * 0.67 - 0.41;
        track(b, x + sin(a) * step + d * 0.33 * cos(a), 0.217, z + cos(a) * step - d * 0.33 * sin(a), 0.89, wood, a);
      }
    }
  };
  register(
    wok,
    (at) => {
      mesh(at, hearth);
      const spoon = mesh(at, (b) => {
        b.oval(0, 2.1, 1.55, 0.721, 0.25, 0.65, 0x50352c, 11);
        b.tube([0, 2.1, 1.75], [0, 4.94, 2.94], 0.167, 0.146, wood);
        b.tube([0, 4.61, 2.81], [0, 5.29, 3.12], 0.22, 0.19, butter);
      });
      const chicken = mesh(at, (b) => drumstick(b, 0, 0, 0, 1.51));
      const pads = ladles.map((q) => mesh(at, (b) => {
          const x = q.x - wok.x;
          const z = q.z - wok.z;
          b.pole(x, 0.221, z, 0.17, 1.82, 1.8, green, 12);
          track(b, x, 0.42, z, 1.07, cream, atan2(x, z) + PI / 2);
        }),);
      const coating = mesh(at, (b) => {
        for (let j = 0; j < 9; j++) b.oval(cos((j * tau) / 9) * 1.45, 1.87, sin((j * tau) / 9) * 1.45, 0.62, 0.256, 0.64, butter);
      });
      const sample = mesh(at, (b) => incoming(b, false));
      place(sample, -2.883, 1.64, 0);
      const picnic = mesh(at, (b) => umbrella(b, 2.67, 0, 1.48, coral, 4.43, 1.27));
      let before: number | undefined;
      let tossed = -10;
      let angle = 0;
      return (session, w, cam, t, dt) => {
        const s = w.supper!;
        const now = session.t.elapsed;
        const added = s.stir - (before ?? 0);
        if (added > 0 && before !== undefined) tossed = now;
        if (added > 0) angle = (Math.floor(Math.log2(added)) * PI) / 4;
        before = s.stir;
        pads.forEach((pad, i) => {
          pad.visible = hereBit(s.stir, i);
        });
        const delta = -angle - spoon.rotation.y;
        spoon.rotation.y += atan2(sin(delta), cos(delta)) * (1 - Math.exp(-9 * dt));
        const toss = sin(PI * clamp((now - tossed) / 0.49));
        spoon.position.y = 0.174 * sin(t * 4.68) + toss * 0.56;
        place(chicken, 0.57, 2.631 + 1.52 * toss + 0.071 * sin(t * 2.4), -0.93);
        chicken.rotation.z = toss * 0.68;
        sample.visible = !arrived(s, 0, now);
        picnic.visible = s.sent[2] >= 0;
        chicken.visible = !picnic.visible;
        coating.visible = !sample.visible && !picnic.visible;
      };
    },
    staticProp(hearth),
  );

  const packing = (b: Batch) => {
    const x = packet.x - pantry.x;
    b.pole(x, -0.3, 0, 1.36, 1.42, 1.28, wood, 11);
    b.pole(x, 1.056, 0, 0.097, 1.46, 1.49, 0xf6c578, 11);
    umbrella(b, x + 0.5, 1.27, 3.41, blue);
    for (let j = 0; j < 4; j++) {
      const tx = 1.48 - 0.807 * j;
      const z = j % 2 ? -0.285 : 0.283;
      b.oval(tx - 0.306, 0, z, 0.72, 0.169, 0.57, 0x8f6042, 9, 4, 0.07);
      track(b, tx, 0.174, z, 0.566, cream, -PI / 2);
    }
  };
  register(
    pantry,
    (at) => {
      mesh(at, packing);
      const bag = mesh(at, (b) => redStock(b, 0, 0, 0, 2.27));
      const hamperAt = mesh(at, (b) => {
        hamper(b, 0, 0, 1.43, true);
        b.pole(0, 1.037, -0.19, 0.04, 0.72, 0.71, wood, 12);
        b.pole(0, 1.074, -0.19, 0.032, 0.633, 0.65, 0x502537, 11);
      });
      const stock = stockFor(packet);
      return (session, w, cam, t) => {
        const ready = w.supper!.sent[1] < 0;
        bag.visible = ready && !(w.stock[stock] > session.t.elapsed);
        place(bag, packet.x - pantry.x, 1.42 + 0.19 * sin(t * 2.2), 0);
        bag.rotation.z = 0.1 * cos(t * 1.76);
        hamperAt.visible = ready;
        const lift = session.me.hand?.item === 'broth' ? 0.24 * (1 + sin(4 * t)) : 0;
        place(hamperAt, launch.x - pantry.x, lift, 0);
      };
    },
    staticProp(packing),
  );

  const fishing = (b: Batch) => {
    b.pole(0, -0.25, 0, 1.41, 1.36, 1.89, blue, 16);
    b.pole(0, 1.117, 0, 0.192, 2.01, 2, 0x97e7eb, 16);
    b.pole(0, 1.23, 0, 0.086, 1.79, 1.8, ink, 16);
    for (const d of [-1, 1]) b.box(2.156 * d, 1.174, 0, 0.531, 0.18, 0.6, wood);
    for (const p of shoals) {
      const x = p.x - springPot.x;
      const z = p.z - springPot.z;
      b.pole(x, -0.15, z, 0.25, 3.34, 3.28, 0xffdb84, 19);
      b.pole(x, 0.105, z, 0.045, 3.05, 2.98, 0x35bada, 19);
      b.pole(x, 0.151, z, 0.011, 2.23, 2.24, 0x157ea5, 18);
      for (let j = 0; j < 9; j++) {
        const a = (tau * j) / 9;
        b.oval(x + 3.08 * cos(a), 0.11, z + 3.08 * sin(a), 0.396, 0.263, 0.392, j % 2 ? 0x7aa893 : 0x566e72);
      }
    }
  };
  register(
    springPot,
    (at) => {
      mesh(at, fishing);
      const swimmers = shoals.map((q, i) => {
        const swimmer = mesh(at, (b) => catchShape(b, 0, 0, 0, 1.93, i));
        return { swimmer, stock: stockFor(q) };
      });
      const soup = mesh(at, (b) => b.pole(0, 1.31, 0, 0.085, 1.81, 1.82, 0xe43e19, 17));
      const brothWish = mesh(at, (b) => incoming(b, true));
      place(brothWish, -2.381, 1.402, 0);
      const picnic = mesh(at, (b) => umbrella(b, 2.23, 0, 1.48, coral, 4.12, 1.06));
      let sample: T.Mesh | undefined;
      let requested = -1;
      let previous: Session['me']['hand'] = null;
      let bounce: T.Mesh | undefined;
      let released = -10;
      let returning = -1;
      return (session, w, cam, t) => {
        const s = w.supper!;
        const now = session.t.elapsed;
        const wanted = sizeWanted(session.t.seed);
        if (!sample || requested !== wanted) {
          if (sample) {
            sample.geometry.dispose();
            sample.removeFromParent();
          }
          sample = mesh(at, (b) => fishSample(b, wanted));
          place(sample, 0, 3.201, -1.76);
          sample.rotation.x = 0.104;
          requested = wanted;
        }
        sample.visible = s.fish < 0;
        picnic.visible = s.sent[3] >= 0;
        brothWish.visible = !arrived(s, 1, now);
        soup.visible = !brothWish.visible && !picnic.visible;
        // An ill-fitting catch springs back to its pool. A separate mesh
        // keeps the real school in sync for other players who can still fish.
        const { hand } = session.me;
        if (
          previous && !hand && s.fish < 0 && previous.n !== wanted &&
          distance(session.me.body, springPot) < 3.56 &&
          !session.t.drops.some((d) => d.item === 'filefish' && d.made === previous?.made && d.n === previous.n)
        ) {
          released = now;
          returning = previous.n;
          if (!bounce) {
            bounce = new T.Mesh(swimmers[returning].swimmer.geometry, cover);
            at.add(bounce);
          }
          bounce.geometry = swimmers[returning].swimmer.geometry;
        }
        previous = hand?.item === 'filefish' && distance(session.me.body, springPot) < 3.56 ? hand : null;
        if (bounce) {
          const u = clamp((now - released) / 1.05);
          bounce.visible = u < 1 && now >= released;
          if (bounce.visible) {
            const x = shoals[returning].x - springPot.x;
            const z = shoals[returning].z - springPot.z;
            place(bounce, x * u, 1.47 - 1.57 * u + 13.8 * u * (1 - u), z * u);
            bounce.rotation.y = atan2(-z, -x);
            bounce.rotation.z = 1.83 * (u - 0.5);
          }
        }
        swimmers.forEach(({ swimmer, stock }, i) => {
          if (s.fish >= 0) {
            swimmer.visible = i === s.fish && !picnic.visible;
            swimmer.rotation.set(0, 0, 0);
            place(swimmer, 0, 1.76, 0);
            return;
          }
          const pos = fishPoint(i, now);
          swimmer.visible = !(w.stock[stock] > now);
          swimmer.rotation.y = PI / 2 - pos.angle;
          swimmer.rotation.z = sin(t * 3.72 + i) * 0.15;
          place(swimmer, pos.x - springPot.x, 0.57 + 0.23 * sin(t * 3.71 + i), pos.z - springPot.z);
        });
      };
    },
    staticProp(fishing),
  );

  // Four independent courier baskets. The same room time controls arrival,
  // interaction eligibility and animation, even when a client joins in flight.
  const carriers = flights.map(([from, to], i) => {
    const model = group(root);
    model.visible = false;
    mesh(model, (b) => {
      if (i < 2) hamper(b, 0, 0, 1.58, i === 1);
      else basket(b, 0, 0, 1.58, i === 3 ? blue : coral);
      if (i === 0) potato(b, 0, 1.66, 0, 1.17);
      else if (i === 1) redStock(b, 0, 1.13, 0, 2.01);
      else {
        seasideDish(b, 0, 1.18, 0, 2.66, i === 3);
        umbrella(b, -0.818, 0.31, 1.21, coral, 3.919, 0.951);
      }
    });
    const wings = [-1, 1].map((d) => {
      const wing = mesh(model, (b) => {
        for (let j = 0; j < 4; j++) b.oval(
            d * 1.41,
            0,
            j * 0.449 - 0.64,
            1.59 + j * 0.153,
            0.18,
            0.46,
            j === 3 ? 0xffde8c : cream,
            8,
            4,
            0,
            d * 0.17,
          );
      });
      return place(wing, d * 1.45, 1.16, 0);
    });
    const a = floor(from);
    const b = floor(to);
    model.rotation.y = -atan2(to.x - from.x, to.z - from.z);
    return (session: Session, t: number) => {
      const s = session.t.trek?.supper;
      const now = session.t.elapsed;
      model.visible = false;
      if (!s || s.sent[i] < 0 || now >= s.sent[i] + flightTimes[i]) return;
      const age = now - s.sent[i];
      const q = courier(i, age);
      if (distance(q, session.me.body) > 238) return;
      model.visible = true;
      const lift = i < 2 ? 1 - (1 - clamp(age / 0.58)) ** 2 : 1;
      place(model, q.x, Math.max(a + q.k * (b - a) + 114 * q.arc, floor(q) + q.arc * 14) + 2.15 * lift, q.z);
      const swing = 0.38 * sin(7.9 * t);
      wings[0].rotation.z = swing;
      wings[1].rotation.z = -swing;
      model.scale.setScalar(0.93 + 0.56 * q.arc);
    };
  });
  return (session: Session, t: number) => {
    for (const update of carriers) update(session, t);
  };
}
