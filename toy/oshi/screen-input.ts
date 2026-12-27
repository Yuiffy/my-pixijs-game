// The TV reads a standard pad only while somebody is seated in a playable
// channel. No global listeners, vibration, device names or persistent IDs.
export class Controllers {
  readonly ports = [-1, -1, -1, -1];
  readonly steer = [0, 0, 0, 0];
  readonly tap = [false, false, false, false];
  private down = [false, false, false, false];
  private denied = false;
  private keyboard = false;
  private keyboard2 = false;

  leave() {
    this.ports.fill(-1);
    this.down.fill(false);
    this.keyboard = false;
    this.keyboard2 = false;
    this.steer.fill(0);
    this.tap.fill(false);
  }
  get count() {
    let n = 0;
    for (let i = 0; i < 4; i++) if (this.ports[i] >= 0) n = i + 1;
    return n;
  }
  private read() {
    if (this.denied || typeof navigator === 'undefined' || !navigator.getGamepads) return null;
    if (typeof document !== 'undefined' && document.hidden) return null;
    try {
      return navigator.getGamepads();
    } catch {
      // Browser policy can withhold Gamepad inside an embedded game. The
      // keyboard and all guest controllers should keep working in that case.
      this.denied = true;
      return null;
    }
  }
  update(primary: boolean, second: boolean) {
    this.tap.fill(false);
    this.steer.fill(0);
    if (primary && this.ports[0] === -1) this.keyboard = true;
    if (second && this.ports[1] === -1) this.keyboard2 = true;
    const pads = this.read();
    if (!pads) return;
    for (let i = 0; i < 4; i++) {
      const old = this.ports[i];
      if (old !== -1 && !pads[old]?.connected) {
        this.ports[i] = -1;
        this.down[i] = false;
      }
    }
    for (const pad of pads) {
      if (!pad?.connected || pad.mapping !== 'standard') continue;
      const ok = !!(pad.buttons[0]?.pressed || pad.buttons[9]?.pressed);
      let i = this.ports.indexOf(pad.index);
      if (i === -1) {
        if (!ok) continue;
        // A keyboard player already steering 1P keeps their boat. Otherwise
        // the first controller can also take 1P (and the arrows remain live).
        i = this.ports.findIndex(
          (port, seat) => port === -1 && !(seat === 0 && this.keyboard) && !(seat === 1 && this.keyboard2),
        );
        if (i === -1) continue;
        this.ports[i] = pad.index;
      }
      const dpad = +!!pad.buttons[15]?.pressed - +!!pad.buttons[14]?.pressed;
      const axis = pad.axes[0] || 0;
      this.steer[i] = dpad || (Math.abs(axis) > 0.19 ? axis : 0);
      this.tap[i] = ok && !this.down[i];
      this.down[i] = ok;
    }
  }
}
