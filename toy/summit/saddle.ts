// The upright narwhal uses the same rounded profile for collision and its visible mesh.
// Units are metres. The tip of the horn leans forwards, leaving space on the crown.
const exponent = 2.34;
const width = 7.52;
const depth = 7.38;
export const halfHeight = 10.82;
const complement = (v: number) => Math.max(0, 1 - Math.abs(v) ** exponent) ** (1 / exponent);
export const ring = (y: number) => {
  const t = complement(y / halfHeight);
  return [width * t, depth * t];
};
export const hood = (x: number, y: number) => {
  const [w, d] = ring(y);
  return d * Math.sqrt(Math.max(0, 1 - (x / (w || 1)) ** 2));
};
export const crown = (x: number, z: number) => halfHeight * complement(Math.hypot(x / width, z / depth));

// The front pair straddle the horn. Stagger the other rows so that a full
// group can look forward between the birds in front of them.
const rows = [
  [4.42, -3.72, 3.72],
  [2.68, -2.966, 2.966, -4.966, 4.966],
  [0.94, -1.74, 1.74, -3.74, 3.74, -5.74, 5.74],
  [-0.81, -1, 1, -3, 3, -5, 5],
  [-2.55, 0, -2, 2, -4, 4],
  [-4.29, -1, 1, -3, 3, -5, 5],
  [-6.03, 0, -2, 2],
];
const grid = rows.flatMap(([z, ...offsets]) => offsets.map((x) => ({ x, z, height: crown(x, z) + 0.018 })));
// Put the first two friends together on the camera side of the spiral.
const seats = [grid[0], grid[2], grid[1], ...grid.slice(3)];
export const seat = (id: number) => seats[id];
