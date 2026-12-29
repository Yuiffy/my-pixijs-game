import { tableRig } from "./castDateAct";
import { dateStyle, visitor } from "./castDateStyle";
import { datePortrait } from "./castDatePortrait";
import { linPortrait } from "./linPortrait";
import { attire, currentLook } from "./linWardrobe";
import * as T from "three";
import {
  clamp,
  costume,
  gauss,
  mix,
  pi,
  skeleton,
  smooth,
  tau,
  type CastKind,
  type CastPose,
} from "./castBody";
import { handlePose } from "./castHandle";
import { sculpt } from "./castFace";
import { dressRig } from "./castLight";
import { Loom } from "./castSurface";
import { sew } from "./castWardrobe";
import { setCastGeometry } from "./firstFrame";

export type { CastKind, CastPose } from "./castBody";

const templates = new Map<string, ReturnType<Loom["bake"]>>();
const shortTurn = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** Figures face +Z. Position and rotate root in the scene, then supply a pose. */
export function cast(kind: CastKind, variant = 0, firstLook?: number) {
  const p = dateStyle(costume(kind, variant));
  const { dead, wraith, watcher, date, elder, commuter, wedding } = p;
  const r = skeleton(p);
  const { root, hips, chest, head, eyes, jaw, locks, fringe, limbs } = r;
  const id = `${kind}.${p.i}`;
  root.name = id;
  const person = kind === "date";
  const appointment = visitor(p);
  const perform = appointment ? tableRig(r, p) : undefined;
  const preferred = () => (appointment ? p.look : (person ? (p.i ? p.i % attire.length : currentLook()) : 0));
  function geometry(index: number) {
    const key = person ? `${id}.${index}` : id;
    let geo = templates.get(key);
    if (!geo) {
      const loom = new Loom();
      const wearing = person && !appointment ? { ...p, ...attire[index], look: index } : p;
      sew(loom, r, wearing);
      if (appointment) datePortrait(loom, r, p);
      else if (person) linPortrait(loom, r, wearing);
      else sculpt(loom, r, p);
      geo = loom.bake();
      templates.set(key, geo);
    }
    return geo;
  }
  let look = appointment ? p.look : firstLook ?? preferred();
  let levels = geometry(look);
  const { act, lamp, shadow, expression, drape, mesh } = dressRig(r, p, levels[0]);
  let level = 0;
  const wrist = new T.Quaternion();
  const holdCup = new T.Euler(0, 0, 0, "YXZ");
  // Socket for the umbrella handle, in the right hand (negative local X).
  const palm = new T.Group();
  palm.position.set(0.035, -p.palm * 0.976, 0.003);
  limbs[0].hand.add(palm);
  const handle = date ? handlePose(r, p, palm) : undefined;
  function update(pose: CastPose) {
    if (!root.visible) return;
    // Use a little hysteresis around each transition. The same template
    // can be on screen more than once, so switch per mesh, never globally.
    const range = pose.distance ?? 0;
    const farCutoff = (dead ? 12.84 : 10.42) + (level === 2 ? -0.71 : 0.71);
    const middle = (dead ? 5.924 : 4.61) + (level === 0 ? 0.426 : -0.426);
    const next = range > farCutoff ? 2 : range > middle ? 1 : 0;
    const suit = pose.look ?? preferred();
    const change = person && !appointment && suit !== look && !!attire[suit];
    if (change) {
      look = suit;
      levels = geometry(look);
    }
    if (level !== next || change) {
      level = next;
      setCastGeometry(mesh, levels[next]);
    }
    const t = pose.time;
    const off = t + 0.813 * p.i;
    const seat = clamp(pose.seated ?? 0);
    const sneak = commuter ? clamp(pose.sneak ?? 0) : 0;
    const toast = clamp(pose.toast ?? 0);
    const talking = clamp(pose.speak ?? 0);
    const annoyed = clamp(pose.annoyed ?? 0);
    mesh.material.uniforms.annoyed.value = annoyed;
    const listen = watcher ? clamp(pose.listen ?? 0) : 0;
    const stoop = wraith ? clamp(pose.stoop ?? 0) : 0;
    const rush = clamp(pose.attack ?? 0);
    const stretch = clamp(pose.reach ?? 0);
    const reply = pose.waveReply;
    const offer = clamp(pose.offer ?? 0);
    const pickup = date ? clamp(pose.pickup ?? 0) : 0;
    const carrying = date ? clamp(pose.carrying ?? 0) : 0;
    const handleWeight = Math.max(
      smooth(pickup * 1.66),
      carrying * (1 - offer),
    );
    const alarm = clamp(pose.alarm ?? (dead ? 0.17 : 0));
    const movement = clamp(pose.walk ?? 0) * (1 - seat) * (1 - pickup);
    const shoes = clamp(pose.shoes ?? 0) * (1 - movement);
    const waiting =
      kind === "date" && (p.i === 1 || p.i === 2)
        ? seat * (1 - handleWeight)
        : 0;
    const reading = p.i === 1 ? waiting * smooth((range - 2.64) / 1.67) : 0;
    const gazeYaw = clamp(
      shortTurn(pose.targetYaw ?? 0),
      wedding ? -pi : -1.63,
      wedding ? pi : 1.63,
    );
    const yaw = mix(gazeYaw, -0.217 + 0.021 * Math.cos(2.39 * t), reading);
    const pitch = mix(
      clamp(pose.targetPitch ?? 0, -0.627, 1.07),
      0.536 - 0.053 * Math.sin(2.04 * t),
      reading,
    );
    const light = clamp(pose.light ?? 1, 0.045, 2.5);
    const warm = clamp(pose.warm ?? 0, -1, 1);
    const near = 1 - smooth(((pose.distance ?? 6) - 0.5) / 3.5);
    const breath = Math.sin(off * 1.84) + 0.2 * Math.sin(off * 2.48);
    const anxious = Math.sin(off * 5.3 + Math.sin(t * 12.3));
    const speed = pose.stride ?? t * (1.22 + 2.57 * rush);
    const step = (speed / (dead ? 1.692 : 1.358) + p.i * 0.5) % 1;
    const wave = Math.sin(step * tau);
    const cycle = Math.cos(step * tau) * movement;
    const contact = Math.abs(cycle);
    const pain = dead
      ? Math.sin(t * 16 + 4 * p.i) + 0.413 * Math.sin(t * 32 + 0.72 * p.i)
      : 0;
    const natural = 0.016 * breath;
    const emphasis = talking * (0.56 + 0.44 * Math.sin(off * 8.6));
    const run = movement * rush;
    const crouch = dead ? (wraith ? 0.094 : 0.037) * rush : 0;
    const distanceToFloor =
      p.hip - 0.009 - 0.276 * sneak - stoop * 0.168 - 0.066 * contact * contact - crouch - 0.038 * run;
    const seatHeight = 0.547 + (elder ? 0.009 : 0);
    hips.position.y = mix(
      mix(distanceToFloor, seatHeight, seat),
      wraith ? 0.551 : 0.406,
      pickup,
    );
    hips.position.x = 0.034 * wave * movement + 0.005 * breath;
    r.hem.position.y = date ? 0 : 0.139 * seat;
    r.hem.position.z = date ? 0 : 0.033 * seat;
    hips.position.z =
      0.123 * Math.sin(pi * seat) - 0.012 * seat - 0.16 * pickup - 0.102 * sneak;
    hips.rotation.set(0, 0.074 * cycle, -0.034 * wave * movement, "YXZ");
    const bow = dead
      ? wraith
        ? 0.094 + 0.312 * rush
        : 0.087 + 0.187 * rush
      : elder
        ? 0.112
        : 0.031;
    chest.rotation.set(
      bow +
        (commuter ? 0.178 : 0.073) * seat +
        natural * 0.47 +
        0.043 * emphasis +
        0.044 * run +
        0.1 * toast +
        0.261 * Math.sin(pi * seat),
      (wedding || commuter ? 0 : 0.229 * yaw) - 0.13 * cycle,
      (dead ? 0.068 : 0.022) * wave * movement + 0.014 * breath,
      "YXZ",
    );
    if (pickup > 0) {
      chest.rotation.x = mix(chest.rotation.x, wraith ? 1.223 : 1.31, pickup);
      chest.rotation.y = mix(chest.rotation.y, -0.056, pickup);
      chest.rotation.z = mix(chest.rotation.z, 0.073, pickup);
    }
    chest.rotation.x += sneak * 0.416;
    if (listen) {
      chest.rotation.x += listen * 0.134;
      chest.rotation.z -= listen * 0.087;
    }
    if (stoop) {
      chest.rotation.x += stoop * 0.75;
      chest.rotation.z += stoop * (p.i === 1 ? -0.132 : 0.132);
    }
    chest.position.y = chest.rest.y + 0.0038 * breath;
    const twist = wedding
      ? 0.093 * Math.sin(0.925 * t + p.i) + (p.i % 2 ? 0.125 : -0.12)
      : wraith
        ? 0.247 * Math.sin(off * 2.6) + 0.108 * pain * near
        : watcher
          ? 0.351 + 0.155 * Math.sin(off * 1.68) + 0.06 * pain
          : 0;
    const pitchBias = commuter
      ? -0.183 - 0.34 * sneak
      : wedding
        ? -0.093
        : dead
          ? -bow + (wraith ? -0.086 : 0.058) + 0.035 * pain
          : -0.041 - 0.53 * bow;
    head.rotation.set(
      pitch +
        pitchBias +
        0.024 * breath +
        0.065 * emphasis +
        0.021 * run * Math.cos(step * tau * 2),
      wedding || commuter
        ? yaw
        : yaw * 0.788 +
            0.036 * Math.sin(off * 1.46) +
            (dead ? 0.075 * pain : 0),
      twist +
        (pose.tilt ?? 0) +
        0.026 * Math.sin(off * 1.26) +
        0.047 * toast +
        (date && !dead ? 0.054 * stretch : 0),
      "YXZ",
    );
    if (pickup > 0) {
      head.rotation.x = mix(head.rotation.x, -0.153, pickup);
      head.rotation.y = mix(head.rotation.y, -0.327, pickup);
      head.rotation.z *= 1 - 0.873 * pickup;
    }
    const blink = commuter
      ? 1 - alarm
      : dead || wedding
        ? 0
        : gauss(off % 4.37, 1.087, 0.068) +
          0.967 * gauss(off % 7.61, 3.217, 0.071);
    eyes.scale.y = (1 - 0.984 * clamp(pose.eyelids ?? blink)) * (1 - 0.225 * annoyed);
    if (reply) {
      head.rotation.x += 0.153 * reply.nod;
      head.rotation.z -= 0.055 * reply.nod;
      eyes.scale.y *= 1 - 0.36 * reply.nod;
    }
    // Brief eye contact returns between glances. The irises shift in the
    // sockets, while the wetline and eyelashes stay attached to the lids.
    if (!dead && !wedding && !commuter) {
      const glance = Math.sin(off * 1.46);
      const dart = smooth((Math.sin(2.31 * off) - 0.56) * 2.4);
      r.gaze.position.x =
        -0.00086 * glance + 0.00071 * dart * Math.sin(off * 4.77);
      r.gaze.position.y =
        -0.00028 * (natural + emphasis) + 0.00028 * dart - 0.00079 * reading;
    }
    if (person) {
      const warmth = pose.smile ?? (offer * 0.8 + 0.17 * talking + toast * 0.5 - 0.81 * alarm);
      expression.set(
        r.gaze.position.x * 90 + yaw * 0.076 - (pose.lookAtLens ?? 0) * 0.71,
        r.gaze.position.y * 90 - 0.097 * pitch,
        eyes.scale.y,
        clamp(warmth + (reply ? 0.24 * reply.nod : 0), -1, 1),
      );
    }
    const speech = clamp(
      0.527 + 0.325 * Math.sin(t * 21.64) + 0.238 * Math.cos(t * 13.17),
    );
    const opening = dead
      ? 0.18 + 0.45 * rush + 0.32 * stretch + 0.149 * anxious
      : clamp(pose.jawOpen ?? (talking * speech));
    jaw.rotation.x = (wraith ? 0.257 : watcher ? 0.183 : 0.045) * opening;
    jaw.position.y =
      jaw.rest.y - (wraith ? 0.019 : watcher ? 0.014 : person ? 0.0045 : 0.003) * opening;
    locks.rotation.set(
      0.047 * movement + 0.042 * natural - 0.612 * pickup,
      -0.131 * yaw,
      0.067 * wave * movement + 0.017 * breath,
    );
    fringe.rotation.set(
      -0.016 * breath -
        (dead ? 0.135 : 0.813) * pickup -
        (dead ? 0 : 0.131 * run),
      0.026 * wave * movement - (dead ? 0 : 0.23 * yaw),
      0.027 * anxious,
    );

    for (const { s, thigh, shin, foot, arm, elbow, hand, prop } of limbs) {
      // Feet plant through the support half of a stride. Solve in the sagittal
      // plane instead of rocking rigid legs about the hip.
      const u = (step + (s < 0 ? 0.5 : 0)) % 1;
      const swing = clamp((u - 0.516) / 0.484);
      const pass = Math.sin(pi * swing);
      const footTravel = u <= 0.516 ? 1 - u / 0.258 : -1 + 2 * smooth(swing);
      const far = movement * (dead ? 0.396 : 0.315) * (1 + 0.124 * rush - 0.22 * sneak);
      const lift = (0.098 + 0.137 * rush) * pass * movement * (1 - 0.48 * sneak);
      const fy = hips.position.y - p.ankle - lift;
      const fz = mix(
        footTravel * far + 0.102 * sneak + 0.029 * s * (1 - movement) + pickup * 0.16 + shoes * (0.046 - s * 0.009),
        0.411,
        seat,
      );
      const l1 = p.leg * 0.516;
      const l2 = p.leg * 0.484;
      const d = clamp(Math.hypot(fz, fy), 0.02, l1 + l2 - 0.0001);
      const knee =
        pi -
        Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
      const flex =
        -Math.atan2(fz, fy) -
        Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
      thigh.rotation.set(flex, 0.066 * s * (1 + seat), 0.031 * s);
      shin.rotation.x = knee;
      foot.rotation.set(-flex - knee + 0.193 * pass * movement, 0.104 * s, 0);
      const stepArm = cycle * s;
      let upper = 0.049 + 0.014 * breath + stepArm * (0.372 + 0.325 * rush);
      let spread = s * (0.125 + 0.019 * anxious);
      let fore =
        -0.239 -
        0.048 * Math.sin(off * 1.45 + s) -
        0.278 * movement -
        0.412 * run;
      let roll = 0;
      let turn = 0;
      let liftHand = 0.064;
      if (seat > 0) {
        upper = mix(upper, -0.343, seat);
        fore = mix(fore, -1.107, seat);
        spread += 0.084 * seat * s;
      }
      if (kind === "camera" && s < 0) {
        upper = mix(-0.36, -1.34, toast);
        fore = mix(-1.08, -1.24, toast);
        spread = -0.11;
        turn = 0.16;
      }
      if (kind === "relative" && s < 0) {
        upper =
          mix(-0.317 - seat * 0.103, -1.169, toast) +
          0.048 * stepArm +
          0.056 * emphasis;
        fore = mix(-0.976, -1.095, toast) + 0.016 * breath;
        spread = s * (0.232 - 0.153 * toast);
        turn = 0.147 * yaw;
      }
      if (kind === "relative" && s > 0) {
        upper -= 0.115 * talking;
        fore -= 0.34 * talking;
        roll = 0.283 * talking;
      }
      if (date && !dead) {
        if (s > 0) {
          upper = seat * -0.375 + 0.091 * stepArm + (pose.posing ?? 0) * 0.67;
          fore = -0.087 - 0.193 * seat;
          spread = s * (0.213 + 0.155 * seat);
        } else {
          const hello = clamp(stretch + 0.337 * talking);
          upper = mix(upper, -0.71, hello);
          fore = mix(fore, -1.965, hello);
          spread += s * 0.593 * hello;
          roll = hello * 0.432 * Math.sin(t * 5.4);
          liftHand = -0.478 * hello;
          turn = 0.221 * hello;
          const show = carrying > 0 ? clamp(carrying + offer) : offer;
          upper = mix(upper, -1.092 + 0.023 * breath, show);
          fore = mix(fore, -0.583 - 0.021 * breath, show);
          spread = mix(spread, -0.076, show);
          liftHand = mix(liftHand, 0.069, show);
          turn = mix(turn, 0.038, show);
          roll *= 1 - show;
          const tap = pose.thanks ?? 0;
          if (tap > 0) {
            const beat = pose.knock ?? 0;
            upper = mix(upper, -0.52 - 0.06 * beat, tap);
            fore = mix(fore, -1.496 + 0.169 * beat, tap);
            turn = mix(turn, 0.043, tap);
            spread = mix(spread, -0.268, tap);
            roll = mix(roll, 1.37, tap);
            liftHand = mix(liftHand, 0.43 + 0.211 * beat, tap);
          }
        }
      }
      if (dead) {
        const grasp = wraith
          ? clamp(0.146 + 0.656 * rush + 0.305 * stretch + 0.091 * anxious * s)
          : s > 0
            ? 0
            : clamp(0.172 + 0.417 * rush + 0.456 * stretch);
        upper = mix(
          0.096 + 0.28 * stepArm,
          -1.73 + 0.131 * pain * s - 0.156 * near,
          grasp,
        );
        fore = mix(-0.136, -0.305 - 0.113 * stepArm, grasp);
        turn = -s * 0.034;
        spread = s * (0.21 + 0.091 * anxious + 0.213 * grasp);
        roll = s * 0.26 * grasp;
        liftHand = 0.426 * grasp + 0.134 * Math.sin(t * 7 + s);
      }
      if (stoop) {
        // One wrist hangs just off the tiles. The opposite forearm folds
        // against the chest instead of reaching forward in the run pose.
        const loose = s === (p.i === 1 && !pose.cup ? 1 : -1);
        upper = mix(upper, loose ? -0.79 : -1.08, stoop);
        fore = mix(fore, loose ? -0.18 : -1.95, stoop);
        spread = mix(spread, s * (loose ? 0.14 : 0.43), stoop);
        turn = mix(turn, loose ? 0 : -s * 0.93, stoop);
        liftHand = mix(liftHand, loose ? 0.28 : -0.21, stoop);
      }
      if (wraith && s > 0 && pose.cup) {
        // The free hand stays out of the glass as she turns to knock.
        const folding = clamp(pose.cup.weight + stoop);
        upper = mix(upper, 0.21, folding);
        fore = mix(fore, -0.31, folding);
      }
      if (listen && s > 0) {
        // Gather the keys close while the coin is still ringing.
        upper = mix(upper, -0.66, listen);
        fore = mix(fore, -1.85, listen);
        spread = mix(spread, 0.28, listen);
        turn = mix(turn, -0.79, listen);
      }
      if (commuter || wedding) {
        upper = commuter ? -0.27 : -0.454;
        spread = s * (commuter ? 0.018 : 0.184);
        fore = commuter ? (s < 0 ? -1.341 : -0.899) : -0.921;
        turn = -s * (commuter ? (s < 0 ? 0.286 : 0.141) : 0.071);
      }
      if (pickup > 0 && s > 0) {
        upper = mix(upper, wraith ? 0.245 : 0.48, pickup);
        fore = mix(fore, wraith ? -0.984 : -1.124, pickup);
        spread = mix(spread, wraith ? 0.694 : 0.483, pickup);
        turn *= 1 - pickup;
      }
      if (annoyed && s < 0) {
        // Lin brings her free hand to her waist and tips her elbow out.
        const handOnHip = annoyed * (1 - movement) * (1 - carrying);
        upper = mix(upper, 0.836, handOnHip);
        fore = mix(fore, -1.923, handOnHip);
        spread = mix(spread, -0.324, handOnHip);
        turn = mix(turn, 0.803, handOnHip);
        liftHand = mix(liftHand, 0.343, handOnHip);
        roll = mix(roll, -0.51, handOnHip);
      }
      arm.rotation.set(upper, turn, spread, "YXZ");
      elbow.rotation.set(fore, 0, 0);
      hand.rotation.set(liftHand, roll, 0.031 * s);
      if (reply && s < 0) {
        // A small sideways sweep at the shoulder leads the free hand.
        // Rolling around the fingers alone barely moves its silhouette.
        arm.rotation.y += 0.102 * reply.sway;
        hand.rotation.y *= 1 - 0.78 * reply.accent;
        hand.rotation.z += 0.18 * reply.sway;
      }
      if (kind === "relative" && s < 0) {
        // Keep the fingers on the cup through the whole toast. Its local
        // +Y lines up with the spread of the fingers along the hand's +Z.
        wrist
          .copy(hips.quaternion)
          .multiply(chest.quaternion)
          .multiply(arm.quaternion)
          .multiply(elbow.quaternion)
          .invert();
        holdCup.set(
          -pi * 0.5 + 0.074 * toast + 0.012 * breath,
          0.143 * yaw + 0.082,
          0.014 * breath,
          "YXZ",
        );
        hand.quaternion.setFromEuler(holdCup).premultiply(wrist);
        prop.rotation.set(pi * 0.5, 0, 0);
        continue;
      }
      if (handle && s < 0) {
        handle(pickup, handleWeight, run, cycle, waiting, t, pose.cup);
        const grip = Math.max(
          smooth((pickup - 0.71) / 0.29) * 0.868,
          clamp(offer + carrying + (pose.cup?.weight ?? 0)),
        );
        const curl = p.i === 1 ? 1.039 + 0.043 * Math.sin(t * 2.04) : -0.258;
        prop.rotation.set(
          0,
          0,
          grip * (wraith ? 2.548 : 2.179) + waiting * curl,
        );
        if (wraith) prop.scale.y = 1 - 0.459 * grip;
        continue;
      }
      wrist
        .copy(hips.quaternion)
        .multiply(chest.quaternion)
        .multiply(arm.quaternion)
        .multiply(elbow.quaternion)
        .multiply(hand.quaternion);
      prop.quaternion.copy(wrist).invert();
      if (watcher) {
        prop.rotateX((-0.334 * stepArm - 0.179 * anxious) * (1 - 0.85 * listen));
        prop.rotateZ(0.152 * Math.sin(off * 8.45) * (1 - 0.85 * listen));
      } else if (commuter) {
        prop.rotateX(0.882);
      } else if (date) {
        prop.rotateX(-stepArm * 0.358);
      } else if (kind === "camera" && s < 0 && pose.posing) {
        prop.rotateY((yaw + 0.044) * pose.posing);
        prop.rotateX(toast * 0.117 - 0.14 * pose.posing);
      } else prop.rotateX(toast * 0.117);
    }
    if (person) drape.set(limbs[0].thigh.rotation.x, limbs[1].thigh.rotation.x, seat, shoes);
    perform?.(pose);
    r.sync();
    act.set(t, rush, alarm, near);
    lamp.set(
      light * (1 + 0.277 * warm),
      light * (1 - 0.084 * warm),
      light * (1 - 0.316 * warm),
    );
    shadow.position.z = seat * 0.23 - 0.092 * movement;
  }
  update({ time: 0 });
  return { root, head, eyes, palm, paneFold: drape, leftHand: limbs[1].hand, rightHand: limbs[0].hand, device: limbs[0].prop, update, height: p.height };
}
