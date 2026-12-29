import * as T from "three";
import { clamp, gauss, mix, pi, smooth, type CastPose, type Person, type Rig } from "./castBody";
import { lines } from "./lines";
import { chargeOrigin } from "./datePlan";
import type { Play } from "./play";

// Contact in world space for the paper tickets, published by meetings().
export const ticketTip = new T.Vector3();
let ready = false;
export const ticketReady = () => ready;
export function publishTicket(hand?: T.Object3D, height = 0) {
  ready = !!hand;
  // Pad of the middle finger. In the bind pose the hand points down -Y.
  if (hand) hand.localToWorld(ticketTip.set(0.032, -height * 0.053 - 0.075, 0.013));
}

export type TableMotion = {
  call: number;
  lean: number;
  turn: number;
  flinch: number;
  point: number;
  caseLift: number;
  reach: number;
  pass: number;
};
export function atTable(g: Play): Partial<CastPose> {
  const s = g.story;
  const b = s.before;
  const { phase, result, age } = b;
  const id = s.line?.id;
  const lineAge = s.line ? g.clock - s.line.start : 0;
  const herLine = id && lines[id].speaker === ["何晴", "方遥", "陈敏"][s.round];
  const speaking = herLine ? smooth(lineAge * 10) * smooth((lines[id].seconds - lineAge) * 6) : 0;
  const terrace = s.round === 0;
  const film = s.round === 1;
  const caseLift = film ? b.offeringReel : 0;
  const idle = phase === "outside" && !result;
  const call =
    terrace && (idle || id === "benchPhone" || (phase === "hello" && id !== "benchDeal" && age < 4.5))
      ? 1
      : id === "benchDeal"
        ? 1 - smooth(lineAge / 0.94)
        : 0;
  const pier = phase === "found" ? gauss(age, 0.82, 0.64) : 0;
  const camera = terrace ? b.lens : 0;
  const ticket = phase === "farewell";
  const offered = ticket && result === "offered";
  const returned = ticket && result === "returned";
  const ask = phase === "receive";
  // A quick arrival can put the tickets in the player's hand while
  // Chen is still waiting for a call to finish. She looks up for the
  // invitation and glances down at the pair on “特意买了两张”.
  const waiting = ask ? smooth((age - 0.58) / 0.74) * (1 - smooth(b.push / 0.49)) : 0;
  const checkSeats = waiting * (id === "flowerHi" ? gauss(lineAge, 3.41, 0.61) : 0);
  const question = waiting * (id === "flowerAsk" ? gauss(lineAge, 0.95, 0.52) : 0);
  // She accepts the edge of the paper, and slides it forward as she declines.
  const showing = s.round === 2 && phase === "hello" ? 0.61 * smooth(age / 0.49) : 0;
  const reach = film
    ? offered
      ? smooth((b.rightTicket - 0.13) / 0.43)
      : 0
    : ask
      ? 0.61 + 0.39 * smooth(age / 0.61)
      : returned
        ? 1 - smooth((age - 0.85) / 0.98)
        : showing;
  const pass = film && offered ? smooth((b.answerAge - lines.reelAsk.seconds - 0.9) / 1.31)
    : ask ? smooth(age / 0.46) - b.push - 0.069 * waiting * (1 - Math.cos(age * 1.87)) : 0;
  const point = terrace
    ? id === "benchDeal"
      ? gauss(lineAge, 2.86, 0.61)
      : 0
    : film
      ? Math.max(pier, 0.53 * b.viewer)
      : id === "flowerHi"
        ? gauss(lineAge, 3.24, 0.7)
        : 0;
  // Flinch toward the first sound, not toward the player or the pursuer's
  // changing position. The lightbox and central bridge are opposite turns.
  const origin = chargeOrigin(s);
  const side = (origin.x - s.seat.x) * Math.cos(s.seat.yaw) - (origin.z - s.seat.z) * Math.sin(s.seat.yaw);
  const sign = side < 0 ? -1 : 1;
  const startled = s.chase ? smooth((s.chaseTime - 0.065) / 0.33) : 0;
  const turn = sign * startled * (1 - 0.42 * smooth((s.chaseTime - 2.17) / 2.8));
  const flinch = s.chase ? gauss(s.chaseTime, 0.413, 0.203) : 0;
  const reading = idle && !terrace ? 1 : 0;
  // As soon as the pier comes into view she looks up to share the
  // discovery. Keep her eyes above the top rail of the film viewer.
  const watch = film ? b.viewer * (phase === "found" ? 0.041 : 0.198) : camera;
  const glance = clamp(
    0.82 * reading + 0.67 * watch + 0.53 * reach + (film ? 0.061 : 0.201) * point +
      0.63 * call + 0.72 * caseLift * gauss(age, 0.49, 0.33) - 0.477 * waiting + 0.639 * checkSeats - 0.055 * question,
  );
  const nod =
    0.123 * speaking * gauss(lineAge, 0.47, 0.152) +
    (id === "flowerFine" ? 0.16 * gauss(lineAge, 0.92, 0.193) : 0);
  const shake = id === "reelNo" ? 0.132 * Math.sin(7.4 * lineAge) * gauss(lineAge, 1.2, 0.57) : 0;
  const yaw = Math.atan2(g.x - s.seat.x, g.z - s.seat.z) - s.seat.yaw;
  const toPlayer = Math.atan2(Math.sin(yaw), Math.cos(yaw));
  const range = Math.hypot(g.x - s.seat.x, g.z - s.seat.z);
  const reaction = film ? (phase === "found" ? smooth(age / 0.38) : phase === "offer" ? 1 : 0) : 0;
  const notice = terrace && b.cupAge >= 0 ? smooth(b.cupAge / 0.36) * (1 - smooth((b.cupAge - 1.34) / 0.92)) : 0;
  const relief = terrace && ticket && result !== "left" ? smooth(age / 0.53) * (b.cupAge < 0 ? 1 : 0.22) : 0;
  const smile = terrace
    ? 0.065 + relief * 0.77 + 0.13 * speaking - 0.22 * call - 0.18 * camera
    : film
      ? 0.25 + 0.49 * reaction + 0.17 * speaking - (id === "reelNo" ? smooth(lineAge / 3.5) * 0.55 : 0)
      : 0.34 + 0.22 * speaking - 0.66 * (returned ? 1 - smooth((b.answerAge - 6.17) / 2.6) : b.push);
  const avert = returned ? 0.17 * gauss(age, 0.59, 0.37) : 0.081 * checkSeats;
  return {
    seated: 1,
    targetYaw: mix(
      mix(clamp(toPlayer, -1.32, 1.32) * (1 - 0.7 * reading - 0.79 * call) + shake - 0.29 * call + avert, 0.246, notice),
      1.55 * turn,
      startled,
    ),
    targetPitch: mix(
      mix(Math.atan2(1.23 - g.eye, Math.max(0.53, range)), 0.338, glance) + 0.42 * notice +
        nod +
        0.027 * Math.sin(g.clock * 1.31) +
        avert,
      -0.097 - 0.136 * flinch,
      startled,
    ),
    tilt: (terrace ? -0.046 : film ? 0.053 : -0.025) + 0.105 * call + 0.062 * pier +
      sign * flinch * 0.148 - 0.043 * waiting - 0.088 * question,
    smile: mix(smile - 0.37 * notice + 0.084 * question, -0.85, startled),
    speak: Math.max(speaking, 0.55 * flinch),
    alarm: flinch * 0.135,
    light: (film || terrace ? 1.14 : 1.015) - 0.245 * startled + 0.16 * b.flash,
    warm: (film ? 0.31 : terrace ? 0.105 : 0.245) - 0.29 * startled,
    meeting: {
      call,
      turn,
      flinch,
      reach,
      pass,
      point,
      caseLift,
      lean:
        0.03 * caseLift - 0.061 * b.viewer +
        0.023 * pier +
        0.054 * reach +
        0.017 * question -
        0.072 * camera -
        0.039 * call -
        0.11 * flinch -
        0.054 * startled,
    },
  };
}

