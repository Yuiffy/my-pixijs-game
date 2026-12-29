import * as T from "three";
import { half } from "./art";
import { furnishing, type Furnishing } from "./reunionFurniture";
import { flare, type Palette } from "./pressureSetKit";

const mint = 0x54837b;
const ivory = 0xf1ebce;
const tin = 0xbac5c0;
const black = 0x293637;

// A serving hatch, not another exit. There is room behind the jamb for the
// view to shift as someone walks between the phone and the work cupboard.
export function hatch(k: Furnishing, trim: Furnishing) {
  const z = -2.403;
  for (const [a, b] of [[-3.42, -3.077], [-1.729, 3.42]]) {
    k.cuboid(3.46, 1.46, (a + b) / 2, 0.12, 2.94, b - a, 0xe7cea3);
    trim.cuboid(3.368, 1.2, (a + b) / 2, 0.053, 0.055, b - a, 0x834b31);
  }
  k.cuboid(3.46, 0.516, z, 0.12, 1.032, 1.348, mint);
  k.cuboid(3.46, 2.54, z, 0.12, 0.8, 1.348, 0xe7cea3);
  for (const side of [-1, 1]) {
    trim.cuboid(3.383, 1.603, z + 0.67 * side, 0.206, 1.154, 0.059, 0x633f2b);
    trim.cuboid(3.264, 1.603, z + 0.692 * side, 0.044, 1.222, 0.072, 0x93603d, 0.004);
    k.cuboid(3.364, 1.589, z + 0.626 * side, 0.054, 1.103, 0.038, mint);
    trim.cuboid(3.353, 1.588 + side * 0.55, z, 0.276, 0.063, 1.422, 0x88583a, 0.004);
  }
  trim.cuboid(3.314, 1.064, z, 0.409, 0.046, 1.493, 0xa97b56, 0.006);
  k.cuboid(3.345, 1.946, z, 0.057, 0.043, 1.32, mint);
  k.cuboid(3.346, 1.518, z - 0.286, 0.044, 0.851, 0.039, mint);
  k.cuboid(3.31, 1.445, z - 0.286, 0.035, 0.104, 0.018, 0xc29145);
}

export function kitchen(p: Palette) {
  const k = furnishing(1.57);
  // The tiled return and the counter have a much colder fluorescent key.
  k.cuboid(4.18, 0.96, 0, 1.462, 0.094, 2.4, 0x506b69);
  k.cuboid(4.18, 1.012, 0, 1.462, 0.013, 2.4, 0x95b4ac);
  k.cuboid(4.18, 2.327, 0, 1.462, 0.082, 2.4, 0x5e8f85);
  for (const s of [-1, 1]) k.cuboid(4.192, 1.661, s * 1.141, 1.454, 1.411, 0.126, 0x63877d);
  k.cuboid(4.83, 1.66, 0, 0.078, 1.41, 2.185, 0x4f7771);
  for (let i = 0; i < 7; i++) {
    for (let j = -5; j <= 5; j++) {
      const stripe = i === 4;
      k.cuboid(4.782, 1.107 + i * 0.198, j * 0.197, 0.024, 0.194, 0.194, stripe ? mint : (i + j) % 3 ? 0xb8d4c5 : 0xa2beb6);
      if (stripe) k.cuboid(4.768, 1.898, j * 0.197, 0.005, 0.074, 0.074, 0xbcd2b8, 0, 0.785);
    }
  }
  k.cuboid(4.233, 2.233, 0, 0.171, 0.116, 1.38, 0x8c9987);
  k.cuboid(4.228, 2.162, 0, 0.13, 0.036, 1.263, 0xe4ffed);
  // The old stovetop pressure cooker and its brass valve.
  k.cuboid(4.265, 1.064, 0.27, 0.561, 0.088, 0.694, 0x233131, 0.009);
  k.disk(4.25, 1.133, 0.27, 0.174, 0.052, black);
  k.vessel(4.25, 1.153, 0.27, [[0.128, 0], [0.157, 0.033], [0.159, 0.211], [0.17, 0.216], [0.171, 0.23], [0.151, 0.235], [0.143, 0.251], [0.042, 0.27], [0, 0.27]], tin, 24);
  k.circlet(4.25, 1.376, 0.27, 0.172, 0.006, 0x556263);
  k.disk(4.25, 1.44, 0.27, 0.01, 0.046, 0xcd924a);
  k.disk(4.25, 1.47, 0.27, 0.022, 0.027, black);
  k.cuboid(4.232, 1.37, 0.016, 0.061, 0.044, 0.224, black, 0.007);
  k.cuboid(4.232, 1.358, 0.464, 0.083, 0.046, 0.116, black, 0.008);
  // Hooks, ladle, spatula, cooking wine and a stack of bowls to be washed.
  k.cuboid(4.684, 1.814, 0, 0.053, 0.023, 1.683, 0x526763);
  for (let i = 0; i < 3; i++) {
    const z = 0.66 - i * 0.205;
    k.circlet(4.646, 1.79, z, 0.029, 0.006, black, 0, half, 10);
    k.disk(4.646, 1.636, z, 0.014, 0.249, i === 1 ? 0x8c4c28 : black, 8);
    if (i === 1) k.cuboid(4.646, 1.489, z, 0.015, 0.102, 0.079, tin, 0.006);
    else k.shape(4.642, 1.477, z, 0.056, 0.105, 0.101, tin);
    const u = -0.346 - i * 0.111;
    k.vessel(4.56, 1.02, u, [[0.04, 0], [0.044, 0.179], [0.019, 0.221], [0.017, 0.268]], i ? 0x683520 : 0x36412a, 12);
    k.disk(4.56, 1.3, u, 0.022, 0.032, i === 1 ? 0xe9b648 : 0xb4331f, 10);
    k.disk(4.56, 1.128, u, 0.045, 0.091, i ? 0xdea557 : 0xd8bc82, 12);
  }
  for (let i = 0; i < 4; i++) {
    const h = 1.088 + i * 0.029;
    k.vessel(3.913, h, -0.292, [[0.049, -0.068], [0.079, -0.032], [0.092, 0], [0, -0.008]], ivory, 16);
    k.circlet(3.913, h, -0.292, 0.091, 0.004, 0x294861);
  }
  const light = new T.MeshBasicMaterial({ color: 0xa1eaff, vertexColors: true });
  const room = new T.Mesh(k.finish(), light);
  room.position.z = -2.403;
  p.root.add(room);
  flare(room, 3.831, 2.023, 0, 1.52, 0.75, 0x72d9df, 0.22);
}
