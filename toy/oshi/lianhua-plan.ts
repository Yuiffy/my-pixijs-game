import type { Game } from './game';
import type { Footprint } from './elevated';

// Zhongshan East Rd, two bays facing south. The shell follows the
// museum's 7.61 x 17.22 m dimensions. The continuous stair, open rear
// door and upper reading balcony are gameplay adaptations.
export const pressStair = { x: 117.78, z: -29.9, dx: 0, dz: -1, width: 2.26, y: 0 };
export const besidePress = (g: Game) => {
  const p = g.player;
  return g.roaming && !g.outing.role && p.x > 120.44 && p.x < 122.56 && Math.abs(p.z + 35.842) < 1.56 &&
    Math.abs(p.y) < 0.25 && p.act === 'idle' && !p.riding && !p.jumping && !p.zipping;
};
export const pressPin = { x: 121.78, z: -29.22, y: 0, name: '联华印刷厂旧址', icon: '印' };
export const pressLoft = { x: 121.5, z: -35.8, y: 4.5, name: '旧址二楼', icon: '版' };
export const pressCases = [
  [123.08, -31.45, 0, 2.88],
  [123.08, -40.91, 0, 2.8],
  [123.08, -38.99, 4.5, 3.1],
  [123.08, -32.14, 4.5, 2.79],
];
export const pressWalls: Footprint[] = [
  [116.195, -44.22, 116.53, -27, 8.95, 'civicWall', 0],
  [123.47, -44.22, 123.805, -27, 8.95, 'civicWall', 0],
  [116.53, -27.38, 116.949, -27, 3.24, 'civicWall', 0],
  [119.55, -27.38, 120.45, -27, 3.24, 'civicWall', 0],
  [123.051, -27.38, 123.47, -27, 3.24, 'civicWall', 0],
  [116.53, -27.38, 123.47, -27, 2.148, 'civicWall', 3.24],
  [116.53, -27.38, 117.133, -27, 2.049, 'civicWall', 5.388],
  [119.212, -27.38, 120.788, -27, 2.049, 'civicWall', 5.388],
  [122.867, -27.38, 123.47, -27, 2.049, 'civicWall', 5.388],
  [116.53, -27.38, 123.47, -27, 1.563, 'civicWall', 7.437],
  [116.53, -44.22, 120.106, -43.88, 3.13, 'civicWall', 0],
  [122.758, -44.22, 123.47, -43.88, 3.13, 'civicWall', 0],
  [116.53, -44.22, 123.47, -43.88, 2.21, 'civicWall', 3.13],
  [116.53, -44.22, 120.106, -43.88, 3.66, 'civicWall', 5.34],
  [122.758, -44.22, 123.47, -43.88, 3.66, 'civicWall', 5.34],
  [120.106, -44.22, 122.758, -43.88, 1.75, 'civicWall', 7.25],
  [116.195, -44.22, 123.805, -27, 1.46, 'civicWall', 8.76],
  // Gallery, clear upper landing, and a sidelight above the ground floor.
  [116.53, -43.88, 119.356, -41.9, 0.253, 'slab', 4.247],
  [119.356, -43.88, 123.47, -31.566, 0.253, 'slab', 4.247],
  [116.53, -31.566, 123.47, -27.38, 0.253, 'slab', 4.247],
  [119.356, -41.9, 119.477, -31.566, 1.049, 'fixture', 4.5],
  [116.53, -31.686, 119.356, -31.566, 1.049, 'fixture', 4.5],
  // Offset doors through each of the three rooms.
  [119.02, -33.38, 120.045, -33.04, 4.247, 'civicWall', 0],
  [122.765, -33.38, 123.47, -33.04, 4.247, 'civicWall', 0],
  [120.045, -33.38, 122.765, -33.04, 1.04, 'fixture', 3.207],
  [119.02, -38.51, 119.349, -38.15, 4.247, 'civicWall', 0],
  [122.288, -38.51, 123.47, -38.15, 4.247, 'civicWall', 0],
  [119.349, -38.51, 122.288, -38.15, 1.04, 'fixture', 3.207],
  [119.149, -37.168, 120.483, -34.569, 2.139, 'fixture', 0],
  [122.58, -37.84, 123.47, -34.054, 1.069, 'fixture', 0],
  [119.09, -31.96, 119.525, -29.206, 2.739, 'fixture', 0],
  [119.06, -42.73, 119.673, -39.179, 2.666, 'fixture', 0],
  [116.53, -30.95, 117.472, -27.851, 1.31, 'fixture', 4.5],
  [117.43, -28.43, 119.165, -27.71, 1.28, 'fixture', 4.5],
];
for (const [x, z, y, d] of pressCases) pressWalls.push([x - 0.395, z - d / 2, x + 0.39, z + d / 2, 1.391, 'fixture', y]);
export const inPress = (x: number, z: number) => x >= 116.193 && x <= 123.807 && z >= -44.221 && z <= -26.998;