// Independent wrist targets allow a phone to follow the ear and a forefinger
// to stay still as the shoulder moves. All distances here are in actor space.
export function tableRig(r: Rig, p: Person) {
  const { hips, chest, head } = r;
  const vec = () => new T.Vector3();
  const quat = () => new T.Quaternion();
  const upper = p.upperArm;
  const lower = p.lowerArm;
  const x = vec();
  const y = vec();
  const z = vec();
  const axis = new T.Vector3(1, 0, 0);
  const shoulder = vec();
  const line = vec();
  const pole = vec();
  const origin = vec();
  const offset = vec();
  const spot = vec();
  const target = vec();
  const ear = vec();
  const parent = quat();
  const basis = new T.Matrix4();
  const upperQ = quat();
  const wrist = quat();
  const aim = quat();
  const euler = new T.Euler();
  const flat = (side: number) => wrist.setFromEuler(euler.set(-pi / 2, (-side * pi) / 2, 0));
  function solve(index: number, call = 0) {
    const { arm, elbow, hand, s, prop } = r.limbs[index];
    shoulder.copy(arm.rest).applyQuaternion(parent).add(origin);
    line.copy(spot).sub(offset.applyQuaternion(wrist)).sub(shoulder);
    const d = clamp(line.length(), Math.abs(upper - lower) + 0.0001, upper + lower - 0.0001);
    line.normalize();
    pole.set(s * (0.51 + 0.43 * call), -0.79, -0.54 + 0.75 * call);
    pole.addScaledVector(line, -pole.dot(line)).normalize();
    const along = (upper * upper + d * d - lower * lower) / (2 * d);
    const bend = Math.sqrt(Math.max(0, upper * upper - along * along));
    y.copy(line).multiplyScalar(along).addScaledVector(pole, bend);
    z.copy(y).addScaledVector(line, -d).normalize();
    y.normalize().negate();
    x.crossVectors(z, y).normalize();
    const angle = -Math.acos(clamp(y.dot(z), -1, 1));
    z.crossVectors(x, y);
    upperQ.setFromRotationMatrix(basis.makeBasis(x, y, z));
    arm.quaternion.copy(parent).invert().multiply(upperQ);
    elbow.quaternion.setFromAxisAngle(axis, angle);
    hand.quaternion.copy(upperQ).multiply(elbow.quaternion).invert().multiply(wrist);
    prop.quaternion.identity();
  }
  return ({ time, meeting: a }: CastPose) => {
    if (!a) return;
    const { lean, call, reach, pass, turn, flinch, point } = a;
    const quiet = Math.sin(time * 1.97 + p.i);
    chest.rotation.x += lean;
    chest.rotation.y += 0.417 * turn;
    chest.rotation.z += 0.117 * turn - 0.022 * point;
    head.rotation.x -= 0.68 * lean;
    parent.copy(hips.quaternion).multiply(chest.quaternion);
    origin.copy(chest.position).applyQuaternion(hips.quaternion).add(hips.position);
    // Keep the photographer's hand clear of both coffee cups.
    flat(-1);
    offset.set(0.032, -p.palm - 0.075, 0.013);
    spot.set(p.chen ? -0.094 : -0.071, (p.chen ? 0.674 : 0.65) + quiet * 0.004, 0.328);
    if (p.i === 4) {
      // Lift above the wood before extending over the edge of the table.
      spot.x = mix(spot.x, -0.155, point);
      spot.y = mix(spot.y, 0.871, smooth(point / 0.63));
      spot.z = mix(0.258, 0.443, smooth((point - 0.41) / 0.59));
    } else spot.lerp(target.set(-0.109, 0.897, 0.431), point);
    spot.lerp(target.set(-0.018, 0.899 + 0.015 * pass, 0.456 + 0.109 * pass), reach);
    if (p.i === 5) spot.lerp(target.set(-0.069, 1.005 + 0.004 * quiet, 0.448), a.caseLift);
    // One palm turns outward at the noise. Leave the other on the thigh
    // to brace the turn, keeping both elbows below the shoulders.
    const recoil = Math.abs(turn);
    spot.lerp(target.set(-0.184, 0.871 + 0.116 * flinch, 0.339), recoil);
    wrist.slerp(aim.setFromEuler(euler.set(-2.266, 0.838, -0.33)), recoil);
    solve(0);
    if (p.i === 4) {
      const phone = r.limbs[1].prop;
      phone.position.set(-0.031, -0.09, 0.002);
      offset.copy(phone.position);
      aim.copy(parent).multiply(head.quaternion);
      ear.copy(head.position).applyQuaternion(parent).add(origin);
      target
        .set(0.111, r.eyes.rest.y - 0.038, 0.041)
        .applyQuaternion(aim)
        .add(ear);
      spot.set(0.127, 0.714 + quiet * 0.007, 0.237).lerp(target, call);
      spot.z += 0.147 * Math.sin(call * pi);
      spot.x += 0.058 * Math.sin(call * pi);
      aim.multiply(upperQ.setFromEuler(euler.set(-pi - 0.48, 0.085, 0.021)));
      wrist.setFromEuler(euler.set(-1.916, 1.292, -0.081)).slerp(aim, call);
      solve(1, call);
    } else {
      flat(1);
      offset.set(-0.029, -p.palm - 0.071, 0.014);
      spot.set(p.chen ? 0.116 : 0.092, (p.chen ? 0.672 : 0.648) - quiet * 0.004, 0.285);
      spot.lerp(target.set(0.138, (p.chen ? 0.68 : 0.658) + 0.011 * flinch, 0.354), recoil);
      solve(1);
    }
  };
}
