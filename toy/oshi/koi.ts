import * as T from 'three';

// Layered lantern, facing +Z. Its back is at z, nose to screen left.
// The outer silhouette is about 8.6 x 5 m; geometry joins the static city batches.
const gold = new T.MeshBasicMaterial({ color: '#ffb03c' });
const red = new T.MeshBasicMaterial({ color: '#ff5a31' });
const pearl = new T.MeshBasicMaterial({ color: '#fff1c4' });
const mint = new T.MeshBasicMaterial({ color: '#86ead8' });
const dark = new T.MeshBasicMaterial({ color: '#241d23' });
const brass = new T.MeshStandardMaterial({ color: '#ba864d' });

export function koi(
  put: (g: T.BufferGeometry, m: T.Material) => void,
  x: number,
  y: number,
  z: number,
  rot = 0,
  scale = 1,
) {
  const place = (geo: T.BufferGeometry, m: T.Material, u: number, h: number, v: number) => {
    put(geo.translate(u, h, v).scale(scale, scale, scale).rotateY(rot).translate(x, y, z), m);
  };
  for (let i = 0; i < 3; i++) place(new T.TorusGeometry(2.48 - i * 0.137, 0.029, 4, 48), i === 2 ? mint : brass, -0.86, 0, 0.33);
  const fin = new T.Shape();
  fin.moveTo(0, 0);
  fin.bezierCurveTo(1.23, 0.3, 1.19, 2.29, 3.47, 2.11);
  fin.bezierCurveTo(2.01, 1.71, 3.65, 0.5, 1.44, 0.22);
  fin.bezierCurveTo(3.85, 0.09, 2.84, -1.21, 3.79, -1.7);
  fin.bezierCurveTo(1.42, -1.73, 1.93, -0.61, 0, 0);
  for (const s of [1, 0.87]) {
    const tail = new T.ExtrudeGeometry(fin, { depth: 0.125, bevelEnabled: false }).scale(s, s, 1);
    place(tail, s === 1 ? red : gold, 0.28, -0.35, s === 1 ? 1 : 1.17);
  }
  const crest = new T.Shape();
  crest.moveTo(0, 0);
  crest.bezierCurveTo(0.59, 0.87, 1.59, 0.8, 2.65, 0.83);
  crest.bezierCurveTo(2.13, 0.43, 1.99, -0.25, 1.95, -0.5);
  place(new T.ExtrudeGeometry(crest, { depth: 0.16, bevelEnabled: false }), red, -2.13, 0.98, 1.21);
  place(new T.SphereGeometry(1, 22, 14).scale(2.15, 1.28, 0.88).rotateZ(-0.16), gold, -1.29, -0.02, 1.26);
  for (let k = -3; k <= 3; k++) {
    const a = k * 0.234;
    const r = Math.sqrt(1 - a * a);
    place(
      new T.TorusGeometry(1, 0.025, 4, 24)
        .rotateY(Math.PI / 2)
        .scale(1, r * 1.294, r * 0.903)
        .rotateZ(-0.16),
      red,
      -1.29 + 2.15 * a,
      -0.02 - 0.33 * a,
      1.26,
    );
  }
  place(new T.SphereGeometry(0.437, 12, 10), pearl, -2.55, 0.31, 1.98);
  place(new T.SphereGeometry(0.294, 12, 10), dark, -2.6, 0.33, 2.163);
  place(new T.SphereGeometry(0.085, 8, 6), pearl, -2.69, 0.42, 2.45);
  for (let i = 0; i < 3; i++) place(
      new T.TorusGeometry(0.13 + i * 0.073, 0.034, 4, 17),
      mint,
      -3.84 - 0.29 * i,
      0.77 + 0.54 * i,
      1.87 - 0.32 * i,
    );
  place(new T.SphereGeometry(1, 12, 8).scale(1.03, 0.43, 0.19).rotateZ(-0.6), red, -0.2, -0.66, 1.995);
}
