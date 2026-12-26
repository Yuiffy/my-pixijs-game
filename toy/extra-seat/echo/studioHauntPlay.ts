import { studioClear, studioSeat, studioSight, type StudioPoint } from "./studioPlan";

export type HauntEye = StudioPoint & { yaw: number; pitch: number };
export type HauntSound = (name: string, q?: StudioPoint) => void;

export const freezeFor = 3.8;
const recharge = 1.08;
export const lightboxZ = 15.698;
function facingPrint(p: HauntEye) {
  const forward = Math.cos(p.yaw);
  if (forward >= 0 || p.z <= lightboxZ) return false;
  const distance = (lightboxZ - p.z) / forward;
  const x = p.x + Math.sin(p.yaw) * distance;
  const y = 1.56 + Math.tan(p.pitch) * distance;
  return (
    distance < 3.6 && Math.abs(x) < 1.32 && y > 0.99 && y < 2.18 && studioSight(p, { x, z: lightboxZ })
  );
}
const pi = Math.PI;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const dist = (a: StudioPoint, b: StudioPoint) => Math.hypot(a.x - b.x, a.z - b.z);

function relative(x: number, z: number, yaw: number, side: number) {
  return {
    x,
    z,
    yaw,
    side,
    freeze: 0,
    sinceFlash: 0,
    passed: false,
    hidden: false,
    awake: false,
    aimed: false,
    stride: 0,
    walk: 0,
    reach: 0,
    distance: 99,
    age: 0,
    gaze: 0,
  };
}

export type Relative = ReturnType<typeof relative>;

// Test the centre and both brass corners. You can deliberately catch two
// people in a wide shot. A corner completely behind the backdrop won't count.
function visible(p: HauntEye, f: Relative) {
  if (f.passed || Math.abs(p.pitch) > (f.distance < 2 ? 1.12 : 0.84)) return false;
  for (const s of [0, -1, 1]) {
    const w = s * (f.side ? 0.69 : 0.32);
    const q = { x: f.x + Math.cos(f.yaw) * w, z: f.z - Math.sin(f.yaw) * w };
    const distance = dist(q, p);
    const forward = Math.sin(p.yaw) * (q.x - p.x) + Math.cos(p.yaw) * (q.z - p.z);
    if (distance < 8.7 && forward >= distance * 0.698 && studioSight(p, q)) return true;
  }
  return false;
}

function cast(back: boolean) {
  const guards = [-1, 1].map((s) => relative(s * 3.66, back ? 15.49 : 15.51, back ? 0 : pi, s));
  return [...guards, relative(back ? -0.82 : 0.82, back ? 7.49 : 4.62, 0, 0)];
}

export class PhotoRelatives {
  stage = -1;
  eyeZ = 0;
  figures = cast(false);
  elapsed = 0;
  held = 0;
  charge = 1;
  flash = 0;
  tension = 0;
  cleared = false;
  negative = false;
  exposed = false;
  retry = false;
  help = "";
  private dry = 0;
  private last: StudioPoint | undefined;
  private clicked = false;

  reset(stage: number) {
    this.stage = stage;
    this.figures = cast(stage === 5);
    this.elapsed = 0;
    this.held = 0;
    this.flash = 0;
    this.tension = 0;
    this.dry = 0;
    this.charge = 1;
    this.retry = false;
    this.cleared = false;
    this.negative = false;
    this.exposed = false;
    this.clicked = false;
    this.help = "";
    this.last = undefined;
  }

