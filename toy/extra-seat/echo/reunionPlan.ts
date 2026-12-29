// All coordinates are in metres, looking along +z with +x to the left.
// This file is deliberately independent of Three.js and of browser state.
export const reunionSpawn = { x: 100, z: 0, yaw: Math.PI + 0.13 };
export const reunionPillow = { x: 101.35, y: 0.82, z: 0.3 };
export const reunionPhone = { x: 100.57, y: 0.594, z: 0.7 };
export const reunionDoors = [
  { x: 100, z: 5.5, width: 1.42, name: "203" },
  { x: 100, z: 46, width: 1.64, name: "廊尽头" },
  { x: 100, z: 66.8, width: 2, name: "包厢门" },
];
export const walks = [
  { x: 100, z: 0 },
  { x: 100, z: 4.23 },
  { x: 100, z: 16.1 },
  { x: 97.45, z: 16.1 },
  { x: 97.45, z: 24.9 },
  { x: 100, z: 24.9 },
  { x: 100, z: 44.7 },
  { x: 100, z: 52.5 },
  { x: 95, z: 52.5 },
  { x: 95, z: 64.3 },
  { x: 100, z: 64.3 },
  { x: 100, z: 65.55 },
  { x: 100, z: 67.65 },
];
export const reunionTable = { x: 100, z: 58, r: 2.22, y: 0.79 };
export const reunionEmpty = { x: 100, z: 55.32, yaw: 0 };
export const reunionSeats = Array.from({ length: 12 }, (_, i) => {
  const yaw = ((i + 1) * Math.PI * 2) / 13;
  return {
    x: reunionTable.x - 2.68 * Math.sin(yaw),
    z: reunionTable.z - 2.68 * Math.cos(yaw),
    yaw,
  };
});

export const reunionActions = {
  sink: { x: 96.712, z: 2.662 },
  washer: { x: 96.864, z: 1.779 },
  umbrella: { x: 98.862, z: 4.565 },
  chair: { x: reunionEmpty.x, z: reunionEmpty.z },
};
export const room206 = { x: 101.292, z: 28.052 };
export type ReunionState = {
  doorVoice?: number;
  sink: number;
  washer: number;
  umbrella: boolean;
  chair: boolean;
};
