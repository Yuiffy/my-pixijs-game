import type { Wild } from './wildlife';
import { point } from './world';
import { shore } from './river-ground';

function encounter(
  role: Wild,
  place: string,
  move: string,
  tip: string,
  px: number,
  pz: number,
  x: number,
  z: number,
  pitch: number,
) {
  return {
    role,
    place,
    move,
    tip,
    pitch,
    start: point(px, pz, shore(pz, px)),
    perch: point(x, z, shore(z, x)),
  };
}

// The handbook and the stand-alone sampler use the same four clear
// approaches. Each opponent stands at one of its regular spawn points.
export const encounters = [
  encounter('manqu', '青云菜市', '回身扑', '闪过第一扑，留意回身。', -113, 82, -113, 76, 0.14),
  encounter('otter', '客运码头', '逐浪', '横穿浪头，或跳过水纹。', 21.8, 149.5, 28, 150, 0.15),
  encounter('sui', '五星街', '镜花', '躲开突进后，别停在花里。', 44, -29.5, 44, -35, 0.094),
  encounter('xingsha', '东门城楼', '逆时', '先避内圈。半血后先避外圈。', 187, 80.5, 187, 72, -0.11),
];
export type Encounter = (typeof encounters)[number];