  // The photographer waits behind a pool of light. His footfalls can get
  // close behind you but he cannot walk into the player from a blind spot.
  private follow(dt: number, f: Relative, p: HauntEye, sound: HauntSound) {
    const back = this.stage === 5;
    const distance = dist(p, f);
    const stop = f.aimed ? 1.14 : 2.42;
    const safe = back && dist(p, studioSeat) < 1.65;
    // Let the returning player first see him at the camera. Never join
    // the silhouettes at the red doors or step through a body in the dark.
    const waiting = back && p.z > 15.09;
    let target: StudioPoint = waiting ? { x: -0.82, z: 9.54 } : p;
    if (!waiting && !studioSight(f, p, 0.255)) {
      const side = Math.sign(p.x) || 1;
      const next = [
        { x: 0.81, z: 7 },
        { x: back ? -0.81 : 0.81, z: 9.54 },
        { x: side * 0.92, z: 11.75 },
        { x: side * 2.97, z: 11.75 },
        { x: side * 2.97, z: 9.54 },
      ].find((q) => studioSight(f, q, 0.255) && studioSight(q, p, 0.255));
      if (next) target = next;
      else if (f.z < 9.51) target = { x: back ? -0.81 : 0.81, z: 9.54 };
    }
    const direction = Math.atan2(target.x - f.x, target.z - f.z);
    const step = Math.min(dt * (back ? 2.27 : 1.84), distance - stop, dist(target, f));
    const dx = step * Math.sin(direction);
    const dz = step * Math.cos(direction);
    const desired = direction - f.yaw;
    f.yaw += Math.atan2(Math.sin(desired), Math.cos(desired)) * (1 - Math.exp(-dt * 5.4));
    if (distance > 0 && distance < 1.098) {
      const scale = Math.min(4.1 * dt, 1.098 - distance) / distance;
      const x = f.x + (f.x - p.x) * scale;
      const z = f.z + (f.z - p.z) * scale;
      if (studioClear(x, z, 0.255) && z < 13.52) {
        f.x = x;
        f.z = z;
      }
    }
    const advance = !safe && step > 0.001 && f.z + dz < 13.52 && studioClear(f.x + dx, f.z + dz, 0.255);
    f.walk += (Number(advance) - f.walk) * (1 - Math.exp(-dt * 9));
    if (!advance) return;
    const before = Math.floor(f.stride / 0.706);
    f.stride += step;
    f.x += dx;
    f.z += dz;
    if (before < Math.floor(f.stride / 0.706)) sound("step", f);
  }

  // Bodies in the door are solid before exposure. Never pull the player
  // back across the threshold when the negative develops behind them.
  private doorway(p: HauntEye, f: Relative) {
    if (f.passed || Math.abs(p.x - f.x) > 1.3) return;
    const back = this.stage === 5;
    const lane = back ? 16.64 : 14.12;
    const direction = back ? -1 : 1;
    const depth = direction * (p.z - lane);
    if (depth <= 0) return;
    if (f.freeze > 0) {
      if (depth >= 1.22) f.passed = true;
      else f.freeze = Math.max(f.freeze, 0.66);
      return;
    }
    if (!this.last || (this.last.z - lane) * direction <= 0.001) {
      if (studioClear(p.x, lane)) p.z = lane;
    } else if (Math.abs(this.last.x - f.x) >= 1.3) {
      p.x = this.last.x;
    }
  }

