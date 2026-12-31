import { tastings } from './tastings';
import { clearMeal, mealPose } from './meal-pose';

import { costume } from './cosmetics';
import { anchor, cutters, paired, parasol } from './loadout';
import { openParasol } from './signature-gear';
import { fanModel } from './fan-pose';
import type { Fan } from './fans';
import * as T from 'three';
import { wildAura } from './wild-aura';
import { type Wild, wildlife } from './wildlife';
import { SkeletonUtils } from 'three/addons';
import { timing, moves } from './combat';
import { Actor, Role, names, suiTeam } from './game';
import { models, preload } from './models';
import { blob } from './materials';
import { pack } from './equipment';
import { actorSize, fallen, jumpPose, passenger, Rig, Seat } from './pose';
import { mascot } from './crew';
import { strikes } from './strike-pose';
import { agentPose } from './agent-pose';
import { headwear } from './masks';
import { weapon } from './weapon';
import { arts } from './arts';
import { clamp, delta } from './world';
import { verticalContact } from './jump';

export function load(done: (n: number) => void, roles = Object.keys(names) as Role[]) {
  return preload(roles, done);
}
const pi = Math.PI;
const v = new T.Vector3();
// The broad shadow still marks the landing point when airborne. Indent
// it under each grounded shoe using the final pose (including stairs,
// dress-up and root motion). The existing quad and draw cover both soles.
function contactShadow(f: Puppet) {
  const { shadow, rig } = f;
  const mat = shadow.material as T.MeshBasicMaterial;
  const feet = ['Left', 'Right'].map((side) => ({
    ankle: rig.get(`${side}Foot`)?.b,
    toe: rig.get(`${side}ToeBase`)?.b,
    segment: new T.Vector4(),
  }));
  if (feet.some(({ ankle, toe }) => !ankle || !toe)) return;
  const origin = new T.Vector3();
  const lift = new T.Vector2();
  const from = new T.Vector3();
  const to = new T.Vector3();
  shadow.onBeforeRender = () => {
    origin.setFromMatrixPosition(shadow.matrixWorld);
    for (let i = 0; i < 2; i++) {
      const { ankle, toe, segment } = feet[i];
      from.setFromMatrixPosition(ankle!.matrixWorld).sub(origin);
      to.setFromMatrixPosition(toe!.matrixWorld).sub(origin);
      segment.set(from.x, from.z, to.x, to.z);
      lift.setComponent(i, 1 - T.MathUtils.smoothstep(Math.min(from.y - 0.045, to.y), 0.012, 0.21));
    }
  };
  mat.customProgramCacheKey = () => 'oshi-hero-soles';
  mat.onBeforeCompile = (program) => {
    program.uniforms.leftShoe = { value: feet[0].segment };
    program.uniforms.rightShoe = { value: feet[1].segment };
    program.uniforms.contact = { value: lift };
    program.vertexShader = `varying vec2 soleOffset;
${program.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
       soleOffset = (mat3(modelMatrix)*position).xz;`)}`;
    program.fragmentShader = `varying vec2 soleOffset;
      uniform vec4 leftShoe, rightShoe;
      uniform vec2 contact;
      float footprint(vec4 shoe) {
        vec2 span = shoe.zw-shoe.xy;
        vec2 p = soleOffset-shoe.xy;
        float t = clamp(dot(p,span)/max(dot(span,span),0.0001),-.04,1.18);
        p -= t*span;
        float r = dot(p,p);
        return .47*exp2(-210.*r)+.39*exp2(-59.*r);
      }
      ${program.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
       float heel = max(footprint(leftShoe)*contact.x,footprint(rightShoe)*contact.y);
       diffuseColor.a += (1.-diffuseColor.a)*heel;`)}`;
  };
}

