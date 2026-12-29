import type * as T from "three";
import { clamp, gauss, mix, smooth } from "./castBody";
import { dinnerRig } from "./pressureCastRig";
import { setCastGeometry } from "./firstFrame";
import type { PressureFrame } from "./pressureFrame";

const between = (t: number, start: number, stop: number, edge: number) => smooth((t - start) / edge) * smooth((stop - t) / edge);

function atTable(root: T.Group, mother: boolean) {
  const { r, view, levels, contact, left, right } = dinnerRig(root, mother);
  const { chest, head, eyes, gaze, jaw } = r;
  const self = mother ? "mom" : "dad";
  const spouse = mother ? "dad" : "mom";
  const across = mother ? -1 : 1;
  let last = -1;
  let visit = -1;
  let yaw = 0;
  let pitch = 0;
  let intensity = 0;
  let listen = 0;
  let speech = 0;
  let lift = 0;
  let withdraw = 0;
  return (s: PressureFrame) => {
    const fight = s.scene === "fight";
    r.root.visible = s.scene === "home" || fight;
    if (!r.root.visible) {
      visit = -1;
      return;
    }
    const t = fight ? s.film : s.time;
    const key = fight ? 3 : s.year;
    const reset = key !== visit || last > t;
    const dt = reset ? 1 : t - last;
    const headRate = 1 - Math.exp(-dt * 6.4);
    const bodyRate = 1 - Math.exp(-dt * 4.9);
    const age = s.year * 0.5;
    last = t;
    visit = key;

    // In the argument he speaks across her, she answers, and both fall
    // silent while their son is still standing there. Replays use film time.
    const phase = t + (mother ? 2.174 : 0.53);
    const breath = Math.sin(1.88 * phase + 0.15 * Math.sin(3.34 * phase));
    const line = fight ? t - (mother ? 3.7 : 0.12) : s.speaking;
    const speaking = fight
      ? between(line, 0, mother ? 3.26 : 3.38, 0.17)
      : Number(s.speaker === self) * smooth(line / 0.17);
    const other = fight
      ? mother ? between(t, 0.1, 3.64, 0.45) : between(t, 3.64, 6.97, 0.5)
      : Number(s.speaker === spouse) * between(s.speaking, 0.22, 1.72, 0.48);
    const quiet = fight ? smooth((t - 9.38) / 1.31) : 0;
    // The edge of her hand catches the teacup at 5.44. For a moment both
    // look down at the tea, long before anyone reaches for a cloth.
    const spill = fight ? between(t, 5.45, 7.84, 0.46) : 0;
    const sweep = fight && mother ? smooth((t - 4.81) / 0.63) * smooth((6.17 - t) / 0.61) : 0;
    const hurt = s.mood === "hurt";
    const soft = s.mood === "soft";
    const hearing = soft || s.mood === "listen";
    const stress = fight ? 1 - quiet * 0.76 : clamp(0.14 + age * 0.39 + s.heat * 0.54);
    intensity = mix(intensity, stress * (hearing ? 0.39 : 1), bodyRate);
    listen = mix(listen, !fight && hearing ? 1 : 0, bodyRate);
    speech = mix(speech, speaking, 1 - Math.exp(-dt * 18));
    const emphasis = speech * (0.54 + 0.46 * Math.cos(7.21 * line + 0.51 * Math.sin(line * 3)));
    // Only a small nod after the pause. Listening does not undo their unease.
    const nod = listen * gauss(s.speaking, mother ? 1.58 : 2.32, 0.23);
    const hesitation = gauss(phase % 6.42, 3.51, 0.69) * (1 - speech);
    const down = fight ? quiet : clamp((hurt ? 0.69 : 0) + 0.064 * listen + 0.37 * hesitation);
    withdraw = mix(withdraw, down, bodyRate);

    // The eyes move before the head. If the player walks behind the seat,
    // let the gaze fall back to the table instead of snapping through 180°.
    const dx = r.root.position.x - (fight ? 0 : s.x);
    const dz = r.root.position.z - (fight ? -0.81 : s.z);
    const range = Math.hypot(dx, dz);
    const visible = smooth((dz + 0.67) / 0.85);
    const toPlayer = clamp(Math.atan2(dx, Math.max(0.24, dz)), -1.16, 1.16) * visible;
    const toPartner = across * (mother ? 1.04 : 0.9);
    // First follow the moving cover. Only reach for it once the player
    // lets go for good. Dad's free hand clears the rice bowl on the way.
    const book = fight ? undefined : s.savings;
    const held = book?.received ?? -1;
    const pause = book ? smooth(book.slide / 0.59) * (1 - smooth((held - 3.36) / 1.13)) : 0;
    const take = mother ? 0 : between(held, 0.15, 4.12, 0.92);
    const glance = fight ? other : Math.max(other * (0.67 + 0.17 * age), mother ? pause * 0.82 : 0);
    const look = mix(toPlayer, toPartner, glance);
    const away = fight && !mother ? -1.23 : across * (mother ? 0.15 : -0.34);
    const follow = mother ? 0 : pause;
    const aim = mix(mix(mix(look, away, withdraw), mother ? 0.312 : 1.02, spill), -0.31, follow);
    const lean = 0.085 + age * 0.066 + 0.011 * breath + speech * (0.043 + 0.063 * intensity)
      + 0.034 * emphasis + withdraw * (mother ? 0.115 : -0.089);
    chest.position.y = chest.rest.y + 0.004 * breath - 0.009 * age - 0.012 * withdraw;
    const bow = mix(lean, 0.532, sweep) + take * 0.203;
    // Use the seated, leaning eye line. The camera sinks when he pulls up
    // a chair or crouches. The cutaway camera in the argument is not him.
    const eyeHeight = r.hips.position.y + chest.position.y + Math.cos(bow) * head.position.y + head.scale.y * eyes.rest.y;
    const depth = Math.max(0.7, range - Math.sin(bow) * head.position.y * Math.cos(toPlayer));
    const level = fight ? -0.046 : clamp(Math.atan2(eyeHeight - (s.eye ?? 1.57), depth), -0.41, 0.39);
    const eyesDown = Math.max(withdraw, (1 - visible) * (1 - glance), spill, follow);
    const bend = mix(mix(level, 0.03, glance), fight && !mother ? 0.11 : 0.52, eyesDown);
    yaw = mix(yaw, aim, headRate);
    pitch = mix(pitch, bend, headRate);
    const refusal = (1 - listen) * intensity * speech * Math.sin(9.45 * line) * gauss(line, 1.19, 0.45);
    const turn = mix(0.195 * yaw - (!mother && fight ? 0.207 * withdraw : 0), -0.126, sweep);
    chest.rotation.set(bow, turn, 0.012 * breath + across * 0.026 * withdraw - 0.09 * sweep, "YXZ");
    head.rotation.set(
      pitch - bow * (fight ? 0.86 : Math.cos(yaw - turn)) + 0.024 * emphasis + 0.012 * breath + 0.123 * nod,
      yaw - turn + 0.116 * refusal + 0.016 * Math.sin(phase * 1.45),
      0.018 * Math.cos(phase) + across * (0.064 * listen + 0.055 * withdraw),
      "YXZ",
    );
    const blink = gauss(phase % 4.21, 2.36, 0.068) + gauss(phase % 7.88, 1.31, 0.08);
    eyes.scale.y = (1 - 0.97 * clamp(blink)) * (1 - 0.156 * intensity - 0.23 * withdraw);
    gaze.position.x = clamp(0.004 * (aim - yaw) + 0.00048 * Math.sin(phase * 2), -0.0021, 0.0021);
    gaze.position.y = -0.00083 * eyesDown - 0.0004 * emphasis + (fight ? 0 : clamp(0.005 * (pitch - bend), -0.001, 0.001));
    const open = s.speaker === self ? s.mouth : 0;
    jaw.rotation.x = open * (0.075 + 0.043 * intensity);
    jaw.position.y = jaw.rest.y - 0.004 * open;
    view.expression.set(
      0.91 * intensity - 0.48 * withdraw - 0.25 * listen,
      0.41 + 0.41 * intensity + 0.23 * withdraw - 0.33 * listen,
      age,
      Number(mother),
    );

    const gesture = (0.59 + 0.41 * Math.sin(line * 4.61 + 0.72)) * (1 - 0.78 * listen);
    lift = mix(lift, speaking * gesture, 1 - Math.exp(-dt * 9));
    if (mother) {
      // She starts to reach for him, hesitates and pulls the hand back.
      // Her other hand stays on the edge until the final argument.
      const reach = lift * (0.66 + 0.34 * intensity);
      right(
        -0.155 + 0.045 * reach,
        0.826 + 0.126 * reach,
        0.306 + 0.024 * reach,
        -0.223 + 0.547 * reach,
        0.244 + 0.28 * reach,
        0.18 + 2.08 * reach,
      );
      const swat = smooth((t - 5.25) / 0.43);
      const recoil = 0.035 * smooth((t - 5.397) / 0.127);
      left(
        mix(0.17 - 0.046 * withdraw, 0.169 + 0.19 * swat, sweep),
        0.826 + 0.062 * sweep + 0.089 * Math.sin(sweep * Math.PI),
        mix(0.3 - 0.011 * withdraw, 0.666 - recoil, sweep),
        -0.218 - 0.048 * sweep,
        mix(-0.22 - 0.3 * withdraw, 0.042 + 0.322 * swat, sweep),
        0.18 - 0.1 * sweep,
      );
    } else {
      // Dad interrupts his own sip. The cup comes down before Mom answers.
      const tea = fight
        ? between(t, 0.14, 3.65, 0.29) * (0.65 + 0.28 * gauss(t, 1.48, 0.54))
        : between(phase % 11.7, 5.94, 8.86, 0.86) * (0.75 - 0.51 * intensity);
      const move = follow * (1 - smooth((held - 2.92) / 1.64));
      const sip = tea * (1 - move);
      right(
        -0.13 + 0.024 * sip - 0.211 * move,
        0.817 + 0.193 * sip + 0.045 * Math.sin(Math.PI * move),
        0.39 - 0.085 * sip - 0.033 * move,
        -0.193 + 0.191 * sip,
        0.1,
        0,
      );
      const insist = lift * (0.5 + 0.5 * intensity) * (1 - follow);
      left(
        mix(0.173 - 0.048 * insist, -0.142, take),
        0.8234 + 0.091 * insist + 0.113 * Math.sin(take * Math.PI),
        mix(0.304 + 0.02 * insist, 0.506, take),
        mix(-0.197 + 0.328 * insist, -0.31, take),
        mix(-0.23, -0.43, take),
        mix(0.172 + 0.458 * insist, 0.071, take),
      );
    }
    r.sync();
    contact();
    setCastGeometry(view.mesh, levels[range > 4.3 ? 1 : 0]);
    view.act.set(t, 0, 0.024 * intensity, 1);
    view.lamp.set(1.08 - 0.15 * age, 0.89 - 0.14 * age, 0.765 - 0.082 * age);
  };
}

export function pressureCast(root: T.Group) {
  const dad = atTable(root, false);
  const mom = atTable(root, true);
  return (s: PressureFrame) => {
    dad(s);
    mom(s);
  };
}