  tick(dt: number, p: HauntEye, stage: number, fire: boolean, sound: HauntSound) {
    if (stage !== this.stage) this.reset(stage);
    this.eyeZ = p.z;
    if ((stage !== 3 && stage !== 5) || this.retry) return;
    this.elapsed += dt;
    this.flash = clamp(this.flash - dt * 3.32);
    this.charge = clamp(this.charge + dt / recharge);
    this.dry = Math.max(0, this.dry - dt);
    const back = stage === 5;
    const ready = this.elapsed > 1.33;
    this.negative = back && facingPrint(p);
    const safe = back ? dist(p, studioSeat) < 1.61 : p.z > 16.3;
    let danger = 0.08;
    let pressure = false;
    let hit = false;
    let aimed = false;
    const click = fire && this.charge === 1;
    if (click) {
      this.charge = 0;
      this.flash = 1;
      sound("kept");
      if (this.negative) {
        this.exposed = true;
        sound("fabric", { x: 0, z: lightboxZ });
      }
    }
    for (const f of this.figures) {
      f.hidden = !f.side && back && p.z > 15.85 && Math.abs(p.x) < 1.64 && Math.abs(f.x) < 1.51;
      f.distance = dist(f, p);
      f.aimed = visible(p, f);
      if (f.freeze > 0) f.sinceFlash += dt;
      const relay = this.negative && f.side !== 0;
      if (click && !f.passed && (f.aimed || relay)) {
        // Recharging an exposed negative should never swing the frame back
        // onto someone already in the doorway.
        if (!f.freeze) f.sinceFlash = 0;
        f.freeze = Math.max(f.freeze, relay ? 4.93 : freezeFor);
        if (!hit) sound("deflect", relay ? { x: 0, z: lightboxZ } : f);
        hit = true;
        this.cleared = true;
      } else f.freeze = Math.max(0, f.freeze - dt);

      if (f.side) this.doorway(p, f);
      if (f.passed || f.freeze > 0) continue;
      if (!f.awake && (f.side ? f.distance < 3.52 || this.elapsed > 2.13 : ready)) {
        f.awake = true;
        if (!this.clicked && f.side) {
          this.clicked = true;
          sound("glass", f);
        } else if (!f.side) sound("answerSteps", f);
      }
      if (f.side) {
        if (f.awake) {
          const stride = clamp((f.age - 0.08) / 0.68);
          f.stride = 0.416 * stride;
          f.walk = 0.68 * Math.sin(pi * stride);
          f.z = back ? 15.49 + f.stride : 15.51 - f.stride;
        }
      } else if (ready) this.follow(dt, f, p, sound);
      f.distance = dist(f, p);
      if (f.awake) f.age += dt;
      const look = Math.atan2(p.x - f.x, p.z - f.z) - f.yaw;
      const turn = Math.atan2(Math.sin(look), Math.cos(look));
      const gaze = Math.min(1.33, Math.max(-1.33, turn));
      f.gaze += (gaze - f.gaze) * (1 - Math.exp(-dt * 7.56));
      const closeness = clamp((5.16 - f.distance) / 4);
      const reach = f.awake ? clamp((3.1 - f.distance) / 1.68) : 0;
      f.reach += (reach - f.reach) * (1 - Math.exp(-dt * 4));
      danger = Math.max(danger, closeness * (f.aimed ? 1 : 0.62));
      if (!f.aimed) continue;
      aimed = true;
      if (ready && !safe && f.distance <= (f.side ? 1.57 : 1.3)) pressure = true;
    }
    if (click) this.dry = hit ? 0 : 1.14;
    if (pressure && this.held === 0) sound("ram", p);
    this.held = hit ? 0 : clamp(this.held + dt * (pressure ? 0.382 : -1.57));
    this.tension += ((safe ? 0 : Math.max(this.held, danger)) - this.tension) * (1 - Math.exp(-dt * 4.6));
    if (this.held >= 1) {
      this.retry = true;
      sound("shutter", p);
    }
    const [left, right] = this.figures;
    const nearest = left.distance < right.distance ? left : right;
    const open = left.passed || right.passed || nearest.freeze > 0;
    if (safe) this.help = "";
    else if (this.retry) this.help = "又被摆回了合影里";
    else if (pressure || this.held > 0.08) {
      this.help = this.charge < 1 ? "后退一步，等闪光灯回电" : "左键闪光，挣开相框";
    } else if (this.dry > 0) this.help = "对准举框的人，再闪一次";
    else if (this.negative && !open) this.help = "左键照底片，定住两扇门的人";
    else if (open) this.help = back ? "穿过相框，回到摄影凳" : "穿过相框，进红灯下的暗房";
    else if (!back && this.elapsed < 2.1 && !this.cleared) this.help = "左键闪光，穿过一侧的相框";
    else if (aimed) this.help = this.charge < 1 ? "闪光灯回电中" : "左键闪光，定住眼前的亲戚";
    else if (back) this.help = "转身找门，左键闪光开路";
    else this.help = "两侧是暗房，左键闪光开路";
    this.last = { x: p.x, z: p.z };
  }

  snapshot() {
    const { tension, flash, retry, help, charge, held, cleared } = this;
    return {
      tension,
      flash,
      retry,
      help,
      charge,
      held,
      cleared,
      negative: this.negative,
      exposed: this.exposed,
      figures: this.figures.map(({ x, z, yaw, freeze, awake, passed, aimed }) => ({
        x,
        z,
        yaw,
        freeze,
        awake,
        passed,
        aimed,
      })),
    };
  }
}
