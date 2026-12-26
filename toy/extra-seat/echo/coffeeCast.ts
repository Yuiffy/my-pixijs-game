import * as T from "three";
import { cast } from "./cast";
import { coffeeLook } from "./linWardrobe";
import { coffeeTables } from "./coffeePlan";
import { clamp, dist } from "./plan";
import { angleDelta, ramp, facing } from "./walker";
import { lines } from "./lines";
import type { CoffeeChapter } from "./coffeeChapter";

function stool() {
  const seat = new T.Group();
  const dark = new T.MeshBasicMaterial({ color: 0x5a3526 });
  const trim = new T.MeshBasicMaterial({ color: 0xb49466 });
  const cushion = new T.MeshBasicMaterial({ color: 0x2e594e });
  const top = new T.Mesh(new T.CylinderGeometry(0.237, 0.24, 0.082, 40), cushion);
  top.position.y = 0.401;
  const ring = new T.Mesh(new T.TorusGeometry(0.232, 0.011, 8, 36), trim);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.368;
  const post = new T.Mesh(new T.CylinderGeometry(0.045, 0.049, 0.363, 16), dark);
  post.position.y = 0.186;
  const foot = new T.Mesh(new T.CylinderGeometry(0.174, 0.206, 0.042, 28), dark);
  foot.position.y = 0.023;
  seat.add(post, top, ring, foot);
  return seat;
}

