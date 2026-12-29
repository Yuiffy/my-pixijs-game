import { rainUmbrella } from "./canopy";
import type { WindowReply } from "./windowReply";
import { flowerGuest } from "./castDateStyle";
import { flightView } from "./flightView";
import { hoursPaper } from "./hoursPaper";
import { dateReel, offerReel } from "./dateReel";
import { dateTickets } from "./dateTickets";
import { dailyGestures, grasp, raisingCup } from "./palms";
import * as T from "three";
import { currentLook } from "./linWardrobe";
import { linSpeaking } from "./radio";
import { atTable, publishTicket } from "./castDateAct";
import { bright, glow, pi, piece, realtime, scene, vec } from "./art";
import { cast, type CastPose } from "./cast";
import { datePlan } from "./datePlan";
import { reunionDoors, reunionEmpty, reunionTable } from "./reunionPlan";
import { clamp, dist, type Point } from "./plan";
import type { Play } from "./play";
import { angleDelta, facing, ramp } from "./walker";

const castRange = 37;
type Rig = ReturnType<typeof cast>;
function show(rig:Rig, at:Point & { yaw:number }, p:Play, pose:Partial<CastPose>, look?: T.Vector3) {
  const target = look ?? p;
  const distance = dist(target, at);
  rig.root.visible = distance < castRange;
  if (!rig.root.visible) return;
  rig.root.position.set(at.x, 0, at.z);
  rig.root.rotation.y = at.yaw;
  const height = rig.height - 0.125 - (pose.seated || 0) * 0.37;
  rig.update({
    time: p.clock,
    distance,
    targetYaw: facing(at, target) - at.yaw,
    targetPitch: Math.atan2(height - (look?.y ?? p.eye), distance),
    ...pose,
  });
}
export function* family() {
  const guests: ReturnType<typeof cast>[] = [];
  for (let i = 0; i < 12; i++) {
    guests.push(cast("relative", i));
    if (i % 2) yield 0.59 + 0.026 * i;
  }
  guests.forEach(f => scene.add(f.root));
  // The seated camera moves forward from the chair back. Follow the same
  // motion as pose() and let Mum glance at the portion in takeASeat().
  const seat = vec(reunionEmpty.x, 1.286, reunionEmpty.z + 0.04);
  const fish = vec(reunionEmpty.x, reunionTable.y + 0.1, 56.039);
  const viewer = new T.Vector3();
  const glance = new T.Vector3();
  return (p:Play) => {
    const s = p.story;
    const { seated } = s.homeLife;
    if (seated) viewer.set(p.x, p.eye, p.z).lerp(seat, seated);
    // Stagger first uploads behind the closed door, just before the dining
    // room appears at z=43.9. An open door keeps the full sightline back.
    const closed = s.progress[1] === 0;
    guests.forEach((rig, i) => {
      const start = closed ? reunionDoors[1].z - 3.45 + i * 0.1 : 33;
      rig.root.visible = !s.second && p.z > start;
      if (!rig.root.visible) return;
      const relative = s.people[i];
      let look = seated ? viewer : undefined;
      const engaged = relative.attended > 0 || dist(relative, look ?? p) < 4.9;
      const active = s.line?.person === i;
      const pose:Partial<CastPose> = {
        warm: 0.68,
light: 0.88 + 0.14 * Math.cos(i * 1.81),
seated: 1 - ramp(relative.rise),
        walk: relative.walk,
stride: relative.stride,
toast: relative.toast,
        speak: active ? 1 : relative.attended > 0 ? 0.38 : 0,
      };
      if (active && s.line?.id === "seatHome" && seated) {
        const t = p.clock - s.line.start;
        const down = seated * ramp((t - 1.04) / 0.61) * ramp((3.47 - t) / 0.79);
        look = glance.copy(viewer).lerp(fish, down);
        pose.toast = relative.toast * (1 - down);
      } else if (!engaged && !active) {
        pose.targetYaw = Math.sin(0.72 * p.clock + i * 5) * 0.57;
        pose.targetPitch = 0.2 + 0.15 * Math.sin(1.6 * p.clock + i);
      }
      show(rig, relative, p, pose, look);
    });
  };
}

