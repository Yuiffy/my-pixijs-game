import type { Point } from './world';
import { shore, terraces } from './river-ground';

// The two ends may be above ground while the line passes through a landing.
// Each interval has constant grade, so the crossing can be solved exactly.
export function riverTrace(a: Point, b: Point, pad = 0) {
  if (Math.min(a.y, b.y) >= pad) return 1;
  const dz = b.z - a.z;
  const dy = b.y - a.y;
  let start = 0;
  let from = a.y - shore(a.z) - pad;
  const n = terraces.length;
  for (let i = 0; i <= n; i++) {
    const z = i === n ? b.z : terraces[dz > 0 ? i : n - 1 - i];
    const end = i === n ? 1 : dz ? (z - a.z) / dz : 0;
    if (end <= start || end > 1) continue;
    const to = a.y + dy * end - shore(z) - pad;
    if ((from < 0) !== (to < 0)) return Math.max(0.001, start + ((end - start) * from) / (from - to));
    start = end;
    from = to;
  }
  return 1;
}
