import * as T from "three";
import { enamel, oval, paint, Pottery, seed, tau, turned, V } from "./coffeeProp";

const skin = 0xe1a68a;
const glow = 0xebae92;
const nail = 0xf2c5ac;

// Control points and section radii in millimetres. Carry the normal along
// the curve so the pad of each finger flattens where it bears on the rail.
type Section = [number, number, number, number, number];
function finger(knots: Section[]) {
  const curve = new T.CatmullRomCurve3(knots.map(([x, y, z]) => V(x, y, z)));
  const radius = new T.CatmullRomCurve3(knots.map(([, , , a, b], i) => V(i, a, b)));
  const n = (knots.length - 1) * 3;
  const sides = 14;
  const body = new T.TubeGeometry(curve, n, 1, sides);
  const v = body.attributes.position;
  const up = V(0, 1, 0);
  const right = V();
  const point = V();
  for (let i = 0; i <= n; i++) {
    const origin = curve.getPoint(i / n);
    const tangent = curve.getTangent(i / n);
    right.crossVectors(up, tangent).normalize();
    up.crossVectors(tangent, right).normalize();
    const r = radius.getPoint(i / n);
    for (let j = 0; j <= sides; j++) {
      const index = i * (sides + 1) + j;
      const angle = (-j * tau) / sides;
      point
        .copy(origin)
        .addScaledVector(right, r.y * Math.cos(angle))
        .addScaledVector(up, r.z * Math.sin(angle));
      v.setXYZ(index, point.x, point.y, point.z);
    }
  }
  body.computeVertexNormals();
  const normals = body.attributes.normal;
  for (let i = 0; i <= n; i++) {
    const a = i * (sides + 1);
    const b = a + sides;
    point.fromBufferAttribute(normals, a).add(right.fromBufferAttribute(normals, b)).normalize();
    normals.setXYZ(a, point.x, point.y, point.z);
    normals.setXYZ(b, point.x, point.y, point.z);
  }
  return body.scale(0.001, 0.001, 0.001);
}

function makeSleeve() {
  const random = seed(23891);
  const knit = paint(384, 1024, (c) => {
    c.fillStyle = "#384b50";
    c.fillRect(0, 0, 384, 1024);
    c.fillStyle = "#273c42";
    c.fillRect(0, 915, 384, 109);
    for (let i = 0; i < 384; i += 9) {
      c.fillStyle = "#1b2c347d";
      c.fillRect(i, 915, 3, 109);
      c.fillStyle = "#afbcbf43";
      c.fillRect(i + 3, 915, 2, 109);
    }
    for (let i = 0; i < 384; i += 3) {
      c.fillStyle = "#dacbbe1c";
      c.fillRect(i, 0, 1, 918);
    }
    for (let i = 0; i < 1024; i += 14) {
      c.fillStyle = "#11253031";
      c.fillRect(0, i, 384, 7);
    }
    for (let i = 0; i < 30048; i++) {
      c.fillStyle = i % 2 ? "#f9efe61c" : "#070e102e";
      c.fillRect(384 * random(), 1024 * random(), 1.7, 3);
    }
    for (const y of [910, 919, 997, 1010]) {
      c.fillStyle = y === 997 ? "#bbb29e" : "#728a88";
      c.fillRect(0, y, 384, 4);
    }
    for (const x of [84, 265]) {
      c.fillStyle = "#182939b0";
      c.fillRect(x, 0, 6, 906);
      for (let i = 0; i < 906; i += 14) {
        c.fillStyle = "#adbab636";
        c.fillRect(x - 3, i, 2, 9);
        c.fillRect(x + 6, i, 2, 9);
      }
    }
  });
  const wool = turned(
    [
      [0.013, 0],
      [0.034, 0],
      [0.039, 0.007],
      [0.039, 0.097],
      [0.041, 0.109],
      [0.046, 0.112],
      [0.051, 0.134],
      [0.05, 0.153],
      [0.046, 0.174],
      [0.05, 0.197],
      [0.051, 0.243],
      [0.054, 0.319],
      [0.055, 0.341],
      [0.053, 0.354],
      [0.058, 0.387],
      [0.054, 0.403],
      [0.058, 0.428],
      [0.059, 0.511],
      [0.063, 0.71],
      [0.067, 1.27],
    ],
    32,
  );
  const { position, uv } = wool.attributes;
  for (let i = 0; i < position.count; i++) {
    const a = uv.getX(i) * tau;
    const y = position.getY(i);
    const folds = Math.sin(4 * a + 14 * y) + 0.48 * Math.cos(7 * a + 22 * y);
    const p = ease(y, 0.091, 0.161);
    const r = 1 + p * 0.054 * folds;
    position.setXYZ(i, position.getX(i) * r, y + p * 0.0097 * folds, position.getZ(i) * r);
    uv.setY(i, Math.min(1, y));
  }
  wool.computeVertexNormals();
  return new T.Mesh(wool, enamel(0xffffff, 0.955, knit));
}

