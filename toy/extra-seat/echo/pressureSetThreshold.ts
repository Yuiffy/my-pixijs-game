import * as T from "three";
import { half, pi } from "./art";
import { type Furnishing } from "./reunionFurniture";

// Stay inside the existing skirting clearance so that a player entering
// from the stairwell can still follow either wall to the sideboards.
export function threshold(k: Furnishing, wood: Furnishing) {
  const brass = 0xb48651;
  wood.cuboid(-3.328, 1.875, -2.407, 0.075, 0.089, 1.253, 0x874926, 0.008);
  for (let i = 0; i < 4; i++) {
    const z = -2.873 + 0.311 * i;
    k.filament([[-3.29, 1.879, z], [-3.203, 1.853, z], [-3.17, 1.904, z]], 0.012, brass, 6);
    k.shape(-3.17, 1.904, z, 0.039, 0.047, 0.04, 0xd7b16b, 0, 0, 0, 7);
  }
  // A coat left open to dry. Sleeve cuffs, placket and pockets follow
  // the same folds as the cloth, even at arm's length from the phone.
  const center = -2.562;
  const front = (u: number, t: number, trim = 0) => {
    const fold = Math.sin(u * 28 + 2 * t) + 0.327 * Math.cos(13 * u - 3 * t);
    const width = 0.186 + 0.29 * Math.min(1, Math.sqrt(t * 8)) + 0.096 * t - 0.074 * Math.sin(t * pi);
    const bottom = 1.827 - 1.061 * t + 0.016 * fold * t + 0.048 * u * t;
    return [-3.159 + (0.009 + t * 0.019) * fold + trim, bottom, center - u * width] as const;
  };
  const cloth = new T.PlaneGeometry(1, 1, 28, 16);
  const pos = cloth.getAttribute("position");
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, ...front(pos.getX(i), 0.5 - pos.getY(i)));
  cloth.computeVertexNormals();
  k.add(cloth, 0x396268);
  const seam = Array.from({ length: 16 }, (_, j) => [...front(0.014, 0.125 + j * 0.057, 0.002)]);
  k.filament(seam, 0.009, 0x234653, 16);
  for (let j = 0; j < 5; j++) k.shape(...front(0.014, 0.21 + 0.149 * j, 0.014), 0.012, 0.021, 0.02, 0xb99b5a, 0, 0, 0, 6);
  for (const s of [-1, 1]) {
    const arm = new T.CylinderGeometry(0.08, 0.061, 0.628, 9, 6);
    arm.scale(0.91, 1, 1).rotateX(-s * 0.098).translate(-3.187, 1.391, center + s * 0.243);
    k.add(arm, 0x41696e);
    k.shape(-3.189, 1.692, center + s * 0.196, 0.132, 0.129, 0.194, 0x41696e, 0, 0.33 * s, 0, 9);
    k.cuboid(-3.182, 1.081, center + s * 0.275, 0.112, 0.062, 0.111, 0x294a51, 0.016, 0, -s * 0.098);
    k.cuboid(-3.134, 1.769, center + s * 0.062, 0.042, 0.066, 0.178, 0x668585, 0.009, 0, -s * 0.921);
    const flap = [0.179, 0.261, 0.35, 0.464].map(t => [...front(t * s, 0.652 - t * 0.275, 0.002)]);
    k.filament(flap, 0.015, 0x264753, 6);
  }
  k.filament([[-3.183, 1.793, center - 0.055], [-3.174, 1.913, center], [-3.178, 1.793, center + 0.055]], 0.007, 0x223a3d, 8);
  // An old folding umbrella, handle hooked over the last peg.
  k.filament([[-3.225, 1.772, -1.96], [-3.238, 1.945, -1.94], [-3.123, 1.961, -1.94], [-3.157, 1.716, -1.94]], 0.016, 0x9e5f37, 13);
  k.vessel(-3.156, 1.06, -1.94, [[0.007, 0], [0.019, 0.084], [0.054, 0.569], [0.069, 0.607], [0.015, 0.629], [0.013, 0.673]], 0x813733, 13);
  k.disk(-3.156, 1.583, -1.94, 0.057, 0.034, 0xd29a66, 12);
  for (let i = 0; i < 2; i++) {
    const z = -2.735 + 0.316 * i;
    const h = i ? 0.354 : 0.423;
    k.cuboid(-3.157, h / 2, z, 0.291, h, 0.293, i ? 0x8e3120 : 0xb95a23, 0.005);
    k.cuboid(-3.009, h / 2, z, 0.004, h, 0.047, 0xefbb63);
    k.cuboid(-3.009, h * 0.41, z, 0.005, 0.031, 0.29, 0xe29a37);
    k.filament([[-3.157, h, z - 0.077], [-3.157, h + 0.075, z], [-3.157, h, z + 0.077]], 0.008, brass, 8);
  }
  // Year after year the mains lead has to stretch across the sideboard.
  k.cuboid(3.351, 1.06, -1.281, 0.047, 0.092, 0.091, 0xd1c398, 0.006);
  k.cuboid(3.291, 1.059, -1.284, 0.084, 0.049, 0.058, 0x262224, 0.006);
  k.filament([[3.253, 1.06, -1.273], [3.201, 0.879, -1.369], [3.116, 0.871, -1.436], [3.037, 0.872, -1.349], [3.04, 0.87, -1.309]], 0.006, 0x201f1a, 16);
  // Spectacles, a chipped saucer and a medicine bottle sit by the paperwork.
  const x = 3.156;
  const z = -0.687;
  k.vessel(x, 0.862, z, [[0.043, 0], [0.086, 0.016], [0.086, 0.023], [0, 0.009]], 0xe1cda7, 20);
  k.circlet(x, 0.883, z, 0.085, 0.003, 0x30515e);
  k.disk(x, 0.927, z, 0.038, 0.108, 0x783519, 13);
  k.disk(x, 0.924, z, 0.039, 0.061, 0xe3d1a3, 13);
  k.disk(x, 0.993, z, 0.035, 0.029, 0xebdaba, 13);
  for (const s of [-1, 1]) {
    k.circlet(2.933, 0.874, -0.673 + s * 0.043, 0.032, 0.0033, 0x433222, half, 0, 13);
    k.filament([[2.933, 0.874, -0.673 + s * 0.075], [2.948, 0.881, -0.673 + s * 0.021], [2.956, 0.887, -0.673 - s * 0.053]], 0.0026, brass, 6);
  }
  k.cuboid(2.933, 0.874, -0.673, 0.005, 0.006, 0.023, brass);
}
