import { deckLights, dockConsole, ticketConsoles } from './pier-lights';
import { waterBus } from './water-bus';
import { crossing, excursion, berthZ } from './voyage-path';
import { ExitBeacon } from './exit-beacon';
import { detail } from './mobile-profile';
import { riverJets } from './river-jets';
import { riverDatum } from './relief';
import { shoreline } from './shoreline';
import { surface } from './south-bank';
import { waterline } from './river-ground';
import * as T from 'three';
import { texture, box, boxGeo, basic, std, blob } from './materials';
import { offset } from './district';
import { Game } from './game';
import { ferry, piers, onDeck, callRadius, boardingRadius } from './voyage';
import { clamp, Point, range } from './world';

const pi = Math.PI;
const warm = basic('#ffcc85');
const cyan = basic('#71fbe9');
const white = std('#c3d2dc');
const steel = std('#64737e');
const iron = std('#202e36');
const amber = std('#eeb648');
// Keep the moving ship independent from the shore. Only batch the static
// local transforms of fittings that already share geometry and material.
function batchFittings(parent: T.Group) {
  const byMaterial = new Map<T.Material, T.Mesh[]>();
  for (const mesh of parent.children) {
    if (!(mesh instanceof T.Mesh) || mesh.geometry !== boxGeo || Array.isArray(mesh.material)) continue;
    if (!byMaterial.has(mesh.material)) byMaterial.set(mesh.material, []);
    byMaterial.get(mesh.material)!.push(mesh);
  }
  for (const [material, meshes] of Array.from(byMaterial)) {
    if (meshes.length < 3) continue;
    const batch = new T.InstancedMesh(boxGeo, material, meshes.length);
    meshes.forEach((mesh, i) => {
      mesh.updateMatrix();
      batch.setMatrixAt(i, mesh.matrix);
      parent.remove(mesh);
    });
    parent.add(batch);
  }
}
// The bridge extends from under the threshold, then the shore end rests
// on the fixed deck. Its far end follows the roll and heave of the hull.
function boardingBridge() {
  const ramp = new T.Group();
  const frame = new T.Group();
  ramp.add(frame);
  box(frame, steel, 0, -0.056, -0.5, 1.899, 0.106, 1);
  for (let j = 0; j < 11; j++) box(frame, iron, 0, 0.008, -(j + 0.5) / 11, 1.769, 0.017, 0.016);
  for (const s of [-1, 1]) {
    box(frame, amber, 0.888 * s, 0.079, -0.5, 0.086, 0.19, 1);
    box(frame, cyan, 0.888 * s, 0.179, -0.5, 0.069, 0.026, 1);
    for (let i = 0; i < 3; i++) box(frame, white, 0.828 * s, 0.023, -0.2 - 0.316 * i, 0.051, 0.021, 0.199);
  }
  batchFittings(frame);
  return {
    ramp,
    place(t: ReturnType<typeof crossing>) {
      ramp.visible = t.ramp > 0.01;
      if (!ramp.visible) return;
      const h = 0.481 + t.y - 2.93 * Math.sin(t.roll);
      const z = berthZ - 2.93;
      const out = z - 175.69;
      ramp.position.set(0, h, z);
      ramp.rotation.x = -Math.atan2(h - 0.029, out) * t.ramp;
      frame.scale.z = t.ramp * Math.hypot(h - 0.029, out);
    },
  };
}

function ease(t: number) {
  const v = clamp(t, 0, 1);
  return v * v * (3 - 2 * v);
}

