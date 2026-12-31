import { compact, detail, pixelRatio, touch } from './mobile-profile';
import { prepareTextures } from './prepare-textures';
import { signature } from './loadout';
import { displayWeapon } from './weapon';
import { signatureFx, thunderFx, stepFlashes, type Flash } from './signature-fx';
import { fanLabel, fans } from './fans';
import { isBasement } from './river-ground';
import { altitude } from './relief';
import { ExitBeacon } from './exit-beacon';
import * as T from 'three';
import { landingPoint } from './jump';
import { barAt } from './octave';
import { capBelow, impactY } from './desktop';
import { plungeReach } from './plunge';
import { armament, mascot } from './crew';
import { downed } from './capture';
import { framing } from './counter';
import { FollowCamera } from './camera';
import { Trail } from './trail';
import { Lines } from './lines';
import { Bikes } from './scooter';
import { Works } from './machinery';
import { Bedroom } from './dream-view';
import { River } from './river';
import { passage } from './voyage';
import { Night } from './night';
import { moves } from './combat';
import { posts, installed } from './network';
import { Drone } from './drone';
import { arts } from './arts';
import { appearance, wildlife } from './wildlife';
import { FieldView } from './field-view';
import { Danger } from './effects';
import { Sparks } from './sparks';
import { Game, Actor, actor, title, weapons } from './game';
import { gilded, gloss } from './finds';
import { city } from './city';
import { basic, box, std, blob, sign } from './materials';
import { DispatchView } from './dispatch-view';
import { OutingView } from './outing-view';
import { Puppet } from './actors';
import { strikeContacts } from './strike-pose';
import { chest, lootTint as color } from './equipment';
import { Point, visible, range, stores, vault, circuits } from './world';

const pi = Math.PI;
const vec = new T.Vector3();
const matrix = new T.Matrix4();
const screen = new T.Frustum();
const sphere = new T.Sphere();
const mint = '#72ffe0';
function ring(scene: T.Object3D, r: number, c: string, alpha = 0.9, inner = 0.96) {
  const m = new T.Mesh(
    new T.RingGeometry(r * inner, r, 60),
    new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, transparent: true, opacity: alpha, depthWrite: false }),
  );
  m.rotation.x = -pi / 2;
  scene.add(m);
  return m;
}
function objectiveMesh(bank: boolean) {
  const m = std('#354351');
  const rim = std('#627887');
  const on = basic('#ffcf5e');
  const g = new T.Group();
  const w = bank ? 1.58 : 0.81;
  const h = bank ? 1.15 : 1.46;
  box(g, m, 0, h / 2, 0, w, h, 0.61);
  for (const i of [-1, 1]) {
    box(g, rim, w * 0.45 * i, h / 2, 0, 0.09, h + 0.07, 0.68);
    box(g, on, 0, h * 0.82, i * 0.32, w * 0.63, 0.091, 0.028);
    if (bank) {
      const wheel = new T.Mesh(new T.TorusGeometry(0.19, 0.033, 10, 26), rim);
      wheel.position.set(0, 0.48, 0.36 * i);
      g.add(wheel);
      box(g, on, 0, 0.48, 0.351 * i, 0.392, 0.034, 0.028);
    } else box(g, rim, 0, 0.74, 0.35 * i, 0.39, 0.37, 0.061);
  }
  ring(g, bank ? 2.57 : 2.14, '#ffce5e', 0.7).position.y = 0.052;
  blob(g, '#ffca66', 4, 4, 0.53, true).position.y = 0.041;
  return g;
}
function postBoxes(scene: T.Scene) {
  const teal = std('#20555b');
  const silver = std('#a8bdc4');
  const edge = basic('#59eece');
  const board = basic('#ffffff', sign('夜间寄存', '#b7ffeb', '#0d4248', 512, 128));
  return posts.map((q) => {
    const g = new T.Group();
    scene.add(g);
    g.visible = false;
    g.position.set(q.x - Math.sin(q.rot) * 1.45, 0, q.z - Math.cos(q.rot) * 1.45);
    g.rotation.y = q.rot;
    box(g, teal, 0, 1, 0, 2.12, 2, 0.62);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const x = i * 0.68 - 0.68;
        const y = j * 0.53 + 0.323;
        box(g, silver, x, y, 0.312, 0.653, 0.51, 0.022);
        box(g, teal, x + 0.235, y, 0.333, 0.06, 0.13, 0.026);
        box(g, edge, x + 0.23, y + 0.097, 0.352, 0.032, 0.032, 0.016);
      }
    box(g, board, 0, 1.817, 0.328, 1.57, 0.301, 0.03);
    box(g, edge, 0, 2.04, 0.09, 2.26, 0.048, 0.83);
    ring(g, 1.53, '#6fffc8', 0.55).position.set(0, 0.043, 1.38);
    return g;
  });
}
export class View {
  renderer = new T.WebGLRenderer({ antialias: !compact, powerPreference: compact ? 'default' : 'high-performance' });
  room?: Bedroom;
  scene = new T.Scene();
  stage = this.scene;
  camera = new T.PerspectiveCamera(63, 1, 0.045, 230);
  private follow = new FollowCamera();
  works = new Works(this.scene);
  cabinets = postBoxes(this.scene);
  drone = new Drone(this.scene);
  private street!: Awaited<ReturnType<typeof city>>;
  fleet = new DispatchView(this.scene);
  outing = new OutingView(this.scene);
  concealed = 0;
  landing = ring(this.scene, 1, '#fffbd0', 0.93, 0.895);
  landingCore = ring(this.scene, 0.39, '#172531', 0.93, 0.77);
  arena = ring(this.scene, 7.65, '#ffcc73');
  trail = new Trail(this.scene);
  trailPoints: Point[] = [];
  lines = new Lines(this.scene);
  bikes = new Bikes(this.scene);
  river = new River(this.scene);
  night = new Night(this.scene, this.renderer);
  safe = objectiveMesh(true);
  fuse = objectiveMesh(false);
  warning = ring(this.scene, 6, '#ff6e3a');

