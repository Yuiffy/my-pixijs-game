import * as T from "three";
import { carryOnTerrace } from "./firstFrame";
import { ticketTip, ticketReady } from "./castDateAct";
import { printedSeat, ticketHeight, ticketWidth } from "./dateTicketsPaper";
import { ticketHands } from "./dateTicketsHand";
import { lines } from "./lines";
import type { Play } from "./play";

const { clamp, lerp } = T.MathUtils;
const ease = (x: number, start: number, end: number) => T.MathUtils.smoothstep(x, start, end);
const paperRatio = ticketHeight / ticketWidth;

function props(root: T.Group, weekend = false) {
  const hand = ticketHands();
  function pair(side: -1 | 1) {
    const grip = new T.Group();
    const { sheet, press } = printedSeat(side < 0 ? 8 : 9, weekend);
    const { palm, hinge } = hand(side);
    grip.add(sheet, palm);
    root.add(grip);
    return { grip, sheet, palm, side, hinge, press };
  }
  return [pair(-1), pair(1)];
}

// The same gesture as the flower shop, several years later. Keep the
// projectionist's ticket, and either offer the guest ticket or set it down.
function atHome(camera: T.Camera, p: Play, hands: ReturnType<typeof props>) {
  const choice = p.echoes.meal.saturday;
  const projection = camera.projectionMatrix.elements;
  const focal = 0.5 * projection[5];
  const fit = Math.min(1, projection[5] / projection[0] / 1.1);
  const lift = ease(choice.lift, 0, 1);
  const second = ease(choice.second, 0, 1);
  for (const { grip, sheet, palm, hinge, side, press } of hands) {
    const right = side === 1;
    const { held } = choice;
    const drop = 1 - lift + (right ? lift * (1 - second) * 0.94 : 0);
    const breathe = 0.003 * Math.sin(1.8 * p.clock + side);
    const width = fit * (0.474 - (right ? 0 : 0.012 * second) + held * 0.016);
    const depth = (ticketWidth * focal) / width;
    const x = fit * (right ? 0.26 + 0.072 * drop : -0.26 * second - 0.012);
    const y = 0.489 + 0.71 * drop + breathe + side * 0.017 - 0.035 * held;
    grip.position.set((x * depth) / focal, ((0.5 - y) * depth) / focal, -depth);
    grip.rotation.set(
      -0.12 - drop * 0.55,
      -Math.atan(x / focal) + side * 0.067,
      side * (-0.062 - drop * 0.21 + breathe + held * 0.036),
      "YXZ",
    );
    sheet.morphTargetInfluences![0] = 0.18 + 0.39 * drop + held * 0.27;
    press(1, held * 0.56);
    palm.position.set(side * 0.056, right ? -0.028 : -0.0328, 0.001);
    palm.rotation.set(-0.032, side * 0.033, -side * 0.025);
    hinge.rotation.y = held * 0.084;
  }
}