export class River {
  group = new T.Group();
  bus = waterBus();
  private eye = new T.Vector3();
  private look = new T.Quaternion();
  private frame = new T.Euler(0, 0, 0, 'YXZ');
  bridge = boardingBridge();
  pad = new ExitBeacon(ferry);
  jets = riverJets(this.group);
  ocean: T.ShaderMaterial;
  arrows = deckLights();
  consoles = dockConsole();
  tickets: ReturnType<typeof ticketConsoles>;
  constructor(scene: T.Scene) {
    this.tickets = ticketConsoles(scene);
    const g = this.group;
    g.position.y = waterline + riverDatum;
    scene.add(g);
    g.add(this.bus.boat, this.bridge.ramp, this.arrows.lights, this.consoles.stand);
    const sea = shoreline(g);
    this.ocean = sea;
    // Limit depth compression to distant faces. A single river-wide quad
    // interpolates the far clip adjustment right across the player and dock.
    const water = new T.Mesh(new T.PlaneGeometry(840, 321, 28, 12), sea);
    water.position.set(20, surface - g.position.y, 129.5);
    water.rotation.x = -pi / 2;
    g.add(water);
    box(g, iron, 0, -0.48, 152.83, 304, 0.96, 0.49);
    const boards = new T.MeshStandardMaterial({ map: texture('wood_table_001_diff_1k.jpg'), color: '#fce7d5', roughness: 0.6 });
    boards.map!.repeat.set(9, 3);
    box(g, boards, 0, -0.31, 170.5, 48, 0.62, 11);
    for (const side of [-1, 1]) box(g, boards, side * 16, -0.31, 159, 8, 0.62, 12.08);
    for (let i = 0; i < 27; i++) box(g, iron, 0, 0.004, 165.25 + i * 0.409, 47.94, 0.009, 0.024);
    for (let i = 0; i < 16; i++) {
      for (const s of [-1, 1]) box(g, iron, s * 16, 0.004, 153.16 + i * 0.733, 7.96, 0.009, 0.024);
    }
    for (let i = 0; i < 18; i++) {
      const x = i * 17 - 143;
      box(g, iron, x, 2.36, 151, 0.12, 4.72, 0.12);
      box(g, warm, x, 4.47, 151, 0.32, 0.84, 0.32);
      box(g, iron, x, 4.91, 151, 0.43, 0.09, 0.43);
      blob(g, '#ffad50', 7, 6, 0.44, true).position.set(x, 0.047, 151);
    }
    for (const p of piers) {
      blob(g, '#46ffd5', 3.34, 3.75, 0.42, true).position.set(offset(p.x), 0.047, p.z);
    }
    this.pad.position.set(0, 0.07, ferry.z);
    g.add(this.pad);
    batchFittings(g);
  }
  // The pilot and visitor share the hull transform. Keep the horizon
  // stable while looking out and allow the usual drag/mouse look.
  visit(g: Game, cam: T.Camera) {
    const trip = g.deckVisit;
    if (!trip) return false;
    const t = g.time - trip.since;
    const pose = excursion(g.time, t);
    // Glide above the player's shoulder, then step onto the centre of the
    // ramp. The boarding area is wider than the gangway and can face inland.
    const join = ease((t - 0.14) / 1.03);
    const centre = ease((t - 0.43) / 0.96);
    if (centre < 1) {
      this.eye.set(g.player.x, this.group.position.y + 2.21, g.player.z);
      cam.position.lerp(this.eye, ease(t / 0.56));
    }
    const walk = ease((t - 0.66) / 3.23);
    const z = 6.12 - walk * 7.734;
    const over = ease((5.34 - z) / 2.41);
    const bob = g.save.cameraMotion ? Math.sin(t * 14) * Math.sin(walk * pi) * 0.022 : 0;
    this.frame.set(pose.roll, pose.yaw, pose.pitch, 'YXZ');
    const lean = ease((walk - 0.65) / 0.35);
    this.eye.set(0, 1.573 + 0.456 * over - 0.191 * lean + bob, z).applyEuler(this.frame);
    this.eye.x += pose.x;
    this.eye.z += pose.z;
    this.eye.y += this.group.position.y + pose.y * over;
    this.look.setFromEuler(this.frame.set(-0.176 * (1 - walk) - 0.029, pose.yaw, 0, 'YXZ'));
    if (join < 1) cam.rotation.set(-trip.pitch - 0.055, -trip.yaw, 0, 'YXZ');
    cam.position.lerp(this.eye, centre);
    // Apply free look separately so a touch pan cannot flip a half-turn.
    cam.quaternion.slerp(this.look, join);
    cam.rotation.y -= g.yaw - trip.yaw;
    cam.rotation.x -= g.pitch;
    return t >= 0.56 || Math.hypot(cam.position.x - g.player.x, cam.position.z - g.player.z) < 0.51;
  }
  update(g: Game, mark: (p: Point, y: number, text: string, cls: string) => void) {
    this.tickets(g);
    this.group.visible = g.mode !== 'title' && (g.player.z > 21 || g.player.x > 124);
    if (!this.group.visible) return;
    const f = g.boat;
    const t = g.time;
    this.jets(t, detail(g.save.quality), g.player.z > 39 || (g.player.x > 134 && g.player.z > 21));
    const preview = g.roaming && g.previewArrival !== null ? Math.max(0, g.previewArrival - t) : undefined;
    const arrival = f.called ? f.arrival : preview;
    const location = g.deckVisit ? excursion(t, t - g.deckVisit.since) : crossing(t, arrival);
    this.consoles.update(arrival);
    this.arrows.update(t, arrival);
    this.bus.place(location);
    this.bridge.place(location);
    const radius = f.boarding ? boardingRadius : callRadius;
    this.pad.visible = !g.roaming && f.called && f.arrival <= 0;
    if (this.pad.visible) {
      const progress = f.boarding ? clamp(1 - f.hold / g.holdSeconds, 0, 1) : -1;
      this.pad.updateDock(radius, 175.96 - ferry.z, t, progress, f.boarding && range(g.player, ferry) > radius - 0.54);
    }
    this.ocean.uniforms.t.value = t;
    this.ocean.uniforms.ship.value.set(location.x, location.z, Math.cos(location.yaw), -Math.sin(location.yaw));
    this.ocean.uniforms.thrust.value = Math.min(1, location.speed * 0.17);
    this.ocean.uniforms.haze.value = g.weather === 2 ? 1 : g.weather === 1 ? 0.45 : 0;
    this.ocean.uniforms.storm.value = g.weather === 1 ? 1.42 : 0.89;
    if (!g.roaming && g.player.z > 125 && !f.boarding && !onDeck(g) && g.extractAt < 0) mark(
        ferry,
        2.94,
        f.called ? (f.arrival > 0 ? `靠岸\u3000${Math.ceil(f.arrival)}s` : '水上巴士 · 已靠岸') : '客运码头',
        'gate',
      );
  }
}
