import { clamp, dist } from "./plan";
import type { Play } from "./play";
import type { FamilyYears } from "./pressureYears";

export type ObjectId = "phone" | "dial" | "book" | "pay" | "bowl" | "work" | "door" | "form" | "pouch";
export type Target = {
  id: ObjectId;
  x: number;
  y: number;
  z: number;
  label: string;
  hold: number;
};

export const props = {
  phone: [-0.78, 0.787, 0.18],
  dial: [-2.97, 0.979, -0.24],
  book: [0.78, 0.792, 0.18],
  form: [0.78, 0.786, 0.18],
  bowl: [0, 0.867, 0.18],
  work: [2.97, 1.003, -1.11],
  pay: [2.97, 0.884, -0.24],
  pouch: [-2.97, 0.897, -1.12],
  door: [0.37, 1.04, -3.24],
} as const;

// The top of the printed sheet faces +z. Resolve both outlines against the
// actual paper so that photographing the cover or the table cannot count.
export function proofSpot(index: number) {
  const v = index ? -0.097 : 0.068;
  return { x: props.form[0] + Math.sin(-0.044) * v, y: 0.787, z: props.form[2] + Math.cos(-0.044) * v };
}

export function onLine(p: Play, index: number) {
  const q = proofSpot(index);
  if (p.pitch > -0.145) return false;
  const length = (q.y - p.eye) / Math.tan(p.pitch);
  const dx = p.x + Math.sin(p.yaw) * length - q.x;
  const dz = p.z + Math.cos(p.yaw) * length - q.z;
  return Math.abs(dx) < 0.143 && Math.abs(dz) < 0.066;
}

export function actions(a: FamilyYears) {
  const all: Target[] = [];
  const add = (id: ObjectId, label: string, hold = 0) => {
    const [x, y, z] = props[id];
    all.push({ id, x, y, z, label, hold });
  };
  if (a.busy) return all;
  if (!a.door) add("door", "推门出去", 0.8);
  if (a.resolved) {
    add("bowl", "把碗放回自己这边");
    return all;
  }
  if (!a.packed) add("work", a.past.includes("work") ? "再接一晚夜班" : "接下夜班", 1.14);
  if (a.year === 0) {
    if (!a.mobile) add("phone", "拿回手机");
    else if (!a.awaitingCall) add("dial", "接起来");
  } else if (a.year === 1) {
    // The two cabinets tell the rest of the story. Neither blocks the table.
    add("book", a.bank ? "推回爸手边" : "翻开存折", a.bank ? 1.12 : 0);
    if (!a.accounted) add("pay", "把账算给爸听");
    if (a.bank && !a.visit) add("dial", "约明早的复诊", 0.65);
  } else {
    if (!a.read) add("form", "翻到签名页");
    if (a.packed) add("pouch", "取回手机", 0.42);
    else if (a.mobile) {
      if (!a.sent) add("pouch", "把手机放进保管袋", 1.11);
      if (a.read && !a.sent) all.push({
        id: "form", ...proofSpot(a.proof), label: a.proof ? "拍清代签栏" : "拍清封闭期限", hold: 0.72,
      });
      if (a.sent) add("dial", "拨给家里以外的人", 0.64);
    } else {
      add("phone", "拿回手机");
      // If both are within reach, the player can pick up the phone
      // without taking their eyes off the back of the form.
      if (a.read && a.phoneInReach) add("form", "拿手机拍照");
    }
  }
  return all;
}

// The ray is forgiving close up, but the point must still be on the
// visible side of the table. Never grab through the people seated behind it.
export function closest(p: Play, items: Target[]) {
  let best: Target | null = null;
  let weight = 0;
  const c = Math.cos(p.pitch);
  const across = Math.sin(p.yaw);
  const forward = Math.cos(p.yaw);
  for (const obj of items) {
    const dx = obj.x - p.x;
    const dy = obj.y - p.eye;
    const dz = obj.z - p.z;
    const d = Math.hypot(dx, dz);
    const door = obj.id === "door";
    if (d > (door ? 1.63 : 1.68)) continue;
    // Walking straight into the door puts its low handle out of view.
    // Accept the panel under the reticle, keeping the old handle reach.
    if (door && forward < -0.55) {
      const length = (-3.35 - p.z) / forward;
      const x = p.x + across * length;
      const y = p.eye + Math.tan(p.pitch) * length;
      if (length > 0 && Math.abs(x) < 0.525 && y > 0.17 && y < 2.15) return obj;
    }
    if (Math.abs(obj.x) < 1 && !door && p.z > 0.84) continue;
    const horizontal = across * dx + forward * dz;
    if (horizontal < 0.31 * d && d > 0.27) continue;
    const score = (c * horizontal + dy * Math.sin(p.pitch)) / Math.hypot(d, dy);
    // The bowl is a new decision, not the continuation of a push. The
    // old wide cone caught it even while looking down at the open slip.
    const threshold = door ? 0.57 : obj.id === "bowl" ? 0.911 - clamp((0.82 - d) * 0.19) :
      0.74 - clamp((0.76 - d) * 0.74);
    if (score < threshold) continue;
    const rank = score - d * 0.026;
    if (rank > weight) {
      weight = rank;
      best = obj;
    }
  }
  return best;
}

export function moveInRoom(p: Play, dt: number, door: number, still: boolean) {
  const key = (id: string) => Number(p.keys.has(id));
  const axis = (l: string, r: string) => key(l) - key(r);
  p.yaw += axis("ArrowLeft", "ArrowRight") * dt * (p.listening ? 1.12 : 2.26);
  p.pitch = clamp(p.pitch + axis("KeyI", "KeyK") * dt * 1.28, -1.38, 1.36);
  p.low = !still && !!(key("KeyC") || key("ControlLeft"));
  p.eye += ((p.low ? 1.1 : 1.57) - p.eye) * clamp(dt * 11);
  p.focus += (Number(p.listening) - p.focus) * clamp(dt * 9);
  const forward = clamp(axis("KeyW", "KeyS") + axis("ArrowUp", "ArrowDown"), -1, 1);
  const across = axis("KeyA", "KeyD");
  p.sprint = !p.low && !p.listening && !!(key("ShiftLeft") || key("ShiftRight"));
  const speed = ((still ? 0 : p.low ? 1.18 : p.sprint ? 3.87 : p.listening ? 1.45 : 2.54) * dt) / Math.max(1, Math.hypot(forward, across));
  const x = p.x + speed * (forward * Math.sin(p.yaw) + across * Math.cos(p.yaw));
  const z = p.z + speed * (forward * Math.cos(p.yaw) - across * Math.sin(p.yaw));
  const ok = (u: number, v: number) => {
    if (v < -3.08) return door > 0.86 && Math.abs(u) < 0.374;
    if (v > 2.75 || Math.abs(u) > (v < 0.49 && v > -1.77 ? 2.55 : 2.79)) return false;
    if (Math.abs(u) < 1.48 && v > -0.262 && v < 1.484) return false;
    return Math.abs(u) > 1.145 || v < 1.39 || v > 2.079;
  };
  const then = p.pos();
  if (ok(x, p.z)) p.x = x;
  if (ok(p.x, z)) p.z = z;
  const moved = dist(p, then);
  p.stride += moved;
  p.walking += (Number(moved > 0.0001) - p.walking) * clamp(dt * 12);
  p.laststep += moved;
  if (p.laststep > 1.14) {
    p.laststep = 0;
    if (!p.low) p.sound(p.sprint ? "run" : "softStep");
  }
}
