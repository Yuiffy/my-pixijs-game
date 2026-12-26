import { F, StudioBuild, half, tau, type XYZ } from "./studioBuild";
import { brass, dark, green, walnut } from "./coffeeTable";
import { assembly } from "./coffeeRoomService";

// Thin stems hang over the glazed tiles. The lowest tip stays above the
// character's face even for the two exterior camera angles.
function pothos(b: StudioBuild, s: number) {
  const x = s * 6.731;
  const z = 1.016;
  const y = 2.289;
  const twine = 0xc3a56d;
  b.cyl(x, y, z, 0.123, 0.169, 0xcc7548, F.matte, 0, Math.PI, 0, true);
  b.cyl(x, y + 0.068, z, 0.136, 0.027, 0x96573a, F.matte);
  b.cyl(x, y + 0.085, z, 0.11, 0.005, 0x442a1d, F.matte);
  for (let i = 0; i < 11; i++) {
    const a = (i * tau) / 11;
    const direction: XYZ = [Math.sin(a), 0, Math.cos(a)];
    const q = (r: number, h: number): XYZ => [x + direction[0] * r, y + h, z + direction[2] * r];
    if (i % 3 === 0) {
      b.rod(q(0, -0.149), q(0.144, 0.058), 0.004, twine, F.cloth);
      b.rod(q(0.144, 0.058), q(0, 0.778), 0.004, twine, F.cloth);
    }
    let previous = q(0.037, 0.07);
    const count = 3 + (i % 4);
    for (let j = 0; j < count; j++) {
      const h = 0.126 + 0.035 * Math.sin(a * 3) - 0.108 * Math.max(0, j - 1);
      const leaf = q(0.078 + 0.094 * Math.min(j, 1) + 0.03 * Math.sin(i + j), h);
      b.rod(previous, leaf, 0.0029, 0x4a732d, F.matte);
      const yaw = a + (j % 2 ? 0.757 : -0.757);
      b.ball(
        ...leaf,
        0.069,
        0.012,
        j < 2 ? 0.178 : 0.126,
        [0x3f783a, 0x76933c, 0x508435, 0x8eac5b][(i + j) % 4],
        F.matte,
        yaw,
        j < 2 ? -0.246 : 0.873,
      );
      previous = leaf;
    }
  }
  b.rod([x, y + 0.778, z], [x, 3.461, z], 0.006, dark);
  b.ball(x, 3.449, z, 0.044, 0.048, 0.044, brass, F.metal);
  b.rod([x, 3.437, z], [s * 6.964, 3.437, z], 0.016, brass);
}

function casing(b: StudioBuild, s: number) {
  const centre = s * 6.692;
  const y = 2.527;
  const z = 2.413;
  const enamel = 0x436157;
  const edge = 0x998a64;
  b.box(s * 6.956, y, z, 0.09, 0.276, 0.2, green, F.glass);
  b.rod([s * 6.947, y - 0.071, z], [centre, y, z], 0.037, enamel);
  b.cyl(s * 6.79, y, z, 0.092, 0.164, enamel, F.glass, 0, 0, half);
  for (let j = 0; j < 4; j++) {
    const r = 0.64 - j * 0.133;
    b.rim(centre - s * 0.083, y, z, r, r, edge, F.metal, half);
  }
  b.rim(centre + s * 0.065, y, z, 0.64, 0.64, edge, F.metal, half);
  for (let i = 0; i < 28; i++) {
    const a = (i * tau) / 28;
    const p = (r: number, off: number): XYZ => [centre + s * off, y + Math.sin(a) * r, z + Math.cos(a) * r];
    b.rod(p(0.058, -0.098), p(0.316, -0.079), 0.0029, edge);
    b.rod(p(0.316, -0.079), p(0.316, 0.062), 0.0036, edge);
  }
  b.cyl(centre - s * 0.092, y, z, 0.067, 0.023, enamel, F.glass, 0, 0, half);
  b.cyl(centre - s * 0.114, y, z, 0.026, 0.022, brass, F.metal, 0, 0, half);
  b.rod([s * 6.914, y, z], [s * 6.914, 1.537, z], 0.005, dark);
  b.box(s * 6.946, 1.51, z, 0.103, 0.122, 0.122, 0xdccda8);
  b.cyl(s * 6.879, 1.51, z, 0.033, 0.032, enamel, F.glass, 0, 0, half);
}

function blades(b: StudioBuild) {
  return assembly(b, "冰室 · 旧壁扇", () => {
    for (let i = 0; i < 3; i++) {
      const a = (tau * i) / 3;
      b.ball(
        0,
        0.137 * Math.cos(a),
        0.137 * Math.sin(a),
        0.026,
        0.304,
        0.111,
        0x577563,
        F.glass,
        0,
        a,
        0.126,
      );
    }
  });
}

export function corners(b: StudioBuild) {
  const sides = [-1, 1];
  for (const s of sides) {
    pothos(b, s);
    casing(b, s);
    // A patinated row of hooks and an enamel light switch just behind
    // the advertising mirror. These are mounted flush to the wall.
    b.box(s * 6.953, 1.543, 5.12, 0.084, 0.084, 0.751, walnut, F.wood);
    for (const n of [-1, 0, 1]) {
      const z = 5.12 + n * 0.246;
      b.rod([s * 6.913, 1.542, z], [s * 6.833, 1.557, z], 0.011, brass);
      b.ball(s * 6.829, 1.565, z, 0.028, 0.029, 0.029, brass, F.metal);
    }
  }
  b.finish("山茶冰室 · 侧墙");
  const rotor = blades(b);
  const other = rotor.clone();
  b.scene.add(other);
  rotor.position.set(6.692, 2.527, 2.413);
  other.position.set(-6.692, 2.527, 2.413);
  return (time: number) => {
    rotor.rotation.x = time * 6.54;
    other.rotation.x = -time * 4.62 + 0.31;
  };
}
