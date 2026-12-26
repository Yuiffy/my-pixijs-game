import * as T from 'three';
import { moves } from './combat';
import type { Actor } from './entity';
import { type Fan, fans, jellyLeap } from './fans';
import { cast } from './fan-mesh';
import { fanSkin } from './fan-sculptures';

const { sin, cos, PI: pi } = Math;
const smooth = (x: number, lo: number, hi: number) => T.MathUtils.smoothstep(x, lo, hi);
const sides = [-1, 1];

export function fanModel(kind: Fan) {
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: kind === 'jelly' ? 0.26 : kind === 'bonbon' ? 0.33 : 0.54,
    metalness: 0.015,
  });
  const { mesh, parts: p } = cast(fanSkin(kind), material);
  mesh.name = fans[kind].name;
  const { y } = p.body.position;
  const { body, eyes } = p;
  // The feet inherit pitch and banking from the body. Compress the leg
  // at the hip so that the sole meets the pavement during a windup.
  // Sample a few support points on the foot instead of skinning the mesh.
  const v = new T.Vector3();
  const up = new T.Vector3();
  const plant = (foot: T.Bone, rest: number, x: number, sole: number, z: number, radius: number, amount = 1) => {
    foot.position.y = rest;
    up.set(0, 1, 0).applyQuaternion(body.quaternion);
    if (up.y < 0.6) return;
    const lift = (depth: number, height: number) => {
      v.set(x, height, depth).applyQuaternion(foot.quaternion).add(foot.position).applyQuaternion(body.quaternion);
      return v.y + body.position.y;
    };
    const ground = Math.min(
      lift(z, sole),
      lift(z - radius * 0.55, sole + 0.005),
      lift(z + radius * 0.55, sole + 0.005),
      lift(z - radius, sole + 0.023),
      lift(z + radius, sole + 0.023),
    );
    const offset = (0.01 - ground) / up.y;
    foot.position.y += offset > 0 ? offset : offset * amount;
  };
  const pulse = (a: Actor, time: number) => {
    const t = time + a.id * 1.81;
    const clock = sin(3.64 * t);
    const attack = a.act === 'light' || a.act === 'heavy';
    const m = moves[a.tech];
    const beat = attack ? a.elapsed / m.wind : 0;
    const wind = smooth(beat, 0.015, 0.58) * (1 - smooth(beat, 0.59, 0.96));
    const hit = smooth(beat, 0.64, 0.96) * (1 - smooth(beat, 1, 1 + (0.54 * m.end) / m.wind));
    const finish = attack ? smooth(a.elapsed, m.wind + m.end * 0.21, a.duration) : 1;
    const fall = a.act === 'down' ? 1 : 0;
    const pain = a.act === 'hurt' ? Math.min(1, (a.duration - a.elapsed) * 6) : 0;
    const run = Math.min(1, a.pace / 3.4);
    const hop = Math.abs(sin(a.walk * 0.88)) * run;
    const walk = sin(a.walk * 0.88) * run;
    const blink = Math.max(0, cos(t * 1.88 + sin(t * 0.79))) ** 245;
    eyes.scale.y = Math.max(0.08, 1 - 0.944 * Math.max(blink, pain, fall));
    body.rotation.set(-0.27 * pain, 0, -1.52 * fall + 0.048 * walk);
    body.position.y = y + 0.02 * clock - 0.19 * fall;
    body.scale.setScalar(1);
    const highlight = attack && !a.landed && beat > 0.4;
    material.emissive.setHex(a.blink > 0.09 ? 0xab2920 : highlight ? (m.red ? 0x72100b : 0x492504) : 0x060508);
    if (kind === 'shark') {
      const sweep = a.tech === 'tail' && attack;
      const bank = sweep ? smooth(beat, 0.6, 1.23) * pi * 2 : 0;
      body.rotation.y = bank - 0.63 * wind * Number(sweep) + 0.057 * sin(t * 5);
      body.rotation.z += 0.145 * clock + 0.49 * hit * (sweep ? -1 : 1);
      body.rotation.x += 0.064 * clock + 0.18 * run + 0.344 * wind - 0.345 * hit;
      body.position.y += 0.096 + 0.051 * sin(t * 4.3) + 0.041 * hop - 0.051 * wind + 0.072 * hit + 0.03 * (wind + hit);
      p.tail.rotation.y = (0.38 + run * 0.229) * sin(t * 6.5 + a.walk * 0.7) + 0.81 * wind - 0.39 * hit;
      p.tail.rotation.x = 0.164 * cos(t * 5.12);
      p.jaw.position.y = -0.071 - 0.014 * (1 + clock) - 0.072 * wind + 0.031 * hit;
      p.jaw.scale.y = 1 + 0.09 * clock + 0.61 * wind - 0.21 * hit;
      for (const d of sides) {
        const wing = p[`wing${d}`];
        wing.rotation.z = d * (0.2 * sin(t * 5.3) - wind * 0.45 + hit * 0.49);
        wing.rotation.y = d * (0.22 * run + 0.24 * hit);
      }
    } else if (kind === 'jelly') {
      const slam = attack && a.tech === 'pudding';
      const fly = slam ? jellyLeap(beat) : 0;
      const press = slam
        ? smooth(beat, 0.02, 0.32) * (1 - smooth(beat, 0.32, 0.56)) +
          smooth(beat, 0.83, 1) * (1 - smooth(beat, 1, 1.31))
        : 0;
      const recoil = slam && beat > 1 ? sin((beat - 1) * 22) * Math.exp(-(beat - 1) * 4) : 0;
      const stretch = 1 + 0.054 * clock + 0.16 * hop + 0.34 * fly - 0.41 * press + 0.15 * recoil - 0.14 * pain;
      body.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
      body.position.y +=
        y * (stretch - 1) + hop * 0.167 + fly * 0.53 + 0.006 - 0.016 * clock + 0.033 * run + 0.049 * hit;
      body.rotation.x += 0.1 * run + (slam ? 0 : -0.23 * wind + 0.342 * hit);
      p.bud.rotation.z = 0.213 * sin(t * 3.67) - 0.11 * walk - 0.33 * fly + 0.35 * recoil;
      p.lime.rotation.set(-0.34, 0.29, 0.41 + 0.093 * clock);
      for (const d of sides) {
        const wing = p[`wing${d}`];
        const bubble = p[`bubble${d}`];
        wing.rotation.x = 0.3 * clock + 0.72 * wind - (slam ? 0.93 : 1.87) * hit;
        wing.rotation.z = d * (0.63 * fly - 0.21 * walk + 0.115 * sin(t * 4.4));
        bubble.position.y = 0.307 + 0.112 * sin(t * 3 + d) + 0.21 * hit;
        bubble.position.x = d * (0.651 + 0.061 * cos(t * 2 + d));
      }
    } else if (kind === 'bunny') {
      const throwing = a.tech === 'lob' && attack;
      const aim = throwing ? wind : 0;
      const release = throwing ? hit : 0;
      body.position.y += 0.153 * hop - 0.086 * wind + 0.085 * hit;
      body.rotation.x += 0.192 * run - 0.29 * wind + 0.39 * hit;
      body.rotation.y += -0.56 * wind + 0.59 * hit + 0.042 * sin(t * 3.1);
      p.prop.scale.setScalar(throwing && a.landed ? Math.max(0.001, finish) : 1);
      p.prop.rotation.x = -0.3;
      for (const d of sides) {
        const ear = p[`ear${d}`];
        const arm = p[`wing${d}`];
        const boot = p[`foot${d}`];
        ear.rotation.set(
          -0.17 - 0.44 * run + 0.24 * walk - 0.48 * wind + 0.46 * hit,
          0,
          -d * (0.349 + 0.11 * sin(3 * t + d) + 0.41 * wind - 0.13 * hit),
        );
        arm.rotation.z = d * (0.08 * clock + 0.148 + 0.163 * run + (d < 0 ? 0.39 * aim : 0.75 * wind));
        arm.rotation.x =
          d < 0
            ? -0.29 - 0.086 * clock - 2.07 * aim + 0.35 * release
            : -0.15 + 0.17 * sin(t * 4) + 0.32 * wind - 0.78 * hit;
        arm.rotation.y = d * (0.123 * clock + 0.29 * wind - 0.744 * hit);
        boot.rotation.x = d * 0.71 * walk - 0.2 * hop + 0.25 * hit;
        plant(boot, 0.252 - y, d * 0.048, -0.251, 0.065, 0.175, 1 - Math.min(1, hop * 1.2 + hit));
      }
    } else if (kind === 'pup') {
      const dash = a.escaping > 0 && run > 0;
      const bound = walk * (dash ? 1 : 0.48);
      const takeoff = smooth(beat, 0.59, 0.88) * (1 - smooth(beat, 0.89, 1.36));
      const land = smooth(beat, 1.01, 1.31) * (1 - smooth(beat, 1.32, 1.55));
      body.position.y += 0.083 * hop - 0.127 * wind + 0.228 * takeoff - 0.067 * land;
      body.rotation.x += -0.093 * wind - 0.28 * takeoff + 0.265 * land + 0.09 * bound;
      body.rotation.z += 0.045 * bound;
      // Hind legs push off together during the pounce. The dog checks over
      // one shoulder on the way out, with loose ears trailing behind.
      p.tail.rotation.set(
        0.22 * clock - 0.51 * wind + 0.41 * takeoff,
        0.62 * sin(t * 9.5 + run * 2.1),
        0.29 * sin(t * 9.5 + 0.82),
      );
      p.head.rotation.set(
        0.25 * wind - 0.219 * takeoff + 0.057 * sin(4.1 * t),
        0.132 * clock + (dash ? 0.51 : 0),
        0.105 * sin(t * 2.44) - 0.132 * walk,
      );
      p.ore.rotation.set(-0.154 - 0.34 * wind + 0.16 * takeoff, 0.12 * walk, 0.258 * bound + 0.053 * clock);
      for (const d of sides) {
        p[`ear${d}`].rotation.set(
          0.25 * hop + 0.52 * takeoff + 0.73 * run - 0.34 * land,
          0.062 * clock,
          d * (0.086 + 0.131 * sin(t * 4.1 + d) + 0.16 * bound + 0.776 * takeoff),
        );
        p[`pocket${d}`].rotation.z = d * (0.08 + 0.067 * walk + 0.189 * takeoff);
        for (const front of sides) {
          const paw = p[`paw${d}_${front}`];
          const step = front * d * walk;
          paw.rotation.x = 0.818 * step - 0.93 * takeoff * front + (0.19 * wind - 0.098 * land) * front;
          plant(paw, 0.409 - y, 0, -0.409, 0.041, 0.105, 1 - Math.min(1, Math.max(0, step) * 1.9 + takeoff * 2));
        }
      }
    } else if (kind === 'sleuth') {
      const setting = attack && a.tech === 'cordon';
      const search = setting ? wind : 0.23 + 0.215 * sin(2.1 * t);
      const swipe = attack && !setting ? hit : 0;
      const draw = setting ? hit : 0;
      body.position.y += 0.094 * hop - 0.09 * wind + 0.061 * hit;
      body.rotation.x += 0.128 * run - 0.165 * wind + 0.194 * hit;
      body.rotation.y += 0.096 * sin(3 * t) + (setting ? 0.25 : 0.638) * wind - 0.73 * swipe;
      p.head.rotation.set(
        0.063 * clock + 0.11 * search,
        -0.144 * sin(3 * t) - 0.25 * wind,
        0.106 * clock - 0.083 * search,
      );
      p.cap.rotation.set(-0.13 - 0.094 * hop, 0.09, -0.132 - 0.08 * walk);
      p.tie.rotation.z = 0.152 * clock + 0.38 * walk;
      p.tie.rotation.x = -0.42 * run - 0.27 * hit;
      for (const d of sides) {
        const foot = p[`foot${d}`];
        foot.rotation.x = 0.723 * d * walk - 0.18 * hit;
        plant(foot, 0.24 - y, 0, -0.241, 0.082, 0.141, 1 - Math.min(1, Math.max(0, d * walk) * 1.9 + 0.58 * hit));
        p[`tuft${d}`].rotation.z = -d * (0.44 + 0.11 * clock + 0.35 * wind);
      }
      p['wing-1'].rotation.set(
        0.086 * clock - 0.224 * run - 0.42 * draw,
        -0.266 * draw,
        0.047 * walk - 0.147 * wind - 0.227 * draw,
      );
      p.wing1.rotation.set(
        0.035 * clock - 0.211 * wind + 0.55 * swipe,
        0.058 * walk - 0.22 * swipe,
        -0.086 * walk + 0.058 * search,
      );
      p.lens.rotation.set(
        0.084 + 0.04 * clock + 0.74 * swipe - 0.163 * wind,
        -0.115 + 0.24 * swipe,
        -0.22 + 0.787 * search + 1.17 * swipe,
      );
      p.reel.rotation.z = -0.1 - 0.16 * clock;
      p.strip.rotation.z = 0.18 + 0.191 * clock + 0.133 * walk - 0.291 * draw;
      p.strip.scale.x = 0.45 + 0.13 * clock + 1.03 * draw;
    } else {
      const spin = attack && a.tech === 'pinwheel' ? smooth(beat, 0.51, 1.39) : 0;
      const lunge = attack && a.tech === 'sugarRush' ? hit : 0;
      body.position.y += 0.09 + 0.077 * cos(t * 3.23) - 0.147 * wind + 0.104 * hit;
      body.rotation.set(
        body.rotation.x + 0.12 * run - 0.161 * wind + 0.22 * lunge,
        spin * 4 * pi - 0.416 * wind + 0.17 * sin(t * 2.9),
        body.rotation.z + 0.081 * clock - 0.203 * lunge,
      );
      p.dial.rotation.z = (-pi / 6) * (Math.floor(t * 2) + smooth((t * 2) % 1, 0.79, 1)) - spin * 2 * pi;
      p.clock.rotation.z = -t * 1.75 + spin * 4 * pi;
      p.hat.rotation.set(-0.081 * walk - 0.17 * wind, 0.15 * clock, -0.28 + 0.075 * clock - 0.06 * run - 0.26 * hit);
      p.hat.position.y = 1.252 - y + 0.072 * hit;
      for (const d of sides) {
        const wing = p[`wing${d}`];
        wing.rotation.set(
          -d * (0.15 * clock + spin * 2 * pi),
          d * (0.11 + 0.16 * run - 0.431 * wind - 0.23 * hit),
          d * (0.103 * clock + 0.28 * wind + 0.126 * run),
        );
        wing.scale.set(1 - 0.249 * wind + 0.56 * hit, 1 + 0.115 * clock + 0.21 * wind - 0.22 * hit, 1);
        p[`glove${d}`].rotation.set(
          -0.25 * clock + 0.46 * wind,
          d * (0.145 + 0.74 * wind - 0.77 * hit),
          d * (0.114 * clock + 0.361 * wind),
        );
        p[`foot${d}`].rotation.set(
          -0.063 * d + 0.38 * d * walk + 0.46 * run + 0.32 * wind,
          0,
          d * (0.16 + 0.12 * clock + 0.535 * hit),
        );
      }
    }
  };
  return { mesh, material, pulse };
}
