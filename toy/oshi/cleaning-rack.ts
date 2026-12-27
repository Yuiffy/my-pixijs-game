import type { Spot } from './loft';

export const utensils = ['sweep', 'mop', 'wipe'] as const;
export type Utensil = (typeof utensils)[number];
export const cleaningNames = { sweep: '扫地', mop: '拖地', wipe: '擦墙' };
export const toolNames = { sweep: '扫帚', mop: '拖把', wipe: '抹布' };
export function cleaningSpot(q?: Spot): q is Spot & { act: Utensil } {
  return !!q && (q.act === 'sweep' || q.act === 'mop' || q.act === 'wipe');
}
// Facing west, the broom is on the left as you come from the corridor.
// These approach points stay clear of the toilet doors and their queue.
export function cleaningSpots(): Spot[] {
  return utensils.map((act, i) => ({
    id: act,
    act,
    x: 40.975,
    y: 0,
    z: -2.385 - 0.55 * i,
    yaw: -Math.PI / 2,
    label: `取${toolNames[act]} · ${cleaningNames[act]}`,
  }));
}
