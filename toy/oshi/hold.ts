import type { Game } from './game';
import { padDistance } from './district';
import { boardingRadius, ferry } from './voyage';
import { range, vault } from './world';

export const vaultSeconds = 8;
export const vaultRadius = 6;
export const entryRadius = 3.6;
export const exitRadius = 3.8;
export const warningRadius = exitRadius * 0.83;

// Countdown and range share the same rules as the simulation, including
// the rotated, shallow pads along the river. Entering has a smaller radius
// than staying: stepping between the two should never hide the timer.
export function holdStatus(g: Game) {
  if (g.mode !== 'raid') return null;
  const p = g.player;
  if (g.extractAt >= 0) {
    const d = g.doors[g.extractAt];
    return { label: '守住撤离点', left: g.extract, duration: g.holdSeconds, nearEdge: padDistance(p, d) > warningRadius };
  }
  if (g.boat.boarding) {
    return { label: '守住登船区', left: g.boat.hold, duration: g.holdSeconds, nearEdge: range(p, ferry) > boardingRadius * 0.83 };
  }
  if (g.unlock > 0) {
    return { label: '守住天台', left: g.unlock, duration: vaultSeconds, nearEdge: range(p, vault) > vaultRadius * 0.83 };
  }
  return null;
}

export function holdPrompt(status: NonNullable<ReturnType<typeof holdStatus>>, card: boolean, counter: string) {
  const { label, left, duration, nearEdge } = status;
  const remaining = Math.max(1, Math.ceil(left * 10 - 1e-6)) / 10;
  const progress = Math.max(0, Math.min(100, Math.round(100 * (1 - left / duration))));
  const warning = nearEdge ? '　往圈内走' : '';
  const line = `${label} ${remaining.toFixed(1)} s${warning}`;
  if (!card) return counter ? `${line} · ${counter}` : line;
  const tip = counter ? `<div><kbd>E</kbd> ${counter}</div>` : '';
  const tint = nearEdge ? '#ffba65' : '#79f6cd';
  return `${tip}<span style="color:${tint};font-variant-numeric:tabular-nums">${line}</span><i data-hold="${progress}" style="min-width:166px;margin-top:7px"><u style="background:${tint};width:${progress}%"></u></i>`;
}
