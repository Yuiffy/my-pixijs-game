// Time since the cut to the bedside, in simulation seconds. Each cut
// compresses another wait for the person on the other end of the line.
export const firstLight = 2.08;
export const missed = [
  { at: 0.93, time: "06:00" },
  { at: 2.29, time: "06:03" },
  { at: 3.52, time: "06:05" },
  { at: 4.76, time: "06:08" },
];
export const lastBuzz = 6.46;
export const awakeAt = 8.66;

export function callCount(time: number) {
  let count = 0;
  while (count < missed.length && time >= missed[count].at) count++;
  return count;
}