export class Puppet {
  root = new T.Group();
  pivot = new T.Group();
  body: T.Group;
  private readonly source?: T.Group;
  get outdated() {
    return !this.creature && this.source !== models.get(this.role);
  }
  shadow: T.Mesh;
  arm = new T.Group();
  offhand = new T.Group();
  last = -1;
  rig = new Rig();
  mats: T.MeshStandardMaterial[] = [];
  mask?: T.Group | null;
  dress?: ReturnType<typeof costume>;
  sleeveRoom = 0;
  lips?: T.Object3D;
  yaw = 0;
  size = 1;
  indoor = false;
  private readonly relaxedArm: number;
  groove = 0;
  private motion?: ReturnType<typeof strikes>;
  private duel?: ReturnType<typeof agentPose>;
  private creature?: ReturnType<typeof fanModel>;
  private aura?: ReturnType<typeof wildAura>;
  private jump?: ReturnType<typeof jumpPose>;
  harness = new T.Group();
  bag?: T.Group;
  star?: T.Group;
  guest?: ReturnType<typeof passenger>;
  secondGuest?: ReturnType<typeof passenger>;
  private carryStyle: 'pack' | 'back' | 'cradle' | 'mixed' | 'twin' = 'pack';
  private secondRole: Role | null = null;
  carried: Role | null = null;
  constructor(
    public scene: T.Scene,
    public role: Role,
    boss = false,
    paint = 0,
    wild:Wild | null = null,
    fan: Fan | null = null,
  ) {
    this.relaxedArm =
      role === 'sui-cat'
        ? -0.48
        : role === 'sui-blue'
          ? 0.18
          : role === 'sui-jirai'
            ? -0.11
            : role === 'sui-pony' || role === 'sui'
              ? -0.25
              : -0.335;
    if (fan) {
      this.creature = fanModel(fan);
      this.body = new T.Group();
      this.body.add(this.creature.mesh);
      this.mats.push(this.creature.material);
      this.pivot.add(this.body);
      this.root.add(this.pivot);
      scene.add(this.root);
      this.shadow = blob(scene, '#02060c', fan === 'bunny' ? 1.68 : 2.25, fan === 'shark' ? 2.27 : 1.62, 0.91);
      return;
    }
    this.source = models.get(role)!;
    this.body = SkeletonUtils.clone(this.source) as T.Group;
    this.body.rotation.y = -pi / 2;
    this.size = boss ? 3.42 : actorSize(role);
    this.body.scale.setScalar(this.size);
    this.pivot.add(this.body);
    this.root.add(this.pivot);
    scene.add(this.root);
    this.shadow = blob(scene, '#02060c', boss ? 5 : 2.5, boss ? 4 : 1.98, 0.97);
    this.root.updateMatrixWorld(true);
    this.body.traverse((o) => {
      this.rig.bind(o);
      if (o instanceof T.Mesh) {
        o.frustumCulled = false;
        const mat = o.material.clone();
        o.material = mat;
        if (mat.isMeshStandardMaterial) {
          mat.metalness = 0.02;
          mat.roughness = 0.72;
          this.mats.push(mat);
        }
      }
    });
    this.pivot.add(this.arm, this.offhand);
    if (boss) this.arm.scale.setScalar(1.6);
    // Fit the satchel and passenger in the bind pose, then move with the upper back.
    this.pivot.add(this.harness);
    this.rig.get('Spine2')?.b.attach(this.harness);
    if (role !== 'imp' && role !== 'cookie') this.duel = agentPose(this);
    if (wild) {
      const data = wildlife[wild];
      const scale = data.height / this.size;
      this.aura = wildAura(this.root, wild, this.size);
      this.root.scale.setScalar(scale);
      this.shadow.scale.setScalar(scale);
      const tint = wild === 'sui' ? 0xb180bb : wild === 'manqu' ? 0xdba27d : wild === 'xingsha' ? 0xd3b2fc : 0x86cdf0;
      for (const m of this.mats) m.color.multiply(new T.Color(tint));
    }
    if (role === 'cookie') {
      contactShadow(this);
      this.jump = jumpPose();
      this.motion = strikes();
      const satchel = pack(paint);
      this.bag = satchel.g;
      this.star = satchel.star;
      this.harness.add(this.bag);
      this.dress = costume(this);
    }
  }
  carry(role: Role | null, style: Puppet['carryStyle'] = 'pack', second: Role | null = null) {
    if (this.carried === role && this.carryStyle === style && this.secondRole === second) return;
    for (const guest of [this.guest, this.secondGuest]) {
      if (!guest) continue;
      guest.removeFromParent();
      guest.traverse((o) => {
        if (o instanceof T.SkinnedMesh) o.skeleton.dispose();
      });
    }
    this.guest = undefined;
    this.secondGuest = undefined;
    this.carried = role;
    this.carryStyle = style;
    this.secondRole = second;
    if (!role) return;
    const add = (rider: Role, seat: Seat) => {
      const m = SkeletonUtils.clone(models.get(rider)!) as T.Group;
      const guest = passenger(m, this.role, rider, seat, models.get(rider)!);
      this.harness.add(guest);
      return guest;
    };
    this.guest = add(role, style === 'mixed' ? 'back' : style === 'twin' ? 'left' : style);
    if (second) this.secondGuest = add(second, style === 'mixed' ? 'cradle' : 'right');
  }
  dispose() {
    this.scene.remove(this.root, this.shadow);
    const skeletons = new Set<T.Skeleton>();
    this.root.traverse((o) => {
      if (o instanceof T.SkinnedMesh) skeletons.add(o.skeleton);
    });
    for (const skeleton of skeletons) skeleton.dispose();
    this.shadow.geometry.dispose();
    // Replacements draw synchronously. Let Three reuse their shader programs before
    // releasing the last owner, even if the next animation frame never runs.
    const { mats } = this;
    const shadow = this.shadow.material as T.Material;
    queueMicrotask(() => {
      for (const m of mats) m.dispose();
      shadow.dispose();
    });
  }
  turn(key: string, x: number, y = 0, z = 0, weight = 1) {
    this.rig.turn(key, x, y, z, weight);
  }
  update(a: Actor, time: number, dt: number) {
    clearMeal(this);
    const { root, pivot, role, shadow } = this;
    shadow.visible = a.act !== 'out';
    root.visible = shadow.visible;
    if (!root.visible) return;
    if (this.creature) {
      this.yaw += delta(this.yaw, a.yaw) * Math.min(1, dt * (a.act === 'idle' ? 17 : 35));
      root.rotation.set(0, pi - this.yaw, 0);
      root.position.set(a.x, a.y, a.z);
      shadow.position.set(a.x, verticalContact(a).ground + 0.034, a.z);
      shadow.rotation.z = -this.yaw;
      this.creature.pulse(a, time);
      return;
    }
    this.aura?.(a, time);
    const duel = a.id > 0 && !this.indoor ? this.duel : undefined;
    const phase = clamp(a.elapsed / (a.duration || 1), 0, 1);
    const run = a.act === 'down' ? 0 : Math.min(1, a.pace / 5);
    const stride = Math.sin(a.walk) * run;
    const art = a.act === 'art' ? arts[a.weapon] : null;
    const finisher = a.act === 'riposte';
    const heavy = a.act === 'heavy' || !!art || finisher;
    const attack = heavy || a.act === 'light';
    const parry = a.act === 'parry' || a.act === 'block';
    const roll = a.act === 'roll';
    const hurt = a.act === 'hurt';
    const down = a.act === 'down';
    const heal = a.act === 'heal';
    const hits = art?.times || [];
    const count = Math.min(hits.length - 1, a.contact);
    const now = hits[count] || 0;
    const prev = hits[count - 1] || 0;
    const t = finisher
      ? a.elapsed / 0.393
      : art
        ? 1 + (a.elapsed - now) / Math.max(0.11, now - prev)
        : attack
          ? phase / timing(a)
          : 0;
    const signal = attack ? Math.min(1, t * 1.45) * clamp((1 - t) * 4, 0, 1) : 0;
    const wind = duel ? 0 : signal;
    const slash = attack && !duel ? Math.min(1, Math.max(0, (t - 0.78) * 3.5)) * Math.min(1, (1 - phase) * 4) : 0;
    const rev = art ? (count % 2 ? -1 : 1) : a.combo === 1 ? -1 : 1;
    const turn = delta(this.yaw, a.yaw);
    if (duel) {
      // A retarget can turn the AI by 180 degrees in a single simulation step.
      // Bound the visual turn, with enough time to align before the shortest cut.
      const rate = dt * (roll ? 19 : attack ? 16 : 10);
      this.yaw += clamp(turn * (1 - Math.exp(-dt * (attack || roll ? 30 : 17))), -rate, rate);
    } else this.yaw += turn * Math.min(1, dt * (attack || roll ? 35 : 17));
    root.rotation.set(0, pi - this.yaw, 0);
    if (this.star) {
      this.star.rotation.z = Math.sin(time * 3) * 0.18 + stride * 0.47;
      this.star.rotation.y = Math.sin(time * 2.7) * 0.44;
    }
    this.guest?.update(time, dt, stride, !!this.bag?.visible);
    this.secondGuest?.update(time, dt, stride, false);
    const bob = Math.sin(time * 3 + a.id) * 0.012 + Math.abs(Math.sin(a.walk)) * 0.062 * run;
    root.position.set(a.x, a.y + (down ? 0 : bob), a.z);
    const { ground, head } = this.indoor ? { ground: 0, head: 3.8 } : verticalContact(a);
    shadow.position.set(a.x, ground + (down ? 0.005 : 0.034), a.z);
    pivot.position.set(
      0,
      art && a.weapon === 4
        ? Math.sin(Math.PI * Math.min(1, a.elapsed / 0.58)) * 0.58
        : roll
          ? 0.85 - Math.cos(phase * 2 * pi) * 0.85
          : 0,
      0,
    );
    pivot.rotation.set(roll ? phase * 2 * pi : hurt ? -0.21 : run * 0.11, art && a.weapon === 2 ? phase * 6 * pi : 0, 0);
    if (role === 'imp' || mascot(role)) {
      if (role === 'otter') pivot.scale.setScalar(1);
      const leap = heavy && attack ? Math.sin(Math.PI * clamp(t, 0, 1)) * 0.6 : 0;
      if (role === 'manqu') {
        // The tail stays close to the street while the head bobs on each stride.
        const slink = Math.sin(a.walk * 1.34);
        const stretch = slink * run * 0.062;
        pivot.scale.set(1 - stretch * 0.4, 1 - stretch, 1 + stretch);
        pivot.position.y += leap + Math.max(0, slink) * 0.065 * run + 0.015;
      } else {
        pivot.position.y +=
          leap + Math.max(0, Math.sin(a.walk * 1.34)) * 0.135 * run + 0.07 + 0.05 * Math.sin(time * 3 + a.id);
      }
      pivot.rotation.x += -wind * 0.45 + slash * 0.4 + (a.act === 'hurt' ? -Math.sin(phase * pi) * 0.43 : 0);
      pivot.rotation.z += stride * 0.14 + Math.sin(time * 2 + a.id) * 0.047;
      if (attack && (a.tech === 'spin' || a.tech === 'fury' || a.tech === 'wave')) pivot.rotation.y = pi * 2 * phase;
      if (role === 'imp') {
        if (this.mask === undefined) {
          this.mask = headwear(a);
          if (this.mask) pivot.add(this.mask);
        }
        if (this.mask && a.boss) {
          this.mask.position.y = 0.08 * Math.sin(time * 3);
          this.mask.rotation.y = time * (a.phase === 2 ? 2.55 : 0.48);
        }
      }
    }
    if (finisher) {
      const peak = Math.sin(phase * pi);
      pivot.position.y += peak * (a.weapon === 4 ? 0.41 : 0.16);
      pivot.rotation.z = peak * 0.17 * rev;
      pivot.rotation.y += (wind * 0.68 - slash * 0.61) * rev;
    }
    const twist = (slash - wind) * (heavy ? 1.45 : 1.07) * rev;
    this.turn('Spine', heal ? 0.32 : heavy ? slash * 0.38 : 0.052, twist * 0.71 + stride * 0.12, parry ? 0.08 : 0);
    this.turn('Spine2', hurt ? -0.16 : 0, twist * 0.36);
    this.turn('Head', heal ? -0.38 : Math.sin(time * 2) * 0.026, -twist * 0.36);
    const walking = (role === 'cookie' || suiTeam.includes(role)) && a.act === 'idle' && !a.jumping && !a.riding && !a.zipping;
    this.groove = Math.max(0, this.groove - dt);
    // The three pink-hood variants have a splayed bind stance and toes turned out 18 degrees.
    const pink = role === 'sui' || role === 'sui-pony' || role === 'sui-jirai';
    const relaxed = walking && (role !== 'cookie' || this.groove <= 0);
    for (const side of [-1, 1]) {
      const prefix = side === 1 ? 'Left' : 'Right';
      const s = stride * side;
      if (pink) this.turn(`${prefix}Foot`, 0, relaxed ? -side * 0.28 : 0);
      this.turn(
        `${prefix}UpLeg`,
        roll ? -1.34 : relaxed ? -0.095 - s * 0.53 : -0.17 - s * 0.72,
        0,
        relaxed ? -side * (pink ? 0.091 : 0.039) : side * 0.05 + side * 0.017 * run,
      );
      this.turn(
        `${prefix}Leg`,
        roll ? 1.95 : (relaxed ? 0.15 : 0.24) + Math.max(0, -Math.cos(a.walk) * side) * run * (relaxed ? 0.76 : 0.92),
      );
      this.turn(
        `${prefix}Arm`,
        this.indoor && !attack
          ? s * 0.58 + 0.022 * Math.sin(time * 2.6 + side) - 0.012
          : side === -1
            ? -0.45 + s * 0.24 - wind * 1.55 - slash * 0.56 - (parry ? 0.72 : 0)
            : s * 0.61 - (heal ? 1.6 : paired(a.weapon) ? 0.74 + slash * 0.58 : 0.24),
        side === -1 ? -0.46 * wind + 0.75 * slash : 0,
        side * ((this.indoor ? this.relaxedArm + this.sleeveRoom : -0.19) + run * 0.09 + wind * 0.49),
      );
      this.turn(
        `${prefix}ForeArm`,
        this.indoor && !attack
          ? -0.2 - run * 0.42
          : side === -1
            ? -0.49 - (parry ? 0.75 : 0) - wind * 0.4
            : -0.28 - run * 0.6,
      );
    }
    this.jump?.(this, a, dt);
    if (role === 'sui') this.rig.ears(time, dt, run, stride, hurt || roll || attack);
    this.motion?.body(this, a, ground, head);
    duel?.body(a, time);
    if (down) fallen(this, a, time);
    if (a.zipping) {
      const sway = Math.sin(time * 4.3);
      root.rotation.y = pi - a.yaw;
      pivot.rotation.set(0.13, 0, sway * 0.061);
      for (const k of [-1, 1]) {
        const prefix = k > 0 ? 'Left' : 'Right';
        this.turn(`${prefix}Arm`, -2.87, 0, -k * 0.22);
        this.turn(`${prefix}ForeArm`, -0.43);
        this.turn(`${prefix}UpLeg`, -0.42 + k * 0.14 + sway * 0.067, 0, k * 0.142);
        this.turn(`${prefix}Leg`, 1.09 - k * 0.18);
      }
    }
    if (a.riding) {
      this.yaw = a.yaw;
      root.rotation.set(0, pi - this.yaw, 0);
      root.position.y = a.y + 0.036 + Math.sin(time * 17) * 0.005;
      pivot.rotation.set(0.01, 0, 0);
      for (const side of [-1, 1]) {
        const k = side === 1 ? 'Left' : 'Right';
        this.turn(`${k}UpLeg`, -1.32, 0, side * 0.21);
        this.turn(`${k}Leg`, 1.28);
        this.turn(`${k}Arm`, -1.04, -side * 0.07, -side * 0.035);
        this.turn(`${k}ForeArm`, -0.37);
      }
    }
    if (a.weapon !== this.last) {
      this.arm.clear();
      this.arm.add(weapon(a.weapon));
      this.offhand.clear();
      if (paired(a.weapon)) this.offhand.add(weapon(a.weapon));
      this.last = a.weapon;
    }
    const hand = this.rig.get('RightHand');
    this.arm.visible = !a.zipping && !a.riding && !!hand && (!roll || !!duel) && !down && !heal;
    if (!duel && hand && this.arm.visible) {
      hand.b.getWorldPosition(v);
      pivot.worldToLocal(v);
      this.arm.position.copy(v);
      this.arm.rotation.set(
        parry ? -0.65 : -0.55 - wind * 1.21 + (heavy ? slash * 0.88 : slash * 0.45),
        parry ? 1.15 : twist * 1.25 - 0.41,
        0.2,
        'YXZ',
      );
    }
    const left = this.rig.get('LeftHand');
    this.offhand.visible = paired(a.weapon) && !!left && this.arm.visible;
    if (!duel && this.offhand.visible && left) {
      left.b.getWorldPosition(v);
      pivot.worldToLocal(v);
      this.offhand.position.copy(v);
      this.offhand.rotation.set(-0.36 - slash * 1.03, -twist * 1.35 + 0.59, -0.2, 'YXZ');
    }
    if (!duel && a.act === 'idle') {
      // Keep the tip out of the wearer's face and the camera's sightline.
      if (a.weapon === anchor || a.weapon === parasol) this.arm.rotation.set(-0.125, -0.56, 0.19, 'YXZ');
      else if (a.weapon === cutters) {
        this.arm.rotation.set(-0.38, -0.71, 0.12, 'YXZ');
        this.offhand.rotation.set(-0.38, 0.71, -0.12, 'YXZ');
      }
    }
    this.motion?.grip(this, a);
    duel?.grip(a);
    if (heal && !(this.carried && (this.carryStyle === 'cradle' || this.carryStyle === 'mixed'))) {
      mealPose(this, a.id === 0 ? tastings[a.tasting]?.food ?? a.ration : 0, phase, a.elapsed);
    }
    if (a.weapon === parasol && this.arm.visible) {
      openParasol(this.arm.children[0] as T.Group, a);
      if (parry && !duel) this.arm.rotation.set(-0.14, 0.18, 0.22, 'YXZ');
    }
    if (this.carried && (this.carryStyle === 'cradle' || this.carryStyle === 'mixed')) {
      this.arm.visible = false;
      this.offhand.visible = false;
      for (const side of [-1, 1]) {
        const prefix = side === 1 ? 'Left' : 'Right';
        this.turn(`${prefix}Arm`, -0.53, 0, side * -0.22);
        this.turn(`${prefix}ForeArm`, -1.35, 0, -side * 0.18);
      }
      if (a.act === 'idle') {
        this.turn('Spine', -0.065, stride * 0.025);
        this.turn('Head', 0.14, -0.12);
      }
      (this.carryStyle === 'mixed' ? this.secondGuest : this.guest)?.embrace(this);
    }
    if (this.carryStyle === 'twin' || this.carryStyle === 'mixed' || this.carryStyle === 'back') {
      this.guest?.embrace(this);
      if (this.carryStyle === 'twin') this.secondGuest?.embrace(this);
    }
    for (const m of this.mats) {
      m.emissive.setHex(
        a.blink > 0.09 && (!down || (a.duration >= a.down && a.duration - a.down < 0.075))
          ? 0x992514
          : signal > 0.6 && a.id !== 0
            ? moves[a.tech].red
              ? 0x72100b
              : 0x311a06
            : a.boss
              ? a.phase === 2
                ? 0x8c1706
                : 0x460f08
              : a.id === 0 && a.act === 'heavy' && a.hold > 0.56
                ? 0x503908
                : a.wild ? wildlife[a.wild].shade : 0x08080a,
      );
    }
  }
}
