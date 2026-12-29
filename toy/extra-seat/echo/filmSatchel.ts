import { cloth, metal, type Kit } from "./dateKit";
import { riverX } from "./datePlan";

// An old canvas bag with the same striped fabric as the awning in
// Fang’s film. Reuses the counter batches, behind the collision edge.
export function filmSatchel(k: Kit) {
  const yaw = Math.PI / 2 + 0.125;
  const f = k.frame(riverX + 9.787, 19.746, yaw);
  const y = 0.9445; // dateShop.coffeeBar stone top
  const wax = 0x465b4c;
  const trim = 0x264339;
  const seam = 0x857758;
  const leather = 0x8a4629;
  const worn = 0xad6640;
  const brass = 0xd39b54;
  const box = (u: number, h: number, v: number, w: number, t: number, d: number, c: number, tilt = 0) => f.box(u, y + h, v, w, t, d, c, cloth, 0, 0, tilt);
  const disc = (u: number, h: number, v: number, r: number, d: number, c: number) => {
    const [x, z] = f.point(u, v);
    k.cyl(x, y + h, z, r, d, c, metal, yaw, Math.PI / 2);
  };
  const cord = (u: number, h: number, v: number, a: number, b: number, c: number, r: number, color: number) => f.rod(u, y + h, v, a, y + b, c, r, color, cloth);

  // Rolled canvas corners, a dark contact seam and a recessed opening.
  box(0, 0.004, 0, 0.318, 0.008, 0.136, 0x382a22);
  box(0, 0.094, 0, 0.322, 0.175, 0.128, wax);
  box(0, 0.023, 0, 0.327, 0.032, 0.133, leather);
  box(0, 0.186, 0, 0.306, 0.012, 0.116, 0x1d2220);
  for (const s of [-1, 1]) {
    box(0.153 * s, 0.113, 0, 0.029, 0.161, 0.121, trim, -0.048 * s);
    box(0.157 * s, 0.167, 0, 0.018, 0.072, 0.044, worn, -0.065 * s);
    box(0, 0.191, 0.059 * s, 0.31, 0.027, 0.014, trim);
    cord(-0.152, 0.203, 0.061 * s, 0.151, 0.203, 0.061 * s, 0.0035, seam);
  }
  // The handle has fallen against the far lip, leaving the reel exposed.
  cord(-0.138, 0.186, -0.049, -0.117, 0.26, -0.059, 0.009, leather);
  cord(-0.117, 0.26, -0.059, -0.08, 0.277, -0.063, 0.009, worn);
  cord(-0.08, 0.277, -0.063, 0.119, 0.248, -0.062, 0.009, worn);
  cord(0.119, 0.248, -0.062, 0.147, 0.185, -0.047, 0.009, leather);

  // A half-used aluminium spool, with a dark winding between two flanges.
  const hub = -0.048;
  const high = 0.207;
  disc(hub, high, -0.026, 0.085, 0.008, 0xaa9f84);
  disc(hub, high, 0.001, 0.081, 0.047, 0x402a22);
  disc(hub, high, 0.03, 0.085, 0.01, 0xccbfa4);
  disc(hub, high, 0.036, 0.077, 0.004, 0x837f75);
  disc(hub, high, 0.04, 0.017, 0.006, brass);
  for (const a of [0.31, 1.54, 2.77]) {
    disc(hub + 0.049 * Math.cos(a), high + 0.049 * Math.sin(a), 0.04, 0.018, 0.006, 0x322622);
  }

  // A folded, faded striped cotton cloth echoes the dessert cart awning.
  // Its lower edge slips behind the outside pocket.
  box(0.086, 0.213, 0.025, 0.095, 0.033, 0.08, 0xf1d5a2, -0.087);
  box(0.085, 0.183, 0.071, 0.093, 0.078, 0.012, 0xedcd97, -0.086);
  for (const u of [0.057, 0.086, 0.115]) {
    box(u, 0.182 - (u - 0.086) * 0.086, 0.078, 0.011, 0.076, 0.003, 0xa74b35, -0.086);
    box(u, 0.23 - (u - 0.086) * 0.086, 0.026, 0.011, 0.003, 0.079, 0xba6241, -0.086);
  }
  box(0, 0.095, 0.067, 0.28, 0.111, 0.025, trim);
  box(0, 0.133, 0.077, 0.285, 0.047, 0.019, wax);
  cord(-0.14, 0.111, 0.087, 0.14, 0.111, 0.087, 0.0028, seam);
  for (const u of [-0.101, 0.101]) {
    box(u, 0.093, 0.085, 0.028, 0.082, 0.009, leather);
    f.box(u, y + 0.103, 0.091, 0.035, 0.022, 0.004, brass, metal);
    box(u, 0.104, 0.094, 0.023, 0.011, 0.003, 0x57301e);
    disc(u, 0.067, 0.09, 0.0045, 0.004, brass);
  }
}