// The forearm lifts before the elbow. The second pose keeps the wrist
// locked to the handle while the sleeve bends at the folded fabric.
function drinkingSleeve(carry: ReturnType<typeof makeSleeve>) {
  const bent = carry.geometry.clone();
  const p = bent.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const f = ease(y, 0.047, 0.377) * (1 - ease(y, 0.391, 0.738));
    p.setXYZ(i, p.getX(i) + 0.048 * f, y, p.getZ(i) - 0.031 * f);
  }
  bent.computeVertexNormals();
  const shirt = carry.geometry.clone();
  shirt.morphAttributes.position = [p];
  shirt.morphAttributes.normal = [bent.attributes.normal];
  return new T.Mesh(shirt, carry.material);
}

function trayPalm() {
  const flesh = new Pottery();
  flesh.add(
    finger([
      [57, -37, -106, 27, 22],
      [46, -23, -73, 28, 22],
      [36, -13, -46, 29, 23],
      [30, -8, -13, 23, 24],
      [30, -7, 12, 20, 24],
      [23, -15, 30, 16, 16],
      [17, -14, 39, 1, 1],
    ]),
    skin,
  );
  for (let i = 0; i < 4; i++) {
    const z = 28 - 18.8 * i;
    const r = [9.2, 9.6, 8.7, 7.7][i];
    flesh.add(
      finger([
        [30, -12, z - 3, r + 2, r + 3],
        [17, -20, z, r + 1, r + 1],
        [0, -20, z + 1, r, r],
        [-11, -14, z, r * 0.91, r * 0.9],
        [-10, -2, z - 1, r * 0.85, r * 0.82],
        [-5, 1, z - 2, r * 0.46, r * 0.51],
        [-3, 1, z - 3, 0.1, 0.1],
      ]),
      skin,
    );
  }
  flesh.add(
    finger([
      [39, -8, -51, 17, 16],
      [30, 5, -42, 17, 15],
      [16, 13, -28, 12, 12.5],
      [-1, 15, -18, 12, 11],
      [-18, 19, -8, 10, 10],
      [-25, 20, -6, 8, 8],
      [-30, 20, -4, 1, 1],
    ]),
    glow,
  );
  flesh.add(
    oval(0, 0, 0, 0.008, 0.0017, 0.0061).rotateY(0.49).rotateZ(-0.176).translate(-0.018, 0.0286, -0.008),
    nail,
  );
  const root = new T.Group();
  flesh.bake(root, 0.668, 0.128);
  return root;
}

