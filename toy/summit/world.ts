import * as T from 'three';
import { ground, Point, distance, clamp, mix, smooth, delta } from './island';
import { perchHeight, perched, perches } from './perch';
import { leafSeats } from './leafride';
import { seat } from './saddle';
import { distantBird } from './bird';
import { peak, beach } from './atlas';
import { currentAt, riverAt, shoreExit } from './brook';
import { skimming } from './skim';
import { dropSpot } from './drift';
import { foldout, paperView } from './foldout';
import { preparePaper } from './trailchart';
import { type Trip, Hiker, palette, whaleAt, walkerHat, inktips, feathers, showingPaper } from './walk';
import type { Session } from './session';
import { wilds } from './wilderness';
import { wild } from './routebook';
import { buildValley } from './valley';
import { sky } from './sky';
import { landmarks } from './buildings';
import { provisions } from './sites';
import { place, Batch, pigment, uniforms, tint } from './paint';
import { traveler, shadowMat, caravan } from './hikers';
import { miJing } from './whale';
import { teaGuests } from './guests';
import { giantOrange } from './orchard';
import { effects } from './effects';
import { firstPerson, groupPhoto, smile } from './viewfinder';

const { sin, cos, abs, exp, hypot, atan2 } = Math;
const range = [
  [225, 84, 37],
  [320, 148, 59],
  [401, 187, 72],
];
export class Lens {
  yaw = 0;
  pitch = 0.265;
  first = false;
  scope = false;
  reading = false;
  paperHost = '';
  portrait = false;
  seaside = false;
  zoom = 6.88;
  cinematic = -1;
  private manual = 0;
  private surfing = 0;
  private wading = 0;
  private crowd = 0;
  private y = -1000;
  private lift = 0;
  private ride = 0;
  private fov = 59;
  reset(a = 0) {
    this.scope = false;
    this.reading = false;
    this.paperHost = '';
    this.pitch = 0.265;
    this.yaw = a;
    this.ride = 0;
    this.surfing = 0;
    this.wading = 0;
    this.y = -1000;
    this.manual = 0;
    this.crowd = 0;
    this.cinematic = -1;
  }
  get eye() {
    return this.first || this.scope || this.reading;
  }
  look(dx: number, dy: number) {
    this.cinematic = -1;
    this.manual = 3.82;
    const speed = this.scope ? 0.24 : 1;
    this.yaw += dx * speed;
    this.pitch = clamp(this.pitch + dy * speed, this.eye ? -1.26 : -0.84, 1.37);
  }
  scroll(v: number) {
    this.zoom = clamp(this.zoom * v, 3.75, 13);
    this.cinematic = -1;
  }
  track(
    p: Hiker,
    cam: T.PerspectiveCamera,
    t: number,
    aspect: number,
    dt: number,
    following: boolean,
    less: boolean,
    stackSize = 0,
    companions = 0,
    island?: Trip,
  ) {
    const b = p.body;
    const air = b.fly || (b.ride !== 0 && !perched(b));
    if (p.hand?.item !== 'lens') {
      this.scope = false;
    }
    if (p.hand?.item !== 'map' || b.fly || b.ride || this.cinematic >= 0) this.reading = false;
    this.manual = Math.max(0, this.manual - dt);
    const snap = this.y < -500 || abs(b.y - this.y) > 12;
    if (snap) {
      this.y = b.y;
      this.lift = 0;
    }
    const boarding = this.ride !== b.ride && b.ride > 0;
    const mount = b.ride === 3 && !this.eye ? seat(b.vehicle) : undefined;
    const onLeaf = b.ride === 5 && !this.eye ? leafSeats[b.vehicle] : undefined;
    let heading = b.facing + (mount ? 2.691 : 0);
    const water = b.fly && skimming(b, ground(b.x, b.z), island);
    if (water) {
      if (this.surfing < 0.02) this.manual = 0;
      const downstream = riverAt(water.s + 9.2);
      heading = atan2(downstream.dx, downstream.dz);
      // Follow the bank on the last turn. The eye comes to rest on the
      // picnic blanket, even on a portrait screen, unless turned by hand.
      const toPicnic = atan2(beach.x - b.x, beach.z - b.z);
      heading += delta(heading, toPicnic) * smooth(shoreExit - 39, shoreExit - 4, water.s);
    }
    this.surfing = mix(this.surfing, water ? 1 : 0, 1 - exp(-dt * 4.13));
    // Lift the view only near a floating parcel, so the bird's head can't
    // hide the catch. Ordinary fords and the view of the picnic stay level.
    const inWater = !this.eye && !b.air && !b.ride && island?.trek &&
      currentAt(island.trek, island.elapsed, b.x, b.z);
    let rise = 0;
    if (island && inWater && !less) {
      for (const parcel of island.drops) {
        if (parcel.raft) rise = Math.max(rise, smooth(15, 7, distance(b, dropSpot(island, parcel))));
      }
    }
    this.wading = snap ? rise : mix(this.wading, rise, 1 - exp(-dt * 4.85));
    if (boarding) {
      this.manual = 0;
      this.cinematic = -1;
      if (onLeaf) {
        this.yaw = heading;
        this.pitch = 0.438;
      }
      if (mount) {
        this.yaw = heading;
        this.pitch = 0.185;
      }
    }
    this.ride = b.ride;
    if ((air || (following && b.run > 0.2)) && this.manual === 0 && !this.scope) {
      this.yaw += delta(this.yaw, heading) * (1 - exp(-dt * (b.ride === 3 ? 1.6 : 4.7)));
      this.pitch = mix(this.pitch, mount ? 0.207 : water ? 0.49 : air ? 0.418 : 0.27, 1 - exp(-dt * 2.43));
    }
    const ease = 1 - exp(-dt * (b.air ? 14 : 19));
    this.y = mix(this.y, b.y, ease);
    const mobile = aspect < 0.94;
    const groupView = less || this.eye || b.ride || stackSize > 1 ? 0 : Math.min(0.5, 0.125 * Math.log2(1 + companions));
    this.crowd = snap ? groupView : mix(this.crowd, groupView, 1 - exp(-dt * 2.4));
    const scale = (mobile ? 1.12 : 1) * (1 + this.crowd);
    const stacked = stackSize > 1 && !this.eye;
    const far = this.eye
      ? 0
      : stacked
        ? Math.max(this.zoom, stackSize * 1.93 + 0.25) * scale
        : onLeaf
          ? Math.max(this.zoom * 2.94, 19) * scale
          : mount
            ? Math.max(26, this.zoom * 4.54) * Math.max(1, 0.936 / aspect)
            : (b.ride === 2 ? this.zoom * 1.54 : this.zoom * (1 + 0.31 * this.surfing)) * scale;
    const target = this.eye ? 1.661 : 1.416;
    // The derivative stays positive for the full range of vertical input.
    const pitch = this.eye ? this.pitch : this.pitch + this.wading * 0.328 * cos(this.pitch) * smooth(-0.65, 0.19, this.pitch);
    const rangeXZ = cos(pitch) * far;
    const offsetY = sin(pitch) * far + (this.eye ? 0 : this.crowd * 2.7);
    // Frame the whole whale on the tour. A first-person rider can still
    // look over the head and jump off above a chosen patch of ground.
    const position = mount || onLeaf;
    const cx = position ? b.x - position.x * cos(b.facing) - position.z * sin(b.facing) : b.x;
    const cz = position ? b.z + position.x * sin(b.facing) - position.z * cos(b.facing) : b.z;
    const x = cx - rangeXZ * sin(this.yaw);
    const z = cz - rangeXZ * cos(this.yaw);
    const floor = ground(x, z);
    const h = stacked
      ? ground(b.x, b.z) + 0.87 + (stackSize - 1) * perchHeight * 0.5
      : (mount ? 0.17 : target) + this.y - (mount?.height ?? 0);
    let clearance = this.eye ? 0 : Math.max(0, floor + 0.55 - h - offsetY);
    if (!this.eye) {
      for (let i = 2; i < 6; i++) {
        const k = i / 6;
        const y = ground(mix(cx, x, k), mix(cz, z, k)) + 0.31;
        clearance = Math.max(clearance, (y - h) / k - offsetY);
      }
    }
    this.lift = Math.max(clearance, mix(this.lift, clearance, 1 - exp(-dt * 10)));
    const height = this.eye ? b.y + target : h + offsetY + this.lift;
    place(cam, x, height, z);
    const tilt = this.eye
      ? this.pitch - 0.189
      : atan2(offsetY + this.lift, rangeXZ) - (stacked || position ? 0.063 : mobile ? 0.154 : 0.183);
    cam.rotation.set(-tilt, -this.yaw, 0, 'YXZ');
    const vf = this.scope ? 16.4 : (mobile ? 70 : 59) + (less || this.eye ? 0 : air ? 5.3 : b.run * 2.1);
    this.fov = mix(this.fov, vf, 1 - exp(-dt * 12));
    if (abs(this.fov - vf) < 0.014 || snap) {
      this.fov = vf;
    }
    cam.aspect = aspect;
    cam.fov = this.fov;
    const age = t - this.cinematic;
    if (this.cinematic >= 0 && age >= 0 && age < 10.8 && !less) {
      const a = smooth(0, 2.2, age) * smooth(10.8, 9, age);
      if (island?.lit) {
        // Share the frame with the hikers at the fire. Keep the whale on the
        // far side of the view so a portrait phone can see her whole face.
        const w = whaleAt(island);
        const narrow = smooth(1.25, 0.52, aspect);
        const farSide = 1 - smooth(2, 8.9, age);
        const pos = new T.Vector3(19 + 21 * narrow + 10 * farSide, ground(peak.x, peak.z) + 15 + 11 * farSide, -peak.z + 37 + 23 * narrow);
        const original = cam.position.clone();
        const baseRotation = cam.quaternion.clone();
        cam.position.copy(pos);
        cam.lookAt(w.x * (0.61 + 0.17 * farSide), mix(ground(peak.x, peak.z), w.y, 0.59 + 0.13 * farSide), -mix(peak.z, w.z, 0.74));
        cam.position.lerpVectors(original, pos, a);
        cam.quaternion.slerp(baseRotation, 1 - a);
        cam.fov = mix(cam.fov, 51 + 8 * narrow, a);
      } else {
      // A portrait crop used to point into the light beam between the
      // two subjects. Lead with the lantern, then pan as the whale arrives.
      const portrait = smooth(1.3, 0.59, aspect);
      const come = smooth(5.6, 9.2, age);
      const pos = new T.Vector3(mix(-30 + sin(age * 0.31) * 23, -8 - 19 * come, portrait), 156 + age * 1.79, -632 + 16 * portrait);
      const q = cam.quaternion.clone();
      const orig = cam.position.clone();
      cam.position.copy(pos);
      cam.lookAt(mix(mix(-38, -6, smooth(1.2, 8.74, age)), -1 - 9 * come, portrait), 165.5 - 6 * portrait, -688);
      cam.position.lerpVectors(orig, pos, a);
      cam.quaternion.slerp(q, 1 - a);
      cam.fov = mix(cam.fov, 56 + 6 * portrait, a);
      }
    }
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
}

function hikers(scene: T.Scene, selfMat:T.Material, m: T.Material, instancing: boolean) {
  const sh = shadowMat();
  const grouped = caravan(scene, m, sh);
  const crew = new Map<string, ReturnType<typeof traveler>>();
  const simplePerson = palette.map((c) => {
    const b = new Batch();
    b.oval(0, 0.7, 0, 0.438, 0.632, 0.46, c, 7, 5);
    b.oval(0, 1.46, 0, 0.526, 0.51, 0.5, c, 8, 5);
    b.oval(0, 1.46, 0.383, 0.431, 0.337, 0.21, 0xffe9c5, 7, 4);
    for (const side of [-1, 1]) {
      b.oval(side * 0.164, 1.47, 0.566, 0.042, 0.068, 0.038, 0x232437, 5, 3);
    }
    b.pole(0, 1.061, 0, 0.13, 0.47, 0.423, 0xffd54a, 7);
    for (const side of [-1, 1]) {
      b.oval(side * 0.21, 0.136, 0, 0.17, 0.131, 0.2, tint(c, 0.413), 6, 3);
    }
    return b.mesh(m);
  });
  const looks = new Map<string, T.Mesh>();
  const simple = (p: Hiker) => {
    if (p.hat === walkerHat) {
      return simplePerson[p.color];
    }
    const key = [p.color, p.down, p.wing, p.body.fly].join('/');
    let tmpl = looks.get(key);
    if (!tmpl) {
      const b = new Batch();
      distantBird(b, palette[p.color], feathers[p.down], inktips[p.wing], p.body.fly);
      tmpl = b.mesh(m);
      looks.set(key, tmpl);
    }
    return tmpl;
  };
  const low = new Map<string, T.Mesh>();
  const sheet = paperView();
  return (s: Session, lens: Lens, lite: boolean, cam: T.PerspectiveCamera) => {
    for (const [id, o] of crew) {
      const person = s.players.find((p) => p.id === id && p.here);
      if (
        !person ||
        person.color !== o.color ||
        person.hat !== o.hat ||
        person.wing !== o.wing ||
        person.down !== o.down
      ) {
        o.dispose();
        crew.delete(id);
      }
    }
    for (const [id, o] of low) {
      const person = s.players.find((p) => p.id === id && p.here);
      if (!person || simple(person).geometry !== o.geometry) {
        o.removeFromParent();
        low.delete(id);
      } else {
        o.visible = false;
      }
    }
    const pos = cam.position;
    sheet.begin();
    if (lens.eye && !lens.reading && !lens.portrait && lens.cinematic < 0 && s.t.trek?.day === 7) {
      for (const q of s.players) {
        if (q !== s.me && q.here && !q.body.air && showingPaper(q) && s.t.elapsed < q.until) sheet.consider(q, cam);
      }
    }
    lens.paperHost = sheet.reader;
    grouped.start(cam);
    for (const player of s.players) {
      if (!player.here) {
        continue;
      }
      const p = lens.portrait ? smile(player, s.me, cam, s.t.elapsed, lens.seaside) : player;
      const { id, body: b } = p;
      const self = s.me.id === id;
      let o = crew.get(id);
      const d = distance(s.me.body, b);
      const hide =
        (self && lens.eye) ||
        (!self && (
          d > (lite ? 104 : 165) ||
          hypot(b.x - pos.x, b.z + pos.z, b.y + 1 - pos.y) < (lens.reading ? 3.2 : 1.46) ||
          sheet.inFront(p, cam)
        ));
      // Even in a crowd on WebGL 1, a nearby reader must see the printed
      // side of a friend's map before the bird turns into a distant silhouette.
      const nearPaper = d < 8 && showingPaper(p) && s.t.elapsed < p.until;
      const approx = !self && !nearPaper && d > (!instancing ? (s.players.length > 8 ? 3.32 : 25) : lite ? 64 : 95);
      const pack = instancing && !self && !approx && (lite || s.players.length > 8 || d > 16);
      if (o) {
        o.root.visible = !hide && !approx && !pack;
        o.shadow.visible = false;
      }
      if (hide) {
        continue;
      }
      if (pack) {
        grouped.add(p, s.t.elapsed, d);
      } else if (approx) {
        let dot = low.get(id);
        if (!dot) {
          dot = simple(p).clone();
          low.set(id, dot);
          scene.add(dot);
        }
        dot.visible = true;
        place(dot, b.x, b.y, b.z);
        dot.rotation.y = -b.facing;
        dot.rotation.z = b.fly ? -b.bank : 0;
      } else {
        if (!o) {
          o = traveler(scene, self ? selfMat : m, sh, p.color, p.hat, p.wing, p.down);
          crew.set(id, o);
        }
        o.update(p, s.t.elapsed, d > 23);
      }
    }
    grouped.finish();
  };
}
type Print = { left: number; right: number; top: number; bottom: number };
function setDressing(scene: T.Scene, m: T.Material, printed: Print[], compact: boolean) {
  const v = new T.Scene();
  scene.add(v);
  const seen = landmarks(v, m, compact);
  const props = provisions(v, m, compact);
  const entries = v.children.flatMap((o) => {
    if (!(o instanceof T.Mesh)) {
      return [];
    }
    if (!o.geometry.boundingSphere) {
      o.geometry.computeBoundingSphere();
    }
    const r = o.geometry.boundingSphere.radius;
    const { sign, centerZ, reach } = o.userData;
    const limit = reach || (sign ? 86 : r < 2 ? 68 : r < 6 ? 162 : 278);
    return [{ o, sign, r, centerZ, limit, start: o.position.x }];
  });
  const edge = new T.Vector3();
  const ray = new T.Vector3();
  const toPlayer = new T.Vector3();
  return (s: Session, cam: T.PerspectiveCamera, lite: boolean, tips: boolean, less:boolean) => {
    const b = s.me.body;
    const c = cam.position;
    seen(s.t, b);
    props(s.t, s.me, cam.position, less);
    toPlayer.set(b.x - c.x, b.y + 1 - c.y, -b.z - c.z);
    const len2 = toPlayer.lengthSq();
    const portrait = smooth(0.97, 0.52, cam.aspect);
    printed.length = 0;
    for (const e of entries) {
      const { o, sign, centerZ, limit, r } = e;
      const { center } = o.geometry.boundingSphere;
      const depth = centerZ !== undefined ? centerZ : -o.position.z - center.z;
      let visible = abs(depth - b.z) < limit * (lite ? 0.74 : 1);
      if (visible && o.userData.billboard) o.rotation.y = Math.atan2(c.x - o.position.x, c.z - o.position.z);
      if (visible && sign) {
        if (!tips && !o.userData.emblem) visible = false;
        if (o.userData.emblem) o.userData.setText(tips);
        if (o.userData.slip) {
          // Keep the printed strip on the hanging rail in sight on a narrow phone.
          const k = portrait * smooth(16, 5, abs(depth - b.z));
          o.position.x = e.start + clamp(b.x - e.start, -2.88, 2.88) * k;
          o.scale.setScalar(1 - k * 0.544);
        }
        ray.subVectors(o.position, c);
        const a = ray.dot(toPlayer) / Math.max(len2, 0.001);
        const d = ray.lengthSq();
        if (d < 4 || (a >= 0 && a < 0.968 && ray.addScaledVector(toPlayer, -a).length() < r * o.scale.x + 0.823)) {
          visible = false;
        }
        if (visible && o.visible && d < 1156 && s.players.length > 1) {
          ray.subVectors(o.position, c);
          if (edge.set(0, 0, 1).applyQuaternion(o.quaternion).dot(ray) >= 0) {
            continue;
          }
          const { width, height } = o.geometry.parameters;
          let left = 1;
          let right = 0;
          let top = 1;
          let bottom = 0;
          for (const dx of [-0.5, 0.5]) {
            for (const dy of [-0.5, 0.5]) {
              edge
                .set(width * dx, height * dy, 0)
                .multiply(o.scale)
                .applyQuaternion(o.quaternion)
                .add(o.position)
                .project(cam);
              if (edge.z >= 1 || edge.z < 0) {
                continue;
              }
              const x = 0.5 + edge.x * 0.5;
              const y = 0.5 - edge.y * 0.5;
              left = Math.min(left, x);
              right = Math.max(right, x);
              top = Math.min(top, y);
              bottom = Math.max(bottom, y);
            }
          }
          if (right > left && bottom > top) {
            printed.push({ left, right, top, bottom });
          }
        }
      }
      // Visibility belongs to the interaction state. A separate layer handles culling.
      o.layers.set(visible ? 0 : 2);
    }
  };
}
export function voyage(small: boolean, instancing: boolean) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(59, 1, 0.09, 1570);
  scene.add(camera);
  const u = uniforms();
  const m = pigment(u);
  const wrist = firstPerson(camera, m);
  const chart = foldout(camera, m);
  const weather = sky(scene, u, small);
  const cover = pigment(u, 'cover');
  const printed: Print[] = [];
  let tour: ReturnType<typeof miJing> | undefined;
  const wilderness = wilds(scene, u, m, cover, small);
  const buildShort = () => {
    const base = new T.Scene();
    scene.add(base);
    return {
      base,
      valley: buildValley(base, u, small),
      prepare: setDressing(base, cover, printed, small),
      birds: teaGuests(base, cover),
      orange: giantOrange(base, cover),
      whale: miJing(base, m, u),
    };
  };
  let village: ReturnType<typeof buildShort> | undefined;
  const fx = effects(scene, m, instancing);
  // The same near-camera cutout as foliage keeps a foreground follower
  // from swallowing the local bird. Never cut out the player or a group photo.
  const focusFriends = { value: new T.Vector3() };
  const friends = pigment({ ...u, focus: focusFriends }, 'cover');
  const party = hikers(scene, m, friends, instancing);
  const projection = new T.Vector3();
  const draw = (
    s: Session,
    lens: Lens,
    dt: number,
    aspect: number,
    quality: number,
    less: boolean,
    power: number,
    tips: boolean,
  ) => {
    const b = s.me.body;
    const { t } = s;
    const lite = quality === 0;
    if (t.trek?.day === 7) preparePaper();
    const night = t.lit || t.elapsed - t.festival < 36 || t.elapsed - t.sunset < 34;
    weather(b, t.elapsed, dt, night);
    if (lens.portrait) {
      groupPhoto(camera, s.me, s.players, lens.yaw, aspect, lens.seaside);
    } else {
      lens.track(
        s.me,
        camera,
        t.elapsed,
        aspect,
        dt,
        s.following,
        less,
        perched(s.me.body) ? perches(s.players, s.me.body).length : 0,
        s.players.reduce((n, q) => (q !== s.me && q.here ? n + smooth(8, 3, distance(b, q.body)) : n), 0),
        t.trek?.day === 7 ? t : undefined,
      );
    }
    const inScene = lens.cinematic >= 0 && t.elapsed - lens.cinematic < 10.8 && !less;
    wrist(s.me, t.elapsed, lens.first && !lens.scope && !lens.reading && !inScene, power, less);
    chart(s.me, t.elapsed, dt, lens.reading && !lens.portrait, less);
    u.focus.value.set(b.x, b.y + 1.15, -b.z);
    camera.userData.seaside = lens.seaside;
    wilderness(s, camera, quality, dt, less);
    if (tour) tour.root.visible = false;
    if (t.trek?.day === 7 && t.lit) {
      tour ??= miJing(scene, m, u);
      tour.root.visible = true;
      const w = whaleAt(t);
      // A photo-only cameo for friends who did both outings. Keep the
      // networked ride and its passengers on the real route.
      if (lens.seaside) {
        const offset = aspect < 0.96 ? 6.7 : 26;
        tour.pose(b.x + offset, b.y + (aspect < 0.96 ? 12.6 : 9.3), b.z - (aspect < 0.96 ? 61 : 70), -0.45, 5.49);
      } else tour.pose(w.x, w.y, w.z, w.facing, t.elapsed);
    }
    if (wild(t.trek)) {
      printed.length = 0;
      if (village) village.base.visible = false;
    } else {
      village ??= buildShort();
      const { base, valley, prepare, birds, orange, whale } = village;
      base.visible = true;
      const levels = range[quality];
      for (const c of valley.chunks) c.model.visible = distance(b, c) < levels[c.tier];
      prepare(s, camera, lite, tips, less);
      birds(t, s.me, s.players, dt);
      orange(t, b, dt);
      whale.root.visible = t.lit;
      if (t.lit) {
        const w = whaleAt(t);
        whale.pose(w.x, w.y, w.z, w.facing, t.elapsed);
      }
    }
    focusFriends.value.copy(lens.portrait || inScene || lens.eye || perched(b) || b.ride ? camera.position : u.focus.value);
    party(s, lens, lite, camera);
    fx(t, s.me, s.players, lens.yaw, power, lens.eye, lite, less);
  };
  return {
    scene,
    camera,
    draw,
    printed,
    project(p: Point, y: number) {
      projection.set(p.x, y, -p.z).project(camera);
      if (projection.z < 0 || projection.z >= 1 || abs(projection.x) > 1.029 || abs(projection.y) > 1.1) {
        return undefined;
      }
      return { x: (projection.x + 1) * 0.5, y: (1 - projection.y) * 0.5 };
    },
  };
}
