import type { Footprint } from './elevated';

export const activities = {
  chat: '坐下聊天',
  lap: '膝枕',
  lean: '靠肩小睡',
  pull: '双人单杠',
  dip: '双人双杠',
  snack: '买小吃',
  tree: '树下乘凉',
};
export type DateAct = keyof typeof activities;
export type DateSpot = {
  act: DateAct;
  name: string;
  yaw: number;
  x: number;
  z: number;
  y: number;
};
const west = Math.PI / 2;
const east = -west;
const north = Math.PI;
const site = (x: number, z: number, yaw: number, act: DateAct, name = activities[act]): DateSpot => ({
  x,
  z,
  y: 0,
  yaw,
  act,
  name,
});
// Place successive visitors on opposite sides before filling the second row.
export const dateSpots = [
  site(-32, -161, west, 'snack', '买冰豆花'),
  site(32, -181, east, 'tree'),
  site(-12, -198, north, 'lean'),
  site(32, -171, east, 'lap'),
  site(-23, -198, north, 'pull'),
  site(32, -161, east, 'snack', '买酸嘢'),
  site(-32, -181, west, 'tree'),
  site(12, -198, north, 'chat'),
  site(-32, -171, west, 'chat'),
  site(23, -198, north, 'dip'),
  site(0, -198, north, 'snack', '买木薯羹'),
  site(-32, -191, west, 'lap'),
  site(32, -191, east, 'lean'),
  site(-83, -164, west, 'chat'),
  site(83, -164, east, 'lap'),
  site(-43, -242, 0, 'snack', '买芋头糕'),
  site(42, -242, 0, 'lean'),
  site(66, -184, east, 'tree'),
];
export const offset = (s: Pick<DateSpot, 'x' | 'z' | 'yaw'>, left = 0, front = 0, y = 0) => ({
  x: s.x - left * Math.cos(s.yaw) + front * Math.sin(s.yaw),
  z: s.z - left * Math.sin(s.yaw) - front * Math.cos(s.yaw),
  y,
});
export const outingWalls: Footprint[] = dateSpots.map(({ x, z, act, yaw }) => {
  const sideways = yaw !== north;
  const [w, h, d] =
    act === 'snack'
      ? [1.64, 2.55, 0.68]
      : act === 'tree'
        ? [1.2, 0.56, 1.2]
        : act === 'pull'
          ? [1.88, 2.3, 0.095]
          : act === 'dip'
            ? [1.29, 1.35, 0.95]
            : [1.54, 0.94, 0.35];
  const dx = sideways ? d : w;
  const dz = sideways ? w : d;
  return [x - dx, z - dz, x + dx, z + dz, h, 'outing', 0];
});