// Small scraps of wet red paper corkscrew into the pursuer's slipstream.
// They remain in the world when the player turns or runs past the creature.
function ribbon(index: number) {
  const count = 98;
  const chips = new T.InstancedMesh(new T.PlaneGeometry(0.041, 0.119), new T.MeshBasicMaterial({
    color: 0xfffcf4, side: T.DoubleSide, transparent: true, depthWrite: false, opacity: 0.8
  }), count);
  chips.frustumCulled = false;
  chips.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const d = new T.Object3D();
  const data = Array.from({ length: count }, (_, i) => {
    const value = Math.sin(i * 588.14 + index * 17.38) * 173.157;
    const k = value - Math.floor(value);
    chips.setColorAt(i, new T.Color([0x61050e, 0x350711, 0xcb1e23, 0x330212, 0xff501b, 0xc28347, 0x18090a][i % 7]));
    return { k, phase: i * 9.17, reach: 0.27 + 0.63 * k };
  });
  const flame = glow(0, 0, 0, 0xff2c08, 2.85, 3.33, 0.27);
  const groundGlow = glow(0, 0, 0, 0xee1607, 1.78, 0.32, 0.5);
  scene.add(chips);
  return (at:(Point & { yaw:number;walk:number }) | undefined, time:number, amount:number, stoop = 0) => {
    const visible = !!at && amount > 0;
    flame.visible = visible;
    groundGlow.visible = visible;
    chips.visible = visible;
    if (!at || !visible) return;
    chips.position.set(at.x, 0.05, at.z);
    chips.rotation.y = at.yaw;
    time += index * 1.483;
    const bob = 0.5 + 0.5 * Math.cos(time * 11.8);
    flame.position.set(at.x, 1.05, at.z);
    flame.material.opacity = amount * (0.19 + 0.104 * bob);
    groundGlow.position.set(at.x, 0.1, at.z);
    groundGlow.material.opacity = amount * (0.28 + 0.24 * bob);
    const lift = 1 - 0.918 * stoop;
    flame.material.opacity *= 1 - 0.71 * stoop;
    flame.position.y -= stoop * 0.64;
    chips.material.opacity = amount * (0.91 - 0.38 * stoop);
    data.forEach(({ k, phase, reach }, i) => {
      const life = (time * (0.42 + k * 0.9) + i * 0.13372) % 1;
      const a = phase + life * 4.6;
      const size = (0.43 + 0.92 * k) * Math.sin(life * pi);
      d.position.set((0.26 + reach * life) * Math.cos(a), lift * life * (1.1 + reach * 1.38), Math.sin(a) * reach - 0.14 - life * at.walk * 2.98);
      d.rotation.set(a + time * 4, a * 5, a * 2);
      d.scale.setScalar(size);
      d.updateMatrix();
      chips.setMatrixAt(i, d.matrix);
    });
    chips.instanceMatrix.needsUpdate = true;
  }
}

