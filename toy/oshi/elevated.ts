// Horizontal footprints [west,north,east,south,height,type,bottom] in metres.
export type Footprint = [number, number, number, number, number, string, number];
export const expansion: Footprint[] = [];
export const links: { x: number; z: number; dx: number; dz: number; width: number; y: number }[] = [];
const add = (x: number, z: number, u: number, v: number, h: number, t: string, b = 0) => expansion.push([x, z, u, v, h, t, b]);
function wall(x: number, z: number, u: number, v: number, h = 9, y = 0) {
  add(x, z, u, v, h, 'mallWall', y);
}
function floor(x: number, z: number, u: number, v: number, y = 4.5, t = 'slab') {
  add(x, z, u, v, 0.34, t, y - 0.34);
}
function stair(x: number, z: number, dx: number, dz: number, width: number, y = 0) {
  links.push({ x, z, dx, dz, width, y });
}
function pillar(x: number, z: number, y = 0, h = 9) {
  add(x - 0.38, z - 0.38, x + 0.38, z + 0.38, h, 'pier', y);
}
function rail(x: number, z: number, u: number, v: number, y = 4.5) {
  add(x, z, u, v, 1.01, 'rail', y);
}
function counter(x: number, z: number, w: number, d: number, y = 0, t = 'counter', h = 1.07) {
  add(x - w * 0.5, z - d * 0.5, x + w * 0.5, z + d * 0.5, h, t, y);
}
// Five entrances. A pair of opposed escalators links the ground arcade to the mezzanine.
wall(-57, -52, -56.62, -42);
wall(-57, -37, -56.62, -26);
wall(-57, -52, -35, -51.62);
wall(-28, -52, -11, -51.62);
wall(-11.38, -52, -11, -43);
wall(-11.38, -36, -11, -26);
wall(-57, -26.38, -38, -26);
wall(-31, -26.38, -20, -26);
wall(-14, -26.38, -11, -26);
wall(-38, -26.38, -31, -26, 4.5, 4.5);
floor(-57, -52, -11, -44);
floor(-57, -44, -48, -34);
floor(-17, -44, -11, -34);
floor(-57, -34, -11, -26);
stair(-29, -36, 1, 0, 3.5);
stair(-45, -32, 0, -1, 3.8);
for (const x of [-48, -35, -17]) for (const z of [-44, -34]) pillar(x, z);
for (const x of [-52, -41, -21]) {
  counter(x, -48, 4.35, 1.6);
  counter(x, -30, 4.35, 1.4);
}
counter(-35, -39, 3.6, 3.6, 0, 'island', 1.4);
counter(-26, -42, 4.5, 1.17);
counter(-50, -37, 1.2, 3.3);
counter(-53, -41, 1.25, 7.5, 4.5, 'shelf', 2.37);
counter(-37, -31, 5, 1.46, 4.5);
counter(-18, -47, 4, 1.51, 4.5);
rail(-47.9, -34.03, -47.7, -32.9);
rail(-42.8, -44, -17.5, -43.85);
rail(-47.99, -43.6, -47.85, -34.4);
rail(-42.4, -34.1, -17.4, -33.94);
rail(-17.1, -43.8, -16.95, -38.4);
// A third floor observation terrace. A second stair faces the outer rear alley.
floor(-57, -52, -40, -44, 9);
floor(-57, -44, -47, -26, 9);
floor(-48, -34, -31, -26, 9);
stair(-28, -48, -1, 0, 3.4, 4.5);
rail(-56.8, -51.94, -41, -51.8, 9);
rail(-56.8, -51.9, -56.66, -26.2, 9);
rail(-56.8, -26.2, -41.82, -26.05, 9);
rail(-38.18, -26.2, -31, -26.05, 9);
rail(-47.22, -43.96, -47.06, -34.05, 9);
rail(-47, -44.14, -40.3, -44.02, 9);
rail(-47, -33.96, -31.2, -33.82, 9);
counter(-53, -32, 2, 2, 9, 'vent', 1.7);
counter(-52, -45, 2, 2, 9, 'vent', 1.7);
// South link over the alley, to a flat roof and the pedestrian footbridge.
floor(-20, -26, -14, -20);
add(-51, -20, -13, -9, 4.5, 'podium');
floor(-19, -9, -15, -2.4);
rail(-20, -25.7, -19.85, -20);
rail(-14.15, -25.7, -14, -20);
rail(-19, -9, -18.85, -2.5);
rail(-15.15, -9, -15, -2.5);
counter(-30, -15, 4, 2.4, 4.5, 'vent', 1.8);
counter(-38, -15.674, 3, 2, 4.5, 'vent', 1.45);
counter(-45, -17, 2.5, 2, 4.5, 'vent', 1.45);
stair(-63, -14, 1, 0, 3.5);
// Gongmao annex. Climb the outside stairs to 2F, then take the south
// staircase to a roof garden with a narrow bridge towards the vault.
// The tower starts above the arcade. Keep the original fuse and loot clear.
stair(-46.75, -11.024, 1, 0, 2.83, 4.5);
for (const z of [-9.203, -19.844]) for (const u of [-22, -30]) add(u - 0.141, z - 0.144, u + 0.141, z + 0.144, 4.16, 'fixture', 4.5);
add(-29.241, -19.46, -23.331, -19.337, 3.83, 'civicWall', 4.5);
floor(-51.2, -20.6, -34.75, -12.49, 9);
floor(-34.75, -20.6, -13, -8.752, 9);
floor(-41.88, -26.05, -38.12, -20.6, 9);
rail(-41.9, -26.05, -41.738, -20.6, 9);
rail(-38.26, -26.05, -38.1, -20.6, 9);
rail(-51.21, -20.6, -51.04, -12.46, 9);
rail(-51.14, -20.6, -41.76, -20.46, 9);
rail(-38.28, -20.6, -13.17, -20.46, 9);
rail(-13.16, -20.6, -13, -8.76, 9);
rail(-34.742, -8.9, -13, -8.751, 9);
rail(-51.174, -12.587, -46.72, -12.44, 9);
add(-33.797, -19.896, -17.383, -12.609, 60.41, 'civicWall', 9);
add(-48.523, -18.807, -46.856, -14.423, 1.17, 'fixture', 9);
add(-43.762, -15.184, -42.317, -13.322, 1.19, 'fixture', 9);
for (const x of [-49.753, -22.003]) for (const z of [-18.915, -13.788])pillar(x, z, 4.5, 4.16);
rail(-51, -9.158, -19, -9, 4.5);
rail(-15, -9.158, -13, -9, 4.5);
// Open sightline to the commercial street, with a short west overlook.
floor(-13, -22, -7, -18);
// The parking deck wraps a notch which lets daylight reach the pedestrian crossing.
floor(11, -22, 25, -10);
floor(25, -22, 37.5, -17.5);
floor(37.5, -22, 42, -10);
floor(15, -10, 19, -2.4);
rail(-12.8, -22, -7, -21.8);
rail(-11, -18.16, -7, -18);
rail(15, -9.9, 15.15, -2.45);
rail(18.85, -9.9, 19, -2.45);
for (const x of [12, 23]) for (const z of [-12.9, -21]) pillar(x, z, 0, 4.16);
pillar(23.82, -11.55, 4.5, 4.5);
for (const [x, z] of [[32, -21], [39.9, -21.1], [41, -11]]) pillar(x, z, 0, 4.19);
add(11.6, -13.26, 19.3, -11.75, 4.16, 'civicWall');
// The retail tower above the two storey arcade has a rounded SW corner.
add(8.5, -30, 25, -16.5, 30.4, 'civicWall', 9);
add(9.8, -16.5, 25, -13.4, 30.4, 'civicWall', 9);
add(12.4, -13.4, 25, -11.3, 30.4, 'civicWall', 9);
// Takeaway counter and seats on the two existing Dongdu decks.
for (const z of [-11.13, -16.79, -21.365]) add(10.992, z - 0.102, 11.17, z + 0.102, 3.927, 'fixture', 4.5);
add(13.31, -11.75, 17.59, -10.653, 1.089, 'fixture');
add(11.713, -16.48, 18.929, -13.26, 1.249, 'fixture');
add(12.051, -14.846, 18.93, -13.273, 3.83, 'fixture');
add(14.063, -21.747, 21.214, -21.615, 4.47, 'civicWall', 4.5);
add(15.56, -21.616, 19.723, -20.559, 1.047, 'fixture', 4.5);
add(11.2, -21.646, 13.39, -18.773, 1.277, 'fixture', 4.5);
add(21.291, -21.5, 24.31, -17.704, 1.23, 'fixture', 4.5);
add(11.2, -15.487, 13.42, -11.763, 1.311, 'fixture', 4.5);
counter(26.6, -17.8, 4.8, 2.1, 0, 'car', 1.53);
counter(29.5, -20.32, 3.3, 1.72, 4.5, 'vent', 1.4);
add(19.9, -14.588, 22.493, -11.145, 1.359, 'fixture', 4.5);
stair(36, -34, 0, 1, 3.5);
rail(11, -10.2, 14.8, -10);
rail(19.2, -10.2, 24.9, -10);
rail(24.8, -17.58, 25, -10);
rail(25, -17.7, 37.5, -17.5);
rail(37.5, -17.58, 37.7, -10);
rail(37.7, -10.2, 41.9, -10);
rail(11, -22, 33.8, -21.86);
rail(38.2, -22, 41.8, -21.86);
rail(41.8, -22, 42, -10);
