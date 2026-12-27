import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons';
import { Sculpture, type Part, type V } from './fan-mesh';
import { box, basic } from './materials';
import type { RecHall } from './rec-hall';
import { padColors } from './screen-games';

type Update = (t: number, occupied: ReadonlySet<string>) => void;
const hull = 0x182338;
const edge = 0xb9cbd7;
const white = 0xfff6e7;
const neutral: V = [0, 0, 0];
const surfaces = new Map<number, T.BufferGeometry>();
const matte = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0.07, emissive: 0x090705 });

// Bake details once. Each controller, including grips, buttons and sticks, is
// a single draw call and can move between the dock and a player's hands.
function make(key: number, build: (p: Part) => void) {
  if (!surfaces.has(key)) {
    const s = new Sculpture();
    build(s.joint('pad', neutral));
    const geo = s.bake().geometry;
    geo.deleteAttribute('skinIndex');
    geo.deleteAttribute('skinWeight');
    surfaces.set(key, geo);
  }
  return new T.Mesh(surfaces.get(key)!, matte);
}
function tile(p: Part, tint: number, at: V, size: V, r = 0.004, turn = 0) {
  p.add(new RoundedBoxGeometry(...size, 1, r), tint, at, [0, turn, 0]);
}

// +Z points at the TV. The little handles point back towards the viewer.
// Wrist targets in this local frame lie at (+/- .074, .002, -.016).
export function handpad(side = 0) {
  const index = Math.abs(Math.floor(side)) % 4;
  const color = parseInt(padColors[index].slice(1), 16);
  const g = new T.Group();
  g.name = `handpad-${index}`;
  g.add(
    make(index, (p) => {
      tile(p, hull, [0, -0.002, 0.009], [0.171, 0.032, 0.07], 0.015);
      tile(p, white, [0, 0.012, 0.012], [0.151, 0.017, 0.062], 0.007);
      tile(p, hull, [0, 0.019, 0.029], [0.052, 0.006, 0.023]);
      tile(p, color, [0, 0.022, 0.034], [0.029, 0.002, 0.004]);
      for (const s of [-1, 1]) {
        const x = 0.073 * s;
        tile(p, color, [x, -0.005, -0.008], [0.046, 0.051, 0.108], 0.022, -s * 0.196);
        tile(p, hull, [x * 0.9, 0.006, 0.041], [0.037, 0.021, 0.015], 0.006);
        const u = 0.037 * s;
        p.spool(hull, [u, 0.019, -0.005], [0.014, 0.014, 0.006]);
        p.spool(edge, [u, 0.024, -0.005], [0.007, 0.007, 0.009]);
        p.spool(hull, [u, 0.03, -0.005], [0.012, 0.011, 0.005]);
        p.spool(hull, [x, 0.0204, 0.013], [0.021, 0.021, 0.003]);
      }
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI * 0.5;
        p.spool(
          [0xff756c, 0xfdd675, 0x72e1d2, 0x82beff][k],
          [-0.073 + 0.011 * Math.cos(a), 0.024, 0.013 + 0.011 * Math.sin(a)],
          [0.0047, 0.005, 0.006],
          neutral,
          8,
        );
      }
      tile(p, white, [0.073, 0.024, 0.013], [0.029, 0.005, 0.009]);
      tile(p, white, [0.073, 0.024, 0.013], [0.009, 0.005, 0.029]);
    }),
  );
  return g;
}

export function mediaConsole(g: T.Group, games: RecHall, updates: Update[]) {
  g.add(
    make(4, (p) => {
      const x = -1.012;
      tile(p, hull, [x, 0.57, 0.148], [0.459, 0.034, 0.303], 0.015);
      tile(p, white, [x, 0.608, 0.148], [0.497, 0.063, 0.304], 0.023);
      tile(p, hull, [x, 0.616, 0.303], [0.397, 0.025, 0.016]);
      for (let k = 0; k < 13; k++) tile(p, hull, [x - 0.14 + k * 0.023, 0.64, 0.136], [0.008, 0.003, 0.162]);
      // A shallow charger on top of the existing entertainment cabinet.
      tile(p, hull, [1.004, 0.576, 0.16], [0.523, 0.046, 0.253], 0.021);
      for (let k = 0; k < 4; k++) tile(p, edge, [0.87 + (k % 2) * 0.25, 0.604, 0.093 + Math.floor(k / 2) * 0.116], [0.142, 0.012, 0.048]);
    }),
  );
  const lamp = basic('#425268');
  box(g, lamp, -1.011, 0.616, 0.313, 0.344, 0.008, 0.004);
  const dock = padColors.map((_, i) => {
    const pad = handpad(i);
    pad.rotation.y = Math.PI;
    pad.position.set(0.87 + (i % 2) * 0.25, 0.636, 0.093 + Math.floor(i / 2) * 0.116);
    g.add(pad);
    return pad;
  });
  updates.push((t) => {
    const n = games.tv.game ? games.tv.audience.length : 0;
    dock.forEach((pad, i) => {
      pad.visible = i >= n;
    });
    lamp.color.set(n ? padColors[0] : '#425268');
    if (n) lamp.color.multiplyScalar(0.86 + Math.sin(t * 2.76) * 0.14);
  });
}
