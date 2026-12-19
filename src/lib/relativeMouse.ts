// Cursor restoration / recentering sometimes arrives as one desktop-size
// sample on Windows. Drop the whole sample, not just the overflowing axis.
// There is deliberately no smoothing or per-frame cap on ordinary flicks.
export function usableMouseMotion(x: number, y: number) {
  return Number.isFinite(x) && Number.isFinite(y)
    && Math.abs(x) <= 256 && Math.abs(y) <= 256;
}

/** Keep the user activation when a browser can lock but cannot supply raw input. */
export async function requestRelativeMouse(target: HTMLElement, wanted: () => boolean) {
  try {
    await target.requestPointerLock({ unadjustedMovement: true });
  } catch (error) {
    const unsupported = error instanceof TypeError || (error instanceof Error && error.name === 'NotSupportedError');
    if (!unsupported || !wanted()) throw error;
    await target.requestPointerLock();
  }
  if (!wanted() && document.pointerLockElement === target) document.exitPointerLock();
}
