import type { Footprint } from './elevated';

// The two Fengqinggang wings share a sky street. The shop floor, stair
// directions and the shortcut over the food lane are playable adaptations.
export const fqStairs = [
  { x: -80, z: 14, dx: 0, dz: 1, width: 3.2, y: 0 },
  { x: -50.7, z: 60, dx: 0, dz: -1, width: 3.2, y: 0 },
];
export const counterIslands = [
  [-72.94, 16.04, 0],
  [-66.87, 21.21, 0],
  [-73.52, 29.6, 0],
  [-72.84, 16.15, 4.5],
  [-67.55, 25.3, 4.5],
];
export const tvWalls = [
  [-71.94, 23.46, 0],
  [-66.93, 33.82, 0],
  [-72.1, 33.2, 4.5],
];
export const fqMall: Footprint[] = [
  // Outer shell, north and south shop windows, west and east passages.
  [-84, 9, -76.75, 9.45, 8.65, 'civicWall', 0],
  [-69.25, 9, -62, 9.45, 8.65, 'civicWall', 0],
  [-76.75, 9, -69.25, 9.45, 5.38, 'civicWall', 3.27],
  [-84, 38.55, -75.62, 39, 8.65, 'civicWall', 0],
  [-70.38, 38.55, -62, 39, 8.65, 'civicWall', 0],
  [-75.62, 38.55, -70.38, 39, 5.38, 'civicWall', 3.27],
  [-84, 9.45, -83.56, 29.71, 8.65, 'civicWall', 0],
  [-84, 34.29, -83.56, 38.55, 8.65, 'civicWall', 0],
  [-84, 29.71, -83.56, 34.29, 5.38, 'civicWall', 3.27],
  [-62.44, 9.45, -62, 24.98, 8.65, 'civicWall', 0],
  [-62.44, 30.02, -62, 33.97, 8.65, 'civicWall', 0],
  [-62.44, 24.98, -62, 30.02, 5.38, 'civicWall', 3.27],
  [-62.44, 33.97, -62, 37.55, 4.5, 'civicWall', 0],
  [-62.44, 37.55, -62, 38.55, 8.65, 'civicWall', 0],
  [-84, 9, -62, 39, 13.85, 'civicWall', 8.65],
  [-84, 9, -62, 13.75, 0.34, 'slab', 4.16],
  [-84, 13.75, -81.87, 26, 0.34, 'slab', 4.16],
  [-78.13, 13.75, -62, 26, 0.34, 'slab', 4.16],
  [-84, 26, -62, 39, 0.34, 'slab', 4.16],
  [-81.95, 13.67, -78.05, 13.81, 1, 'rail', 4.5],
  [-81.99, 13.81, -81.86, 25.4, 1, 'rail', 4.5],
  [-78.14, 13.81, -78.01, 25.4, 1, 'rail', 4.5],
  // Leave enough space below both decks for the zip line and east-west lane.
  [-62, 33.97, -53, 37.55, 0.34, 'slab', 4.16],
  [-62, 33.97, -53, 34.09, 1, 'rail', 4.5],
  [-62, 37.43, -53, 37.55, 1, 'rail', 4.5],
  [-53, 31, -43, 40, 4.16, 'block', 0],
  [-53, 31, -43, 40, 0.34, 'slab', 4.16],
  [-53, 31, -48, 31.77, 4.5, 'mallWall', 4.5],
  [-48, 31, -43, 40, 9, 'mallWall', 4.5],
  [-52.99, 31.69, -52.86, 33.97, 1, 'rail', 4.5],
  [-52.99, 37.55, -52.86, 40, 1, 'rail', 4.5],
  [-53, 40, -48.3, 48, 0.34, 'slab', 4.16],
  [-52.99, 40, -52.86, 47.99, 1, 'rail', 4.5],
  [-48.44, 40, -48.31, 47.99, 1, 'rail', 4.5],
  [-52.85, 47.77, -52.49, 48, 4.16, 'pier', 0],
  [-48.98, 47.77, -48.62, 48, 4.16, 'pier', 0],
];
export const pillars = [-76.512, -65.751].flatMap((x) => [13.92, 18.611, 28.415, 36.181].map((z) => [x, z]));
for (const [x, z] of pillars) fqMall.push([x - 0.24, z - 0.24, x + 0.24, z + 0.24, 8.65, 'fixture', 0]);
for (const [x, z, y] of counterIslands) fqMall.push([x - 1.82, z - 0.81, x + 1.82, z + 0.81, 1.11, 'fixture', y]);
for (const [x, z, y] of tvWalls) fqMall.push([x - 2.43, z - 0.47, x + 2.43, z + 0.47, 2.39, 'fixture', y]);