function cupPalm() {
  const flesh = new Pottery();
  flesh.add(
    finger([
      [89, -18, 27, 24, 21],
      [67, -12, 12, 28, 23],
      [50, -5, -2, 30, 25],
      [40, -5, -21, 24, 31],
      [24, -2, -25, 17, 34],
      [9, -1, -27, 1, 1],
    ]),
    skin,
  );
  for (let j = 0; j < 4; j++) {
    const y = 8 - j * 15.7;
    const r = [9.1, 9, 8.6, 7.5][j];
    const x = j === 0 ? -7 : j === 1 ? -8 : j === 2 ? -10 : -9;
    flesh.add(
      finger([
        [31, y - 1, -24, r + 3, r + 2],
        [10, y - 1, -31, r + 1, r + 1],
        [x, y - 1, -24, r, r],
        [x - 3, y - 3, -7, r * 0.91, r * 0.95],
        [x + 1, y - 6, 11, r * 0.84, r * 0.8],
        [x + 7, y - 6, 15, r * 0.63, r * 0.64],
        [x + 10, y - 7, 15, 0, 0],
      ]),
      skin,
    );
  }
  flesh.add(
    finger([
      [51, 5, -1, 15, 17],
      [29, 16, 7, 15, 15],
      [11, 22, 4, 12, 11],
      [1, 24, -2, 11, 10],
      [-9, 24, -8, 9, 9],
      [-18, 23, -12, 1, 1],
    ]),
    glow,
  );
  flesh.add(oval(0, 0, 0, 0.0076, 0.0018, 0.0058).rotateY(-0.51).translate(-0.008, 0.0323, -0.007), nail);
  const root = new T.Group();
  flesh.bake(root, 0.668, 0.125);
  root.scale.setScalar(1.19);
  return root;
}

