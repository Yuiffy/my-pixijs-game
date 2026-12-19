/** Test-only Pointer Lock boundary. Never asks the OS to capture the user's mouse. */
function installVirtualPointerLock() {
  // Test pilots specify a whole turn; real mice report many small deltas.
  // Direct MouseEvents remain untouched for spike and lock lifecycle tests.
  window.turnNightRain = ({ movementX = 0, movementY = 0, bubbles = true }) => {
    const count = Math.ceil(Math.max(Math.abs(movementX), Math.abs(movementY)) / 96);
    for (let i = 0; i < count; i++) {
      const delta = n => Math.round(n * (i + 1) / count) - Math.round(n * i / count);
      document.dispatchEvent(new MouseEvent('mousemove', {
        bubbles, movementX: delta(movementX), movementY: delta(movementY),
      }));
    }
  };
  let locked = null;
  Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => locked });
  HTMLElement.prototype.requestPointerLock = function requestPointerLock() {
    locked = this;
    setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')), 0);
    return Promise.resolve();
  };
  document.exitPointerLock = () => {
    if (!locked) return;
    locked = null;
    setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')), 0);
  };
}
module.exports = { installVirtualPointerLock };
