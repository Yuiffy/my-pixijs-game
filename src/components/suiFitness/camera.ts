import { WORLD } from "./engine";
import type { FitnessState } from "./engine";

export type FitnessCamera = {
  x: number;
  y: number;
  width: number;
  height: number;
  compact: boolean;
};
export type FitnessViewport = { width: number; height: number; compact: boolean };
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Display-only framing; neither world coordinates nor input vectors are transformed. */
export function fitnessCamera(
  s: FitnessState,
  viewport: FitnessViewport,
  previous?: FitnessCamera,
  dt = 0,
  reducedMotion = false,
): FitnessCamera {
  const compact = viewport.compact && s.phase !== "ready";
  if (!compact) return { x: 0, y: 0, ...WORLD, compact: false };
  const aspect = Math.max(0.3, viewport.width / Math.max(1, viewport.height));
  const width = Math.min(560, WORLD.height * aspect);
  const height = width / aspect;
  const reset = !previous?.compact || previous.width !== width || previous.height !== height;
  let x = reset ? s.player.x - width / 2 : previous.x;
  let y = reset ? s.player.y - height / 2 : previous.y;
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const overflowX = Math.sign(s.player.x - centerX) * Math.max(0, Math.abs(s.player.x - centerX) - 30);
  const overflowY = Math.sign(s.player.y - centerY) * Math.max(0, Math.abs(s.player.y - centerY) - 34);
  const follow = reducedMotion ? 1 : 1 - Math.exp(-12 * Math.max(0, dt));
  x += overflowX * follow;
  y += overflowY * follow;
  // A long manual step/reset must never leave the athlete outside the picture.
  x = clamp(x, s.player.x - width + 65, s.player.x - 65);
  y = clamp(y, s.player.y - height + 70, s.player.y - 95);
  return { x: clamp(x, 0, WORLD.width - width), y: clamp(y, 0, WORLD.height - height), width, height, compact };
}

/** An edge cue uses the actual camera, with room above/below for contextual prompts. */
export function fitnessEdge(
  camera: FitnessCamera,
  viewport: Pick<FitnessViewport, "width" | "height">,
  target: { x: number; y: number },
) {
  const px = ((target.x - camera.x) / camera.width) * viewport.width;
  const py = ((target.y - camera.y) / camera.height) * viewport.height;
  const inside = px >= 18 && px <= viewport.width - 18 && py >= 30 && py <= viewport.height - 32;
  const cx = viewport.width / 2;
  const cy = viewport.height / 2;
  const dx = px - cx;
  const dy = py - cy;
  const scale = Math.min((cx - 40) / Math.max(1, Math.abs(dx)), (cy - 52) / Math.max(1, Math.abs(dy)), 1);
  return { x: cx + dx * scale, y: cy + dy * scale, angle: Math.atan2(dy, dx), inside };
}