  bodies: Puppet[] = [];
  danger: Danger[] = [];
  sparks = new Sparks(this.scene);
  positions: { x: number; y: number; width: number }[] = [];
  boxes: T.Group[] = [];
  gates: ExitBeacon[] = [];
  last: Actor | undefined;
  marks = document.getElementById('marks')!;
  labels: HTMLElement[] = [];
  count = 0;
  echo?: Puppet;
  helper?: Actor;
  halo = ring(this.scene, 1.3, '#7efffb');
  shield = ring(this.scene, 1.15, '#c3fff5');
  blasts: FieldView[] = [];
  effects: Flash[] = [];
  floats: { p: Point; t: string; c: string; age: number; key: boolean; perk: boolean }[] = [];
  aim = new T.Vector3();
  constructor(public game: Game) {
    this.scene.add(this.safe, this.fuse);
    this.warning.visible = false;
    this.fuse.visible = this.warning.visible;
    this.safe.visible = this.fuse.visible;
    document.body.prepend(this.renderer.domElement);
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }
  async buildStreet() {
    this.street = await city(this.scene);
  }
  resize() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const q = this.game.save.quality;
    this.renderer.setPixelRatio(pixelRatio(w, h, q));
    this.renderer.setSize(w, h);
    this.night.size(this.renderer.domElement.width, this.renderer.domElement.height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
  primeDream() {
    this.room ??= new Bedroom();
    return this.night.prime(this.camera, this.game, this.room.scene);
  }
  reset() {
    for (const b of this.bodies) b?.dispose();
    this.bodies = [];
    for (const d of this.danger) d?.dispose();
    this.danger = [];
    this.sparks.queue = [];
    for (const m of this.boxes) m.removeFromParent();
    for (const m of this.gates) {
      m.removeFromParent();
      m.material.dispose();
    }
    this.effects = stepFlashes(this.effects, Infinity);
    const g = this.game;
    this.last = g.player;
    if (g.dream && !this.room) this.room = new Bedroom();
    this.stage = g.dream ? this.room!.scene : this.scene;
    this.stage.add(this.sparks.mesh, this.landing, this.landingCore);
    this.blasts.forEach((b) => this.stage.add(b.mesh));
    this.boxes = g.loot.map((l) => {
      const m = new T.Group();
      m.add(chest(l.kind, gilded(l.find)));
      m.userData.find = l.find;
      m.position.set(l.x, l.y, l.z);
      this.stage.add(m);
      return m;
    });
    this.gates = g.doors.map((l) => {
      const m = new ExitBeacon(l);
      this.stage.add(m);
      return m;
    });
    this.floats = [];
    if (this.echo) {
      this.echo.dispose();
      this.echo = undefined;
      this.helper = undefined;
    }
  }
  backup(dt: number) {
    const { help: h, player: p, time } = this.game;
    this.shield.visible = h.protect > 0;
    this.shield.position.set(p.x, p.y + 0.08 + 0.07 * Math.cos(time * 7), p.z);
    if (!h.cast || h.left <= 0 || this.game.called.includes(h.cast)) return;
    if (!this.echo || !this.helper) {
      const e = new Puppet(this.scene, h.cast);
      this.echo = e;
      this.helper = actor(h.cast, h.pos, -2);
      e.yaw = h.facing;
      for (const m of e.mats) {
        m.transparent = true;
        m.color.setHex(0x84f9ff);
        m.depthWrite = false;
      }
    }
    const a = this.helper;
    const e = this.echo;
    Object.assign(a, h.pos);
    a.yaw = h.facing;
    const casting = h.left > 6;
    a.act = casting ? 'heavy' : h.swing > 0 ? 'light' : 'idle';
    a.pace = h.pace;
    a.walk = h.walk;
    a.weapon = armament(h.cast);
    a.duration = casting ? 1.84 : 0.56;
    a.elapsed = casting ? 7.84 - h.left : 0.56 - h.swing;
    e.update(a, time, dt);
    const fade = Math.min(1, h.left * 3.8, (7.84 - h.left) * 8);
    e.arm.visible = e.arm.visible && fade > 0.45;
    e.offhand.visible = e.offhand.visible && fade > 0.45;
    for (const m of e.mats) {
      m.emissive.setHex(0x164245);
      m.opacity = 0.76 * fade;
    }
    this.halo.visible = true;
    this.halo.position.set(h.pos.x, h.pos.y + 0.04, h.pos.z);
    this.halo.scale.setScalar(
      casting && h.cast === 'sui' ? Math.min(6, a.elapsed * 12) : 0.68 + 0.1 * Math.sin(time * 8),
    );
    this.halo.material.opacity = fade * 0.85;
  }
  hideLast(el: HTMLElement) {
    el.hidden = true;
    this.count--;
  }
  mark(p: Point, h: number, html: string, cls = '') {
    vec.set(p.x, altitude(p) + h, p.z).project(this.camera);
    if (vec.z > 1 || vec.z < 0 || Math.abs(vec.x) > 1.04 || Math.abs(vec.y) > 1.04) return;
    let el = this.labels[this.count];
    if (!el) {
      el = document.createElement('div');
      this.marks.appendChild(el);
      this.labels.push(el);
    }
    this.count++;
    if (el.hidden) el.hidden = false;
    if (el.dataset.html !== html) {
      const label = touch && html.startsWith('H · ') ? `搭乘 · ${html.slice(4)}` : html;
      el.innerHTML = label;
      el.dataset.html = html;
      el.dataset.span = String(label.replace(/<[^>]+>/g, '').replace(/[\u0100-\uffff]/g, '**').length);
    }
    const w = window.innerWidth;
    const hpx = window.innerHeight;
    let x = Math.round(((vec.x + 1) * w) / 2);
    let y = Math.round(((1 - vec.y) * hpx) / 2);
    // Leave the jump arc and the player's head visible above a centred landing ring.
    if (cls === 'goal keyAim') {
      if (Math.abs(x - w * 0.5) < Math.min(145, hpx * 0.215) && y > hpx * 0.245 && y < hpx * 0.948) {
        x = Math.round(w * 0.5 + Math.min(w * 0.27, Math.max(132, hpx * 0.225)));
        cls += ' aside';
      }
      x = Math.max(72, Math.min(w - 72, x));
      y = Math.max(83, Math.min(hpx * 0.885, y));
    }
    if (cls === 'float cue') {
      x = Math.round(Math.max(68, Math.min(w - 68, x - Math.max(88, hpx * 0.135))));
      y = Math.max(110, Math.min(hpx * 0.84, y));
    }
    if (cls === 'float perk') x += x > w * 0.76 ? -96 : 96;
    const enemy = cls.includes('enemy');
    const falling = cls.startsWith('fallen');
    const roomTag = cls === 'station' || cls.startsWith('resident');
    const worldTag = roomTag || cls === 'goal' || cls === 'gate' || cls === 'shop';
    if (enemy || falling || worldTag || cls.startsWith('float')) {
      const width = Math.max(enemy ? 92 : 64, Number(el.dataset.span) * (cls === 'float' ? 11 : 7.2) + 16);
      x = Math.max(width / 2 + 2, Math.min(w - width / 2 - 2, x));
      const center = Math.abs(x - w * 0.5) < Math.min(w * 0.25, 236) + width * 0.5;
      const edge = x < 210 + width * 0.5 || x > w - 173 - width * 0.5;
      const top = roomTag ? (edge ? 87 : 38) : Math.ceil(edge ? hpx * 0.05 + 147 : center ? hpx * 0.05 + 54 : 36);
      const overlap = (at: number) => this.positions.some((q) => Math.abs(q.y - at) < 33 && Math.abs(q.x - x) < (width + q.width) * 0.5 + 4);
      // Reserve the navigation strip; never put a second line behind it.
      if (worldTag && (y < top - 22 || y > hpx * 0.89)) return this.hideLast(el);
      y = Math.max(top, Math.min(hpx * 0.91, y));
      const initial = y;
      for (let k = 1; k <= 6 && overlap(y); k++) {
        const up = initial - 34 * k;
        y = up >= top ? up : initial + 34 * (k - Math.floor((initial - top) / 34));
      }
      if ((worldTag && (Math.abs(y - initial) > 73 || overlap(y))) || y > hpx * 0.97) return this.hideLast(el);
      this.positions.push({ x, y, width });
    }
    if (el.className !== cls) el.className = cls;
    el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  }
  events(dt: number) {
    const g = this.game;
    this.effects = stepFlashes(this.effects, dt);
    for (const e of g.events.splice(0)) {
      if (range(g.player, e.p) > 32) continue;
      const blade = e.type === 'plunge' ? strikeContacts(this.bodies[0]) : undefined;
      if (blade) for (const edge of blade) edge.y += impactY(e.p) - e.p.y;
      this.sparks.spawn(e, blade);
      if (e.type === 'thunder') thunderFx(this.stage, this.effects, e.p, g.yaw);
      if (e.type === 'jackpot') {
        for (const i of [0, 1]) {
          const m = ring(this.stage, 0.91 + i * 0.23, i ? '#fff4ca' : e.color, 1, i ? 0.982 : 0.935);
          m.position.set(e.p.x, e.p.y + 0.09 + 0.13 * i, e.p.z);
          this.effects.push({ m, age: 0, duration: 0.51 - i * 0.14 });
        }
      }
      if (e.text) this.floats.push({
          p: e.p,
          t: e.text,
          c: e.color,
          age: 0,
          perk: e.type === 'thunder' || e.type === 'trait',
          key: e.type === 'keyglow' || e.type === 'keycap',
        });
      if (e.type === 'plunge') {
        for (let i = 0; i < 3; i++) {
          const r = plungeReach(g.player) * (1 - i * 0.23);
          const mesh = new T.Mesh(
            new T.RingGeometry(r - (i === 1 ? 0.115 : 0.047), r, 72),
            new T.MeshBasicMaterial({
              color: i === 1 ? '#ffdf8e' : e.color,
              transparent: true,
              side: T.DoubleSide,
              depthWrite: false,
              blending: T.AdditiveBlending,
            }),
          );
          mesh.position.set(e.p.x, impactY(e.p) + i * 0.027, e.p.z);
          mesh.rotation.x = -pi / 2;
          this.stage.add(mesh);
          this.effects.push({ m: mesh, age: 0, duration: 0.29 - i * 0.037 });
        }
        continue;
      }
      if (e.type === 'counter') {
        for (let i = 0; i < 5; i++) {
          const r = (i < 2 ? 1.93 : 1.27) + i * 0.07;
          const mesh = new T.Mesh(
            new T.RingGeometry(r - (i === 0 ? 0.14 : 0.047), r, 68, 1, -0.52, 4.16),
            new T.MeshBasicMaterial({
              color: i % 2 ? '#ff950d' : '#ffe1a6',
              transparent: true,
              depthWrite: false,
              side: T.DoubleSide,
              blending: T.AdditiveBlending,
            }),
          );
          mesh.position.set(e.p.x, e.p.y + 0.83, e.p.z);
          mesh.rotation.set(0.18 + i * 0.54, -g.counter.heading, 0.8 + i * 1.07, 'YXZ');
          this.stage.add(mesh);
          this.effects.push({ m: mesh, age: 0, duration: 0.22 + i * 0.039 });
        }
        continue;
      }
      if (e.type === 'lime' || e.type === 'carrot' || e.type === 'clock' || e.type === 'tide' || e.type === 'petal') {
        const radius = e.radius ?? 1.7;
        const h = e.type === 'lime' ? 0.43 : e.type === 'carrot' ? 0.96 : e.type === 'tide' ? 1.14 : e.type === 'clock' ? 0.52 : 2.04;
        const m = new T.Mesh(new T.CylinderGeometry(radius * 0.92, radius, h, 48, 1, true), new T.MeshBasicMaterial({ color: e.color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
        m.position.set(e.p.x, e.p.y + h * 0.5, e.p.z);
        m.userData.onSlope = true;
        this.stage.add(m);
        this.effects.push({ m, age: 0, duration: 0.23 });
        continue;
      }
      if (e.type === 'burst') {
        const m = new T.Mesh(
          new T.CylinderGeometry(0.6, 2.14, 4.33, 19, 1, true),
          new T.MeshBasicMaterial({
            color: '#ff4420',
            side: T.DoubleSide,
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
          }),
        );
        m.position.set(e.p.x, e.p.y + 2, e.p.z);
        this.stage.add(m);
        this.effects.push({ m, age: 0, duration: 0.34 });
        continue;
      }
      if (e.type === 'art') {
        const kind = e.weapon || 0;
        if (signature(kind)) {
          signatureFx(this.stage, this.effects, kind, e.beat ?? 0, e.p, e.yaw ?? 0);
          continue;
        }
        const art = arts[kind];
        const yaw = e.yaw || 0;
        for (let i = 0; i < 3; i++) {
          const r = art.reach * (1 - i * 0.13);
          const width = 0.024 + i * 0.024;
          const m = new T.Mesh(
            new T.RingGeometry(r * (1 - width), r, 72, 1, pi / 2 - art.arc, art.arc * 2),
            new T.MeshBasicMaterial({
              color: i === 0 ? '#fafbff' : art.color,
              side: T.DoubleSide,
              transparent: true,
              depthWrite: false,
              blending: T.AdditiveBlending,
            }),
          );
          m.position.set(e.p.x, e.p.y + (kind === 4 ? 0.12 + i * 0.072 : 0.89 + i * 0.064), e.p.z);
          m.rotation.set(-pi / 2 + (kind === 4 ? 0 : 0.062), -yaw, kind === 4 ? 0 : (i - 1) * 0.137, 'YXZ');
          this.stage.add(m);
          this.effects.push({ m, age: 0, duration: 0.23 + 0.048 * i });
        }
        continue;
      }
      const swing = e.type === 'slash' || e.type === 'heavy';
      if (!swing && e.type !== 'parry' && e.type !== 'hit') continue;
      const a =
        g.actors.find((b) => b.x === e.p.x && b.z === e.p.z) ??
        g.actors.slice().sort((l, r) => range(l, e.p) - range(r, e.p))[0];
      const cue = swing && a.fan ? moves[a.tech] : null;
      const c = cue ? e.color : swing && signature(a.weapon) ? arts[a.weapon].color : e.type === 'parry' ? mint : a === g.player ? '#c3f8ff' : '#ff8e53';
      const r = cue?.reach || (swing ? (a.boss ? 3.85 : 2.2) : 0.6);
      const arc = cue?.arc || (swing ? 1.2 : pi);
      const m = new T.Mesh(
        new T.RingGeometry(r * 0.82, r, 44, 1, pi / 2 - arc, arc * 2),
        new T.MeshBasicMaterial({
          color: c,
          side: T.DoubleSide,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      m.position.set(e.p.x, e.p.y + (cue ? 0.75 : 1.1), e.p.z);
      m.rotation.set(swing ? -pi / 2 + 0.15 : 0, swing ? -(e.yaw ?? a.yaw) : -g.yaw, g.mob.lean * 0.134, 'YXZ');
      this.stage.add(m);
      this.effects.push({ m, age: 0, duration: swing ? 0.2 : 0.14 });
    }
    this.sparks.step(dt);
    this.floats = this.floats.filter((f) => {
      f.age += dt;
      this.mark(f.p, 1.85 + f.age * 1.35, `<b style="color:${f.c}">${f.t}</b>`, f.key ? 'float cue' : f.perk ? 'float perk' : 'float');
      return f.age < 0.65;
    });
  }
  private arrange(dt: number) {
    const g = this.game;
    const p = g.player;
    const cam = this.camera;
    if (this.last !== p) this.reset();
    this.count = 0;
    this.positions = [];
    for (const d of this.danger) if (d) d.root.visible = false;
    this.warning.visible = false;
    this.fuse.visible = this.warning.visible;
    this.safe.visible = this.fuse.visible;
    this.blasts.forEach((b) => {
      b.mesh.visible = false;
    });
    this.halo.visible = false;
    this.shield.visible = this.halo.visible;
    if (this.echo) {
      this.echo.shadow.visible = false;
      this.echo.root.visible = this.echo.shadow.visible;
    }
    this.arena.visible = !!g.practice && !g.practice.site && g.mode === 'raid';
    this.arena.position.set(0, 0.045, 41);
    this.drone.root.visible = false;
    this.cabinets.forEach((c) => {
      c.visible = false;
    });
    this.trail.update(g, this.trailPoints);
    const aim = g.save.arrows && g.mode === 'raid' ? landingPoint(g) : null;
    this.landing.visible = !!aim;
    this.landingCore.visible = !!aim;
    if (aim) {
      const attack = p.act === 'plunge';
      const onKey = g.dream && (capBelow(aim) >= 0 || barAt(aim) >= 0);
      this.landing.position.set(aim.x, impactY(aim), aim.z);
      this.landingCore.position.copy(this.landing.position);
      this.landingCore.position.y -= 0.006;
      this.landingCore.material.color.set(attack ? '#f4fbff' : '#0b1829');
      this.landingCore.scale.setScalar(attack ? 1 : 1.24);
      this.landing.material.color.set(onKey ? '#17e7b7' : attack ? '#ffcf53' : '#fff9d3');
      this.landing.material.opacity = attack ? 0.82 : 0.94;
      this.landing.scale.setScalar(attack ? plungeReach({ ...p, y: aim.y }) : 0.45);
    }
    const shot = framing(g);
    const wide =
      63 -
      (shot?.amount || 0) * 6.5 +
      (g.save.cameraMotion && p.riding && g.mode === 'raid' ? Math.max(0, g.mob.speed - 8) * 0.61 : 0);
    if (Math.abs(wide - cam.fov) > 0.05) {
      cam.fov += (wide - cam.fov) * Math.min(1, dt * 9);
      cam.updateProjectionMatrix();
    }
    if (g.mode === 'title') {
      this.bodies.forEach((b) => {
        b.root.visible = false;
        b.shadow.visible = false;
      });
      this.boxes.forEach((b) => {
        b.visible = false;
      });
      this.gates.forEach((b) => {
        b.visible = false;
      });
      this.bikes.models.forEach((b) => {
        b.visible = false;
      });
      this.lines.trolley.visible = false;
      this.lines.spans.visible = true;
      this.bikes.lamp.intensity = 0;
      this.bikes.beam.visible = false;
      const t = performance.now() * 0.0001;
      cam.position.set(3 + Math.sin(t) * 2, 2.2, 16);
      cam.lookAt(-1, 3, -6);
    } else {
      const { position, yaw, up, body } = this.follow.frame(g, dt, shot);
      cam.position.set(position.x, altitude(position), position.z);
      cam.rotation.set(
        -up - 0.055 + (g.save.cameraMotion ? (Math.random() - 0.5) * g.shake * 0.35 : 0),
        -yaw,
        shot?.roll ?? (g.save.cameraMotion ? g.mob.lean * 0.134 : 0),
        'YXZ',
      );
      const firstPerson = this.river.visit(g, cam);
      this.fleet.watch(this, cam);
      cam.updateMatrixWorld();
      screen.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      this.gates.forEach((beacon, i) => beacon.update(g, i));
      const choice = downed(g).down;
      g.actors.forEach((a, i) => {
        let b = this.bodies[i];
        const r = range(a, p);
        sphere.center.set(a.x, altitude(a) + 1, a.z);
        sphere.radius = a.boss || a.wild === 'xingsha' ? 5.4 : 3.25;
        if (r > 54 || a.act === 'out' || (r > 9 && !screen.intersectsSphere(sphere))) {
          if (b) {
            b.shadow.visible = false;
            b.root.visible = b.shadow.visible;
          }
          return;
        }
        if (!b) {
          b = new Puppet(this.stage, appearance(a), a.boss, g.save.painter, a.wild, a.fan);
          if (g.dream) b.root.traverse((o) => {
              if (o instanceof T.Mesh) {
                o.castShadow = true;
                o.receiveShadow = true;
              }
            });
          b.yaw = a.yaw;
          this.bodies[i] = b;
        }
        if (r < 16 && !this.danger[i]) this.danger[i] = new Danger(this.stage);
        if (i === 0) b.dress?.(g.save.guise, g.save.jacket, g.save.body, g.save.suit, g.save.shirt);
        if (i === 0 && b.bag) b.bag.visible = g.save.showPack && (!g.captive || g.carryStyle === 'cradle');
        if (i === 0 && g.outing.role) b.carry(g.outing.bond === 'carry' ? g.outing.role : null, 'cradle');
        else if (i === 0) b.carry(g.captive, g.carryStyle, g.secondRecovery?.role);
        else b.carry(a.cargo >= 0 ? g.actors[a.cargo].role : null);
        if (a.machine) {
          b.shadow.visible = false;
          b.root.visible = b.shadow.visible;
        } else {
          if (i === 0 && g.dream && barAt(a) >= 0 && !a.jumping) b.groove = 1.5;
          b.update(a, g.time, dt);
          this.fleet.enter(this, a, b);
        }
        if (i === 0) {
          b.root.visible = body && !firstPerson;
          if (firstPerson) b.shadow.visible = false;
          b.root.rotation.z = p.riding ? g.mob.lean : 0;
          if (b.star) b.star.visible = g.save.dreams > 0;
          return;
        }
        if (r > 24 || !visible(p, a)) return;
        if (a.ally) {
          if (g.finale.joined.length > 8 && r > 10 && a.hp > a.max * 0.42) return;
          this.mark(a, mascot(a.role) ? 1.04 : 2.12, `<b style="color:#96ffdc">◆ ${title(a)}</b><i><u style="background:#63eab5;width:${(100 * a.hp) / a.max}%"></u></i>`, 'enemy');
          return;
        }
        const danger = a.act === 'light' || a.act === 'heavy';
        const down = a.act === 'down';
        if (down && !g.practice) {
          const picked = choice === a;
          this.mark(
            a,
            mascot(a.role) ? (picked ? 0.95 : 0.76) : picked ? 1.54 : 1.25,
            `${picked ? '▼ ' : ''}${title(a)}\u3000${Math.ceil(a.down)}s`,
            picked ? 'fallen chosen' : 'fallen',
          );
          return;
        }
        const move = moves[a.tech];
        const warn = danger && !a.landed;
        if (warn && move.reach > 0 && r < 15) this.danger[i].update(a);
        const tag = down
          ? '本轮结束'
          : warn
            ? (move.red ? '避 · ' : move.wind - a.elapsed < 0.25 ? '弹 · ' : '') + move.label
            : a.stun > 0
              ? '破势'
              : a.fan === 'pup' && !g.practice
                ? `◆ ${a.bag} 矿`
              : a.cargo >= 0
                ? '押送'
                : a.deal > 0
                  ? '撤离'
                  : a.act === 'heal'
                    ? '治疗'
                    : a.heard > 0
                      ? '？'
                      : '';
        this.mark(
          a,
          a.fan ? fanLabel(a) : a.wild ? wildlife[a.wild].height + 0.47 : a.boss ? 3.8 : down ? 1.2 : a.role === 'imp' ? 1.62 : 2.18,
          `${
            (i === g.lock ? '◇ ' : '') +
            (a.slow > 0 && !down ? '<b style="color:#82efff">❄ </b>' : '') +
            (g.hunt?.role === a.role ? '<b style="color:#ff91a8">◎ 追猎 </b>' : '') +
            (a.fan ? `<b style="color:${fans[a.fan].color}">${title(a)}</b>` : a.wild ? `<b style="color:${wildlife[a.wild].color}">✧ ${title(a)}</b>` : title(a)) +
            (tag ? `\u3000<strong>${tag}</strong>` : '')
          }<i><u style="width:${(100 * a.hp) / a.max}%"></u></i>${
            a.posture > 2 ? `<i class="poise"><u style="width:${Math.min(100, a.posture)}%"></u></i>` : ''
          }`,
          `enemy${a.boss ? ' boss' : ''}${warn && !move.red && move.wind - a.elapsed < 0.25 ? ' perfect' : ''}`,
        );
      });
      this.boxes.forEach((m, i) => {
        const l = g.loot[i];
        const r = range(l, p);
        m.visible = !l.taken && r < 42;
        if (!m.visible) return;
        if (l.kind === 2 && m.userData.find !== l.find) {
          // Each cached chest shares its two materials with other instances.
          // Swap the child only, preserving terrain placement on its parent.
          m.clear().add(chest(l.kind, gilded(l.find), !l.find));
          m.userData.find = l.find;
        }
        // Only a nearby case with a clear line of sight shows the actual model.
        // Leave the lid clear for hand-to-hand combat or when standing on it.
        const near = r < 14 && visible(p, l);
        const show = !!l.find && near && r < 9.5 && r > 1.25;
        if (show && !m.children[1]) m.add(displayWeapon(l.gun));
        const sample = m.children[1];
        if (sample) {
          sample.visible = show;
          if (show) {
            sample.position.y = 1.06 + 0.043 * Math.sin(g.time * 2.6);
            sample.rotation.set(0, pi / 2 - g.yaw + 0.29 * Math.sin(g.time * 1.28), 0.24, 'ZYX');
          }
        }
        if (!near) return;
        if (l.kind !== 2) this.mark(l, 1.02, `<b style="color:${color[l.kind]}">◇</b>`, 'gem');
        else if (r > 2.75 && (!l.returned || (l.find && r < 7))) {
          const icon = gilded(l.find) ? '✦✦' : '✦';
          const tag = r < 9.5 ? ` ${weapons[l.gun]}` : '';
          this.mark(l, show ? 1.56 : 1.03, `<b style="color:${gloss(l.find)}">${icon}${tag}</b>`, 'gem');
        }
      });
      if (g.dream) this.room!.update(
          g,
          dt,
          (q, h, t, c) => this.mark(q, h, t, c),
          aim ? capBelow(aim) : -1,
          aim ? barAt(aim) : -1,
        );
      else if (!g.practice && !g.deckVisit) {
        const station = circuits[g.power];
        this.safe.position.set(vault.x, vault.y, vault.z);
        this.fuse.position.set(station.x, station.y, station.z);
        this.safe.visible = !g.open;
        this.fuse.visible = !g.powered;
        this.warning.position.set(vault.x, vault.y + 0.05, vault.z);
        this.warning.visible = g.unlock > 0;
        const o = g.objective;
        if (o && g.unlock <= 0 && g.extractAt < 0 && !g.markedDoor && (!isBasement(p) || p.y >= -1) && range(o, p) < 48) this.mark(o, 2.24, `◆ ${o.name}\u3000${Math.round(range(o, p))} m`, 'goal');
        stores.forEach((s, i) => {
          if (!g.visited.includes(i) && Math.abs(p.y - s.y) < 2.22 && range(p, s) < 16 && visible(p, s)) this.mark(s, 1.69, `<b style="color:${s.color}">＋ ${s.name}</b>`, 'shop');
        });
        if (g.extractAt < 0 && !g.boat.boarding && g.unlock <= 0) {
          const here = g.doorHere;
          this.gates.forEach((m, i) => {
            const q = g.doors[i];
            if (m.visible && q !== here && (!isBasement(p) || p.y >= -1) && range(q, p) < 82) {
              const text = `${q.name}\u3000${Math.round(range(p, q))} m`;
              this.mark(q, 2.35, q === g.rushDoor ? `<b style="color:#ffd078">⇈ ${text}</b>` : `⇡ ${text}`, 'gate');
            }
          });
          for (const q of passage) if (range(q, p) < 22 && visible(q, p)) this.mark(q, 2.18, q.name, 'gate');
        }
      }
      g.bursts.forEach((w, i) => {
        if (range(w, p) > 39) return;
        this.blasts[i] ??= new FieldView(this.stage);
        this.blasts[i].update(w);
      });
      if (!g.dream && !g.practice && installed(g.save, 0)) this.cabinets.forEach((cab, i) => {
          const q = posts[i];
          cab.visible = !g.post.used.includes(i) && range(p, q) < 54;
          if (cab.visible && range(p, q) < 23 && visible(p, q)) this.mark(q, 2.33, `⇣ ${q.name}`, 'gate');
        });
      this.works.update(g, (pos, y, t, c) => this.mark(pos, y, t, c));
      this.backup(dt);
      this.lines.update(g, cam.position, (q, h, t, c) => this.mark(q, h, t, c));
      this.bikes.update(g, (q, h, t, c) => this.mark(q, h, t, c));
      this.drone.update(g, (q, h, t, c) => this.mark(q, h, t, c));
      this.fleet.render(this, dt);
      this.events(dt);
    }
    this.outing.render(this, dt);
    for (let i = this.count; i < this.labels.length; i++) this.labels[i].hidden = true;
    if (g.dream && g.mode !== 'title') return this.stage;
    this.concealed = this.street.strings(cam.position, g.mode === 'title' ? null : p);
    this.street.cull(cam.position, g.weather, !!g.outing.role, !!g.deckVisit);
    const rain = g.outing.role || g.finale.won || g.weather === 2 ? 0 : g.weather === 1 ? 1 : 0.38;
    this.street.ground(detail(g.save.quality), g.time, rain);
    this.street.ringDisplay(g, this.bodies[0]);
    this.street.fountain(cam.position, g.time, detail(g.save.quality));
    this.river.update(g, (q, y, t, c) => this.mark(q, y, t, c));
    return this.scene;
  }
  async prepareFrame(active: () => boolean) {
    const stage = this.arrange(0);
    // The initial street compile doesn't include skinned characters. Queue
    // their programs together instead of waiting for each first draw.
    await Promise.all([
      this.night.prime(this.camera, this.game, stage),
      prepareTextures(this.renderer, stage, this.camera, active),
    ]);
  }
  render(dt: number) {
    const stage = this.arrange(dt);
    if (stage === this.scene) {
      this.night.render(this.camera, this.game);
    } else {
      this.renderer.shadowMap.enabled = detail(this.game.save.quality) > 0;
      this.night.render(this.camera, this.game, stage);
      this.renderer.shadowMap.enabled = false;
    }
  }
}
