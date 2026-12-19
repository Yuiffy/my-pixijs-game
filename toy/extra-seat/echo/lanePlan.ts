import { block, dryer } from "./plan";

export const curb = -3.6;
const pt = (x: number, z: number) => ({ x, z });
export const laundryPlan = {
  entrance: pt(16, 34.1),
  dryer,
  gate: pt(16, 41.5),
  carton: pt(22.87, 35.74),
  linen: pt(23.84, 35.74),
  approach: [pt(14, 31), pt(14, 34.1), pt(20.73, 34.1)],
  shortcut: [pt(22.15, 34.1), pt(22.15, 41.5), pt(14, 41.5)],
  back: [pt(18.26, 34.1), pt(18.26, 41.5), pt(14, 41.5)],
  loop: [pt(18.26, 34.1), pt(18.26, 41.5), pt(22.15, 41.5), pt(22.15, 34.1)],
};

// The laundrette faces the street and opens into a covered drying yard with
// two passages around the sorting table. Only the exterior shutter moves.
export const shell = [
  [16.02, 26.19, 28.81, 29, 14],
  [16.02, 26.19, 45, 45.19, 14],
  [26, 26.19, 29, 45, 13],
  [16.16, 17.24, 37.32, 37.52, 3.64],
  [19.29, 21.15, 37.32, 37.52, 3.64],
  [23.94, 26, 37.32, 37.52, 3.64],
] as const;
export const furniture = [
  [23.47, 26, 30.58, 34.89, 2.34],
  [23.32, 25.91, 34.89, 36.66, 0.89],
  [22.536, 23.31, 35.338, 36.14, 0.338],
  [18.05, 21.61, 29.67, 30.74, 1.16],
  [16.74, 17.45, 29.72, 31.86, 1.2],
  [19.34, 21.14, 36.18, 37.32, 0.932],
  [19.42, 21.14, 37.52, 39.39, 1.61],
  [23.74, 26, 38.28, 42.73, 1.109],
  [17.72, 21.2, 43.83, 44.97, 1.12],
  [24.47, 25.86, 43.28, 44.97, 1.72],
] as const;
export function laundryWalls() {
  for (const [l, r, n, s, h] of shell) block(l, r, n, s, h, "laundry");
  for (const [l, r, n, s, h] of furniture) block(l, r, n, s, h, "laundryFurniture");
  return block(16.03, 16.17, 40.1, 42.9, 3.27, "laundryExit");
}