export function coffeeCast(scene: T.Scene) {
  // Three bodies share one garment mesh. Their timing and eye lines give them away.
  const lins = coffeeTables.map(() => cast("date", 0, coffeeLook()));
  const visitor = cast("wraith", 0);
  const ning = cast("self", 4);
  const cushion = stool();
  const stranger = cast("guest", 2);
  const cupPoint = new T.Vector3();
  for (const actor of [...lins, visitor, ning, stranger]) scene.add(actor.root);
  scene.add(cushion);
  const pi = Math.PI;
  return (g: CoffeeChapter, cup: T.Vector3) => {
    const { p, stage, time, seat, answer, tap, clink, scare, wrong, hush } = g;
    const { line } = p.story;
    const talking = line && lines[line.id].speaker === "林雨" && stage > 0;
    const glance = hush > 0 ? ramp((hush - 0.52) * 2.1) * ramp((4.5 - hush) * 1.1) : 0;
    const { warmth } = g;
    const look = g.outfit;
    const greeting = g.returnKnocks;
    lins.forEach((lin, i) => {
      const real = i === seat;
      const found = stage >= 1;
      const gone = wrong.includes(i) || (i === tap && scare > 0.095);
      lin.root.visible = !gone && (real || !found || (stage === 1 && g.age < 0.59));
      if (!lin.root.visible) return;
      const { x } = coffeeTables[i];
      const z = 2.43;
      const near = dist({ x, z }, p);
      const seeing = found ? 1 : ramp((6.38 - near) * 0.5);
      const lean = real ? 0 : found ? ramp(g.age / 0.59) : 0;
      // The real customer's eyes lead her shoulders. The others follow a beat late.
      const yaw = angleDelta(facing({ x, z }, p) - pi);
      const chair = real && !g.nextWeek ? -ramp(g.served * 0.67) * 0.289 : 0;
      lin.root.position.set(x, -0.011 - lean * 0.822, z);
      lin.root.rotation.y = pi + chair;
      const watching = g.look === i ? g.gaze % 3.74 : 0;
      const pulse = (t: number, at: number) => Math.max(0, 1 - Math.abs(t - at) * 8.16);
      const beat = (t: number) => Math.max(pulse(t, 0.81), pulse(t, 1.12), real ? 0 : pulse(t, 1.43));
      const hello =
        g.nextWeek && greeting ? greeting + 0.225 : g.tap === i && g.reply > 0 ? g.reply + 0.52 : watching;
      const lookDown = real
        ? (1 - ramp(Math.max(0, g.sharedFor - 0.43) / 0.656)) * ramp(g.served / 0.831)
        : 0;
      const cupWeight = real
        ? ramp((g.sharedFor - 0.37) * 1.52) * ramp((3.27 - clink) * 1.78) * Math.max(0.956, ramp(clink * 4))
        : 0;
      if (cupWeight > 0) lin.root.worldToLocal(cupPoint.copy(cup));
      const final = ramp((clink - 2.93) / 2.55);
      const hands = Math.max(
        ramp(hello * 2.32) * ramp((1.65 - hello) * 3.3),
        ramp(g.sharedFor * 1.9) * ramp((3.09 - clink) * 1.4),
      );
      const speaking = real && talking ? 1 : 0;
      const gazeAtDoor = stage === 1 && p.z < 0.24;
      const turn = g.nextWeek
        ? 0.047
        : clink > 3.24 && clink < 6.51
          ? -0.272
          : found
            ? angleDelta(yaw - chair)
            : real
              ? yaw * seeing
              : -0.32 * yaw;
      const wave = ramp((greeting - 0.936) * 2.43);
      const rested = g.nextWeek
        ? g.asked || greeting
          ? 1 - ramp((g.clink - g.lastKnock) * 4.31 + greeting * 1.55)
          : 1
        : 0;
      const glanceUp = real && stage === 1 ? ramp(g.age * 2.37) * ramp((2.08 - g.age) * 1.21) : 0;
      lin.update({
        time: real ? time : time * 0.57 + i * 1.731,
        look,
        distance: near,
        seated: 1,
        posing: 1,
        offer: 0,
        thanks: hands,
        knock: beat(hello),
        cup: cupWeight ? { point: cupPoint, weight: cupWeight } : undefined,
        light: real ? 0.91 + 0.282 * warmth : 0.871 - 0.43 * lean,
        warm: 0.017 + 0.285 * warmth + (real ? 0.031 : -0.054),
        lookAtLens: clink > 3.24 && clink < 6.51 ? -0.194 : 0,
        smile:
          (real
            ? 0.137 + 0.29 * seeing + 0.18 * glanceUp + 0.37 * final + 0.185 * wave - 0.682 * rested
            : 0.39 - 0.76 * lean) -
          glance * 0.54 -
          0.31 * lookDown,
        tilt: real
          ? 0.089 * Math.sin(time * 1.32) + 0.052 * speaking + 0.072 * final
          : -0.058 - (i === tap ? 0.26 * ramp(g.reply) : 0),
        speak: speaking * 0.716,
        reach: glanceUp * 0.81 + wave,
        targetYaw: turn * (1 - 0.94 * glance) + 0.198 * glance + 0.044 * Math.sin(1.7 * time),
        targetPitch: g.nextWeek
          ? 0.377 * rested - 0.054
          : (-clamp((p.y - 1.25) / Math.max(0.48, near), -0.36, 0.34) + 0.016) * seeing +
            0.347 * lookDown -
            0.047 * glance +
            0.15 * (1 - seeing) +
            0.243 * pulse(clink, 1.34),
        eyelids: real ? undefined : 0.05 + 0.932 * ramp(lean * 2),
      });
      if (!real && i === tap && answer > 1 && !gazeAtDoor) lin.root.rotation.z = 0.097 * ramp((g.reply - 0.618) * 2.1);
      else lin.root.rotation.z = 0;
    });
    // A failed call stays on the other side of the glass.
    visitor.root.visible = scare > 0 && scare < 1.65 && tap >= 0;
    if (visitor.root.visible) {
      const t = ramp(scare / 0.29);
      const fall = ramp((scare - 0.798) / 0.738);
      const { x } = coffeeTables[tap];
      visitor.root.position.set(
        x + clamp((p.x - x) * 0.224, -0.317, 0.317) * t,
        -0.335 + 0.098 * t - 1.98 * fall,
        2.43 - 1.847 * t,
      );
      visitor.root.rotation.y = pi;
      visitor.update({
        time: time * 1.35,
        attack: 0.54 + 0.4 * t,
        alarm: 1,
        reach: 1,
        seated: 1 - t,
        light: 1.56 - 0.43 * fall,
        warm: 0.34,
        distance: 1,
        targetYaw: angleDelta(facing(visitor.root.position, p) - pi),
        targetPitch: -0.011 - 0.2 * fall,
        tilt: 0.272 * Math.sin(time * 10.31),
      });
    }
    stranger.root.visible = hush > 0.02 && clink < 1.896;
    if (stranger.root.visible) {
      const t = ramp(hush * 1.92) * ramp((1.85 - clink) * 2);
      stranger.root.position.set(g.who.x - 0.412, -0.085 - (1 - t) * 0.39, -0.54 - (1 - t) * 4.46);
      stranger.root.rotation.y = 0.4;
      stranger.update({
        time,
        light: 0.238,
        targetPitch: 0.253,
        targetYaw: 0.08,
        toast: 0.29 + 0.48 * Math.sin(t * 2.52),
        distance: 3.04,
      });
    }
    cushion.visible = clink > 9.37;
    cushion.position.set(g.chair.x, 0, g.chair.z);
    ning.root.visible = clink > 9.37 && !g.nextWeek;
    if (ning.root.visible) {
      ning.root.position.set(g.chair.x, 0, g.chair.z);
      ning.root.rotation.y = -1.36;
      ning.root.position.x += 0.043;
      ning.update({
        time,
        seated: 1,
        speak: line?.id === "coffeeDate" ? 0.88 : 0,
        light: 0.92,
        warm: 0.11,
        targetYaw: 0.522 + 0.082 * Math.sin(time * 0.74),
        targetPitch: 0.129 + 0.112 * Math.sin(time * 2.162),
      });
    }
  };
}