// Work in fractions of the frame height to hold the same composition from
// either seat. Both people can touch the upper corner of the right ticket.
export function dateTickets(camera: T.Camera) {
  const root = new T.Group();
  root.name = "过江 · 两张连座";
  root.visible = false;
  // Keep the foreground clear of the real counter and nearby flower wall.
  root.scale.setScalar(0.46);
  carryOnTerrace(camera, root);
  let hands: ReturnType<typeof props> | undefined;
  const morning = new T.Group();
  morning.scale.setScalar(0.46);
  camera.add(morning);
  let again: ReturnType<typeof props> | undefined;
  const face = new T.Vector3();
  const guest = new T.Vector3();
  const corner = new T.Vector3();
  const wrist = new T.Quaternion();
  const angle = new T.Euler();
  const inverse = new T.Quaternion();
  let pausedAt = -1;
  let scaleAtPause = 0;
  let chinAtPause = 0;
  return (p: Play) => {
    const s = p.story;
    const b = s.before;
    morning.visible = p.echoes.meal.saturday.lift > 0 && p.mode === "play";
    if (morning.visible) atHome(camera, p, again ??= props(morning, true));
    root.visible = false;
    if (s.chapter !== "date" || !s.carrying || s.round === 0 || s.chase || (s.round === 1 && !b.slip)) return;

    const chen = s.round === 2;
    const taking = chen && b.phase === "receive";
    const returned = b.result === "returned";
    const offered = b.result === "offered";
    const age = offered ? b.answerAge : b.age;
    const away =
      b.result === "kept"
        ? ease(age, 0.15, 0.94)
        : offered
          ? ease(age, lines.reelAsk.seconds + 4.23, lines.reelAsk.seconds + 5.74)
          : returned
            ? ease(age, 0.89, 1.82)
            : 0;
    // Before Zhou takes the ticket the invitation is already in Chen's
    // fingers. Use the same two pieces of paper on the way back to her lap.
    const anchored = chen && ticketReady() && Math.hypot(p.x - s.seat.x, p.z - s.seat.z) < 8;
    const handoff = taking ? 1 - ease(age, 0.037, 0.56)
      : returned && b.phase === "farewell" ? away : Number(!b.slip);
    const inHand = anchored ? handoff : 0;
    if (s.phone && inHand < 1) return;
    const down = (1 - ease(b.slip, 0, 1) * (1 - away)) * (1 - inHand);
    if (down >= 0.9999) return;
    root.visible = true;
    if (inHand) inverse.setFromRotationMatrix(camera.matrixWorldInverse);
    hands ??= props(root);

    const projection = camera.projectionMatrix.elements;
    const focal = 0.5 * projection[5];
    const aspect = projection[5] / projection[0];
    const fit = Math.min(1, aspect / 1.08);
    face.set(s.seat.x, 1.225, s.seat.z).applyMatrix4(camera.matrixWorldInverse);
    const faceScale = focal / Math.max(0.1, -face.z);
    const gaze = face.z < -0.14 ? 1 - ease(Math.abs(face.x) * faceScale, 0.31 * fit, 0.68 * fit) : 0;
    const chin = 0.5 + (0.17 - face.y) * faceScale;
    const low = gaze * clamp(chin - 0.586, 0, 0.265);
    const visible = gaze * (1 - ease(Math.abs(0.5 - chin), 0.22, 0.49));
    guest.copy(ticketTip).applyMatrix4(camera.matrixWorldInverse);
    const reach = ticketReady() && guest.z < -0.18 ? visible : 0;
    const fore = focal / Math.max(0.1, -guest.z);
    const atX = clamp(guest.x * fore, -0.092 * fit, 0.084 * fit) * reach;
    const atY = lerp(0.586, clamp(0.5 - guest.y * fore, 0.54, 0.705), reach);

    // On the second date Zhou holds both stubs. On the third Chen
    // brings them forward and his hand meets just the right one.
    const arrivals = taking ? 1 - ease(age, 0.14, 1.47) : 0;
    const held = taking && b.push > 0;
    const time = held ? 0 : p.clock;
    const afterNo = offered ? ease(age, lines.reelAsk.seconds + 0.9, lines.reelAsk.seconds + 2.58) : 0;
    const close = offered
      ? ease(age, lines.reelAsk.seconds + 2.72, lines.reelAsk.seconds + 4.32)
      : b.result === "kept"
        ? ease(age, 0, 0.64)
        : 0;
    const right = Math.max(arrivals, b.rightTicket);
    for (const { side, sheet, palm, grip, hinge, press } of hands) {
      const left = side < 0;
      if (
        !left &&
        held &&
        !p.glint &&
        b.push === pausedAt &&
        b.slip === 1 &&
        scaleAtPause === fit * focal &&
        Math.abs(chinAtPause - low) < 0.02
      ) {
        continue;
      }
      if (!left) {
        pausedAt = held && b.slip === 1 && !p.glint ? b.push : -1;
        scaleAtPause = fit * focal;
        chinAtPause = low;
      }
      const other = chen && left;
      const send = left ? Number(chen) : right;
      const arc = Math.sin(Math.PI * send);
      const lag = left ? 0.035 : 0;
      const withdraw = other ? Math.max(down, 1 - visible) : down;
      const wobble = held
        ? 0
        : 0.0029 * Math.sin(time * 2.14 + side) + 0.0036 * p.walking * Math.sin(p.stride * 4.13);
      const width = fit * lerp(0.411, 0.216, send);
      const depth = (ticketWidth * focal) / width;
      const nearX = (0.222 + (left ? 0.038 * right : 0) - close * 0.158) * side * fit;
      const nearY = 0.713 + lag * 0.32 + 0.024 * afterNo;
      // Chen's thumb stays on 08. Its near corner overlaps her fingertip
      // even as the wrist moves and the paper turns towards the viewer.
      const toward = atX + side * (other ? 0.094 : 0.099) * fit;
      const farY = atY + width * paperRatio * 0.387 + lag * 0.22;
      const x = lerp(nearX, toward, send) + side * (0.019 * arc + 0.041 * withdraw) * fit + wobble;
      const y =
        Math.max(0.496 + low + 0.098, lerp(nearY, farY, send) - arc * 0.018 + low) +
        withdraw * 0.576 +
        wobble +
        0.014 * close * side;
      // Keep 08 just behind 09 where the two sheets overlap.
      const distance = depth * (1 - 0.053 * close * side + (left ? 0.026 * send : 0));
      grip.position.set((x * distance) / focal, ((0.5 - y) * distance) / focal, -distance);
      grip.rotation.set(
        -0.218 - 0.325 * send - 0.38 * withdraw + 0.046 * arc + 2 * wobble,
        -Math.atan(x / focal) + side * (0.044 - 0.042 * send),
        side * (-0.098 - 0.038 * send + 0.068 * close + 0.165 * withdraw) -
          0.071 * afterNo +
          0.15 * arc +
          3 * wobble,
        "YXZ",
      );
      grip.scale.setScalar(1);
      if (inHand) {
        // The two depths can be metres apart. Blend the screen position
        // uniformly while keeping the far end fixed to her moving fingertip.
        wrist.setFromEuler(angle.set(-1.29, s.seat.yaw, -side * 0.154, "YXZ")).premultiply(inverse);
        corner.set(side * 0.061, -0.018, left ? -0.004 : 0.001).applyQuaternion(wrist).add(guest);
        const near = distance * root.scale.x;
        const mix = (inHand * near) / lerp(Math.max(0.05, -corner.z), near, inHand);
        grip.position.lerp(corner.multiplyScalar(1 / root.scale.x), mix);
        grip.quaternion.slerp(wrist, inHand);
        grip.scale.setScalar(lerp(1, 1 / root.scale.x, mix));
      }
      sheet.morphTargetInfluences![0] = lerp(0.13 + 0.45 * arc + 0.29 * withdraw + 0.12 * afterNo, 0.23, inHand);
      // Push progress is the sole clock while Zhou hesitates. Releasing
      // E stops both the sheet and the fingers, including the small bend.
      const letGo = left ? 0 : taking ? 1 - ease(age, 0.31, 0.96) : returned ? ease(age, 0.13, 0.76) : 0;
      const release = left
        ? 0
        : taking
          ? 1 - ease(age, 0.72, 1.16)
          : returned
            ? ease(age, 0, 0.32)
            : send * 0.12;
      const shine = !left && p.glint && (b.slip > 0.97 || inHand === 1) && b.near(p) ? p.glint : 0;
      press(other ? 0 : (1 - release) * (1 - inHand), shine);
      palm.visible = !other && letGo < 0.997 && inHand < 1;
      if (palm.visible) {
        palm.position.set(
          side * ((left ? 0.056 : 0.053) + 0.039 * letGo),
          (left ? -0.0328 : -0.028) - 0.245 * letGo,
          0.001 + 0.041 * letGo,
        );
        palm.rotation.set(-0.032 - 0.17 * letGo, side * 0.038, -side * (0.025 + 0.26 * letGo));
        hinge.rotation.set(0.074 * release, 0.329 * release, 0.084 * release);
      }
    }
  };
}