export function* meetings(camera: T.Camera) {
  const frustum = new T.Frustum();
  const screen = new T.Matrix4();
  // Include the 3 m trail behind the rig. Never cull the final woman's
  // hand while the umbrella follows it, even when the player looks away.
  const plume = new T.Sphere(new T.Vector3(), 4.54);
  const girls: ReturnType<typeof cast>[] = [];
  const shades: ReturnType<typeof cast>[] = [];
  for (const i of [0, 4, 5, flowerGuest]) {
    girls.push(cast("date", i));
    yield 0.55 + girls.length * 0.044;
  }
  for (let i = 0; i < datePlan.ghosts.length; i++) {
    shades.push(cast("wraith", i % 3));
    if (i % 2) yield 0.73 + 0.15 * ((i + 1) / datePlan.ghosts.length);
  }
  const offer = offerReel(camera, girls[2].rightHand, girls[2].height);
  const up = vec(0, 1, 0);
  const flight = flightView();
  const openRed = rainUmbrella();
  const red = openRed.root;
  scene.add(red);
  const fx = shades.map((_, i) => ribbon(i));
  const release = shades.map(() => ({ pane: undefined as WindowReply | undefined, time: 0 }));
  [...girls, ...shades].forEach(f => scene.add(f.root));
  return (p:Play) => {
    const s = p.story;
    const t = p.clock;
    const speaking = !!s.line && linSpeaking(s.line.id);
    const appeared = ramp((s.chaseTime - 0.09) * 2);
    const blink = s.chaseTime < 0.23;
    const index = s.last ? 0 : s.round + 1;
    publishTicket();
    girls.forEach((g, i) => {
      g.root.visible = i === index && (!s.last || !s.chase || blink);
      if (!g.root.visible) return;
      if (!s.last) {
        show(g, s.seat, p, atTable(p));
        if (i > 1 && g.root.visible) publishTicket(g.rightHand, g.height);
        return;
      }
      show(g, s.woman, p, {
        look: currentLook(),
        smile: s.kind ? 0.32 + 0.5 * s.cover : s.chase ? -0.85 : 0.07,
        seated: s.kind ? 0 : 1,
        offer: s.cover * (1 - s.handover),
        carrying: s.kind ? 1 - ramp((s.cover - 0.79) * 5) : 0,
        walk: s.kind ? s.woman.walk : 0,
        stride: s.woman.stride,
        speak: s.kind && speaking ? 1 : 0,
        // Keep the room warm when the chase ends, but flag the key light
        // under the umbrella. At arm's length her cheeks used to clip white.
        light: s.kind ? 0.983 - 0.089 * s.cover + 0.059 * ramp((dist(p, s.woman) - 1.7) / 2.1) : 1,
        warm: s.kind ? 0.32 + 0.096 * s.cover : 0.15,
      });
    });
    offer(p);
    let closest = 35;
    realtime[5].w = 0;
    if (s.chase && !s.last) frustum.setFromProjectionMatrix(screen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    shades.forEach((rig, i) => {
      const ghost = s.last ? s.woman : s.shades[i];
      const render = s.chase && !blink && (s.last ? i === 0 : s.shades[i].awake);
      const previous = release[i];
      if (!render || s.last) previous.pane = undefined;
      if (!render) {
        rig.root.visible = false;
        fx[i](undefined, t, 0);
        return;
      }
      const d = dist(p, ghost);
      if (d < closest) {
        closest = d;
        realtime[5].set(ghost.x, 1.16, ghost.z, 5.4 + 0.88 * Math.cos(t * 5.71));
      }
      plume.center.set(ghost.x, 1.19, ghost.z);
      if (!s.last && (d >= castRange || !frustum.intersectsSphere(plume))) {
        rig.root.visible = false;
        fx[i](undefined, t, 0);
        return;
      }
      const shade = s.shades[i];
      const ghostAge = s.last ? s.chaseTime : shade.age;
      const listen = s.last ? 0 : shade.listen;
      // The distraction ends the instant the player stands or throws
      // again. Give just the pose enough time to draw her fingers back.
      const live = !s.last && s.pane?.who === shade ? s.pane : undefined;
      const elapsed = s.chaseTime - previous.time;
      if (live) {
        previous.pane = live;
        previous.time = s.chaseTime;
      } else if (elapsed < 0 || elapsed >= 0.18) previous.pane = undefined;
      const window = previous.pane;
      const linger = live ? 1 : window ? ramp(1 - elapsed / 0.18) : 0;
      const knock = (window?.weight ?? 0) * linger;
      const stoop = s.last ? 0 : shade.stoop * (1 - knock);
      // Use the same shoulder/elbow solve as a hand reaching for a cup.
      // The forearm draws back. The point on the glass remains fixed.
      let at: Point & { yaw: number; walk: number } = ghost;
      let palm: CastPose["cup"];
      if (window) {
        const { hand, hit } = window;
        const { axis, side } = hit;
        const along = axis === "x" ? "z" : "x";
        const face = axis === "x" ? -side * (pi / 2) : side > 0 ? pi : 0;
        // Step out of the mullion and face the glass. Collision and
        // pathfinding stay on the original side of the window.
        at = { x: ghost.x, z: ghost.z, yaw: ghost.yaw + angleDelta(face - ghost.yaw) * knock, walk: ghost.walk };
        at[axis] += (hit[axis] + side * 0.4 - ghost[axis]) * knock;
        at[along] += (ghost[along] - hand[along]) * 0.5 * knock;
        const turn = face - at.yaw;
        rig.paneFold.set(Math.sin(turn), Math.cos(turn), (at[axis] - hit[axis]) * side, 0);
        const draw = 1 - window.tap * linger;
        const target = vec(hand.x - at.x, hand.y + draw * 0.052 - (1 - knock) * 0.28, hand.z - at.z);
        target[axis] += side * (0.057 + draw * 0.128 + (1 - knock) * 0.30);
        target.applyAxisAngle(up, -at.yaw);
        palm = { point: target, weight: knock };
      } else if (rig.paneFold.z) rig.paneFold.set(0, 0, 0, 0);
      const falloff = s.last ? 1 : ramp((castRange - d) / 5);
      fx[i](at, t, falloff * Math.min(appeared, ramp(ghostAge * 1.81)), stoop);
      // When she reaches the last footfall, let her search the aisle.
      // A hidden player's eyes and crouch height can't steer her head.
      const search = s.last ? 0 : shade.search;
      const sweep = search * Math.sin(t * 1.85 + i * 2.11);
      const charge = ramp((ghostAge - 0.6) * 1.6) * (1 - 0.64 * listen - 0.36 * stoop) * (1 - 0.84 * search);
      const tracked = s.last || shade.tracking;
      const normal = facing(ghost, tracked ? p : shade.attention);
      const look = normal + angleDelta(facing(ghost, shade.attention) - normal) * listen;
      const pitch = tracked ? Math.atan2(rig.height - 0.125 - p.eye, d) : 0.08;
      show(rig, at, p, {
        walk: ghost.walk,
        stride: ghost.stride,
        attack: charge * (1 - knock),
        cup: palm,
        alarm: (0.77 + 0.21 * Math.cos(t * 8 + i * 2.11)) * (1 - 0.76 * stoop),
        speak: charge * (1 - knock),
        targetYaw: (angleDelta(look - ghost.yaw) + 1.18 * sweep) * (1 - knock),
        targetPitch: (pitch * (1 - listen) + 0.39 * listen + 0.12 * search) * (1 - knock) +
          (0.45 - 0.085 * (window?.tap ?? 0)) * knock,
        tilt: (i % 2 ? 1 : -1) * (0.26 * listen + 0.32 * stoop) - 0.24 * sweep + knock * 0.29,
        stoop,
        pickup: s.last ? s.flight.reach : 0,
        carrying: s.last ? s.flight.grip : 0,
        light: 1.12,
        reach: s.last ? 0.17 : clamp((4.8 - d) / 3.6) * (1 - listen) * Number(tracked) * (1 - knock),
        warm: -0.36,
        seated: s.last ? 1 - ramp((s.chaseTime - 0.41) / 1.14) : 0,
      });
      if (i >= 3)rig.root.position.y = -2.14 * (1 - ramp(ghostAge / 0.94));
    });
    flight(p, s.kind ? girls[0].palm : shades[0].palm);
    red.visible = s.kind && s.cover > 0 && s.handover < 0.77;
    if (red.visible) {
      openRed.tick(t, s.cover * (1 - s.handover), 0, 0);
      const w = s.woman;
      girls[0].palm.getWorldPosition(red.position);
      red.position.lerp(vec(p.x - 0.26 * Math.cos(p.yaw) + 0.31 * Math.sin(p.yaw), p.y - 0.31, p.z + 0.26 * Math.sin(p.yaw) + 0.31 * Math.cos(p.yaw)), s.handover);
      red.rotation.set(0.031, w.yaw, 0.095, "YXZ");
      red.scale.set(0.09 + 0.91 * s.cover, 0.88 + 0.22 * s.cover, 0.09 + 0.91 * s.cover);
    }
  }
}

export function firstPerson(camera:T.Camera) {
  const gesture = dailyGestures(camera);
  const tickets = dateTickets(camera);
  const reel = dateReel(camera);
  const papers = hoursPaper(camera);
  const hand = new T.Group();
  camera.add(hand);
  const heldRed = rainUmbrella();
  const canopy = heldRed.root;
  camera.add(canopy);
  canopy.add(grasp());
  // Ceramic glazing, a gilt rim, tea, and the player's fingertips.
  const cup = new T.Mesh(new T.LatheGeometry([
    new T.Vector2(0, -0.038), new T.Vector2(0.024, -0.038), new T.Vector2(0.024, -0.033),
    new T.Vector2(0.026, -0.032), new T.Vector2(0.035, 0.014), new T.Vector2(0.036, 0.034),
    new T.Vector2(0.033, 0.034), new T.Vector2(0.031, 0.014), new T.Vector2(0.022, -0.026),
    new T.Vector2(0, -0.027),
  ], 36), bright(0xd7c5a4));
  hand.add(cup);
  for (const h of [0.034, 0.025, -0.032]) {
    const rim = new T.Mesh(new T.TorusGeometry(h < 0 ? 0.024 : 0.0355, 0.00124, 7, 32), bright(0xaf7847));
    rim.position.y = h; rim.rotation.x = pi / 2; hand.add(rim);
  }
  hand.add(raisingCup());
  const liquid = new T.Group();
  liquid.position.y = 0.022;
  const surface = new T.Mesh(new T.CircleGeometry(0.0331, 42), bright(0x743419));
  surface.rotation.x = -pi / 2;
  liquid.add(surface);
  piece(liquid, bright(0xb97944), 0.012, 0.0001, 0.004, 0.023, 0.00027, 0.041, 1);
  hand.add(liquid);
  return (p:Play) => {
    const s = p.story;
    gesture(p);
    tickets(p);
    reel(p);
    papers(p);
    const showing = s.kind && s.umbrella ? ramp((s.exchange - 0.36) / 0.45) * (1 - ramp((s.exchange - 1.95) / 0.84)) : Math.max(s.showWeather, p.canShield ? p.walk.raised : 0);
    canopy.visible = showing > 0.004;
    if (canopy.visible) {
      const duck = p.canShield ? p.walk.raised : 0;
      const raise = 1 - showing;
      const wet = p.stage === 1 && s.city && p.z > 29 && p.z < 45 ? ramp((showing - 0.57) / 0.35) : 0;
      const flash = p.canShield && p.walk.deflected && p.walk.sheltered ? clamp(p.walk.flash / 0.31) : 0;
      heldRed.tick(p.clock, wet, flash, duck);
      const moving = p.walking * Math.cos(p.stride * 3.14);
      canopy.position.set(0.206 - 0.064 * duck + (s.city ? 0.53 : 0.24) * raise + 0.002 * moving, -0.142 - duck * 0.096 + 0.007 * moving - 0.71 * raise, -0.358 - (s.city ? 0.308 : 0.098) * raise);
      canopy.rotation.set(0.024 - duck * 0.73 + 0.23 * raise, 0.018 * Math.cos(p.clock) + 0.14, 0.066 - 0.42 * raise);
      // Close the ribs on the way under the awning. A full-sized rim
      // moving across the camera used to hang over the stairs.
      const radius = s.city ? 0.16 + 0.84 * ramp(showing / 0.82) : 0.72 + 0.28 * showing;
      canopy.scale.set(radius, 1.06, radius);
      // Keep the hand-held layer inside the clearance of the camera, even
      // when the player presses right up to a rising security shutter.
      if (s.city) {
        canopy.scale.multiplyScalar(0.194);
        canopy.position.multiplyScalar(0.194);
      }
    }
    hand.visible = p.story.clink > 0;
    if (!hand.visible) return;
    const k = 1 - p.story.clink / 1.32;
    const lift = ramp(k / 0.34) * ramp((1 - k) / 0.37);
    hand.position.set(0.227 - 0.131 * lift, -0.4 + 0.326 * lift, -0.27 - 0.14 * lift);
    hand.rotation.set(-0.19 * lift, -0.17, 0.126 * Math.sin(k * 6.28));
    liquid.quaternion.copy(hand.quaternion).invert();
    liquid.rotateX(0.067 * lift * Math.sin(k * 21.85));
    liquid.rotateZ(0.038 * lift * Math.cos(k * 17.4));
  }
}