function bunPalm() {
  const flesh = new Pottery();
  flesh.add(
    finger([
      [149, 19, 105, 27, 23],
      [111, 20, 92, 27, 23],
      [89, 26, 82, 30, 27],
      [62, 31, 72, 28, 33],
      [39, 34, 73, 19, 34],
      [25, 32, 74, 11, 22],
      [17, 31, 73, 0.1, 0.1],
    ]),
    skin,
  );
  for (let i = 0; i < 4; i++) {
    const y = 54 - i * 14.2;
    const r = [10.2, 9.8, 9.1, 7.7][i];
    const x = [-42, -42, -36, -25][i];
    const z = [46, 53, 58, 62][i];
    flesh.add(
      finger([
        [46, y - 6, 76, r + 1, r],
        [32, y - 1, 75, r + 2, r + 2],
        [8, y, 69 - i * 0.74, r, r],
        [x * 0.431, y + 1, z + 9, r * 0.96, r * 0.96],
        [x * 0.669, y + 1, z, r * 0.92, r * 0.89],
        [x, y - 1, z - 11, r * 0.84, r * 0.8],
        [x - 4, y - 3, z - 15, r * 0.51, r * 0.49],
        [x - 5, y - 4, z - 18, 0.1, 0.1],
      ]),
      skin,
    );
  }
  flesh.add(
    finger([
      [99, 24, 82, 8, 9],
      [82, 30, 68, 17, 17],
      [66, 40, 54, 19, 17],
      [52, 55, 40, 14, 14],
      [36, 65, 29, 12, 11],
      [21, 72, 20, 11, 10],
      [9, 75, 17, 10, 8],
      [4, 75, 16, 8, 7],
      [0.4, 73, 16, 0.1, 0.1],
    ]),
    glow,
  );
  flesh.add(
    oval(0, 0, 0, 0.0082, 0.0017, 0.0062).rotateY(-0.19).rotateZ(-0.131).translate(0.011, 0.083, 0.018),
    nail,
  );
  const root = new T.Group();
  flesh.bake(root, 0.68, 0.147);
  return root;
}
const ease = (x: number, a: number, b: number) => T.MathUtils.smoothstep(x, a, b);
export function trayHands(
  tray: T.Group,
  places: T.Group,
  cup: T.Group,
  grip: T.Vector3,
  halves: T.Group[],
) {
  const near = trayPalm();
  const sleeve = makeSleeve();
  const hands = [near, near.clone()];
  const arms = [sleeve, sleeve.clone()];
  const drink = cupPalm();
  const sleeveRight = drinkingSleeve(sleeve);
  const pastry = bunPalm();
  const palms = [pastry, pastry.clone()];
  const sleeves = [sleeve.clone(), sleeve.clone()];
  halves.forEach((half, i) => half.add(palms[i]));
  palms[0].scale.z = -1;
  places.add(...sleeves);
  tray.add(...hands, ...arms);
  places.add(drink, sleeveRight);
  hands[1].scale.x = -1;
  const up = V(0, 1, 0);
  const wrist = V();
  const elbow = V();
  const reach = V();
  function align(arm: T.Object3D) {
    arm.position.copy(wrist);
    reach.subVectors(elbow, wrist);
    arm.scale.y = reach.length();
    arm.quaternion.setFromUnitVectors(up, reach.normalize());
  }
  return (
    taken: number,
    served: number,
    clink: number,
    camera: T.Camera,
    inAir: number,
    share: number,
    sharedFor: number,
  ) => {
    const lift = ease(taken, 0, 0.218) * (1 - ease(served, 0.874, 1.127));
    for (let i = 0; i < 2; i++) {
      const hand = hands[i];
      const arm = arms[i];
      const s = i ? -1 : 1;
      hand.visible = lift > 0.001;
      arm.visible = hand.visible;
      if (!hand.visible) continue;
      const out = 1 - lift;
      hand.position.set(s * (0.286 + 0.134 * out), 0.037 + 0.069 * out, -0.028 - out * 0.544);
      hand.rotation.x = 0.545 * (1 - inAir);
      wrist.copy(hand.position).add(reach.set(s * 0.059, -0.035, -0.101).applyQuaternion(hand.quaternion));
      tray.worldToLocal(elbow.copy(camera.position));
      elbow.x += 0.372 * s;
      elbow.z -= 0.156;
      elbow.y = 0.137 - 0.415 * inAir;
      align(arm);
    }
    const pinch = ease(share, 0, 0.118) * (share >= 1 ? 1 - ease(sharedFor, 0, 0.46) : 1);
    for (let i = 0; i < 2; i++) {
      const hand = palms[i];
      const arm = sleeves[i];
      const s = i ? 1 : -1;
      hand.visible = pinch > 0.001;
      arm.visible = hand.visible;
      if (!hand.visible) continue;
      const out = 1 - pinch;
      hand.position.set(0.412 * out, 0.064 * Math.sin(out * Math.PI), s * 0.222 * out);
      hand.rotation.y = s * 0.296 * out;
      hand.position.x += i ? 0.002 : -0.002;
      wrist.set(0.139, 0.019, 0.101);
      hand.localToWorld(wrist);
      places.worldToLocal(wrist);
      elbow.set(0.936, 0.175, s * 0.363 - 0.14);
      align(arm);
    }
    const curl = ease(clink, 0.002, 0.361) * (1 - ease(clink, 2.501, 2.796));
    drink.visible = curl > 0.001;
    sleeveRight.visible = drink.visible;
    if (!drink.visible) return;
    const out = 1 - curl;
    drink.position.copy(cup.position).add(grip);
    drink.position.x += out * 0.593 - 0.005;
    drink.position.z -= out * 0.418;
    drink.position.y += Math.sin(out * Math.PI) * 0.064 + 0.007;
    drink.rotation.y = 1.144 - 0.21 * out;
    wrist.set(0.092, -0.017, 0.034).applyQuaternion(drink.quaternion).add(drink.position);
    const raise = ease(cup.position.y, 0.051, 0.254);
    sleeveRight.morphTargetInfluences![0] = raise;
    elbow.set(0.932 - 0.094 * raise, 0.117 - 0.113 * raise, -0.55);
    align(sleeveRight);
  };
}
