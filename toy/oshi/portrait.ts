import * as T from 'three';
import type { Game } from './game';
import { Actor, actor, clock, Role } from './entity';
import { mascot } from './crew';
import { Puppet } from './actors';
import { basic, box, gradient, paint, std, texture } from './materials';
import { point, random } from './world';
import { summaryOf } from './arrival';

// Measure each idle costume once. A radius about the actual yaw axis includes
// off-centre accessories and tails as the player spins the pair.
function footprint(puppet: Puppet, body: Actor) {
  body.yaw = puppet.yaw;
  puppet.update(body, 0, 0);
  puppet.root.updateMatrixWorld(true);
  const vertex = new T.Vector3();
  let max = 0;
  puppet.body.traverse((mesh) => {
    if (!(mesh instanceof T.Mesh)) return;
    const n = mesh.geometry.getAttribute('position').count;
    for (let i = 0; i < n; i++) {
      mesh.getVertexPosition(i, vertex).applyMatrix4(mesh.matrixWorld);
      max = Math.max(max, vertex.x ** 2 + vertex.z ** 2);
    }
  });
  return Math.sqrt(max) + 0.035;
}

// The river is the same panorama seen from apartment 1207. Put the guest on a real
// terrace, in front of the skyline, so that light and the pose survive rotation.
export class Portrait {
  scene = new T.Scene();
  cam = new T.PerspectiveCamera(29, 1, 0.025, 40);
  figure?: Puppet;
  body?: Actor;
  companion?: Puppet;
  partner?: Actor;
  span = 0;
  deck = new T.Group();
  rim = new T.DirectionalLight('#ffba7c', 3.1);
  facing = 0;
  motion = 0;
  time = 0;
  sparks = new Float32Array(192 * 3);
  points = new T.BufferGeometry();
  river = texture('river.png');
  blurred?: T.CanvasTexture;
  constructor(public g: Game) {
    this.scene.background = new T.Color('#0c2836');
    const soft = new T.HemisphereLight('#ecfaff', '#e9b3b7', 1.58);
    const key = new T.DirectionalLight('#fff4e4', 2.68);
    key.position.set(-1.4, 2.8, 3.1);
    this.rim.position.set(1.48, 2.25, -2.34);
    const cool = new T.DirectionalLight('#7edfff', 1.3);
    cool.position.set(-1.65, 1.2, -1.9);
    this.scene.add(soft, key, this.rim, cool);
    const rail = std('#243644');
    const edge = std('#435c6e');
    const strip = basic('#ffbc72');
    const line = new T.Group();
    this.scene.add(line);
    line.position.set(0, 0, -1.58);
    line.rotation.y = -0.23;
    // Group shots include the guests' shoes. Extend the balcony to the lens.
    line.add(this.deck);
    box(this.deck, std('#202f42'), 0, -0.074, 3.99, 20, 0.14, 8);
    const tile = std('#3a5063');
    for (let z = 0; z <= 6; z++) box(this.deck, tile, 0, -0.003, z * 0.87, 20, 0.004, 0.017);
    for (let x = -6; x <= 6; x++) box(this.deck, tile, x * 1.44, -0.002, 3.99, 0.013, 0.004, 8);
    box(this.deck, strip, 0, 0.032, 0.064, 20, 0.042, 0.035);
    for (let x = -7; x <= 7; x++) {
      box(line, rail, x * 1.44, 0.45, 0, 0.062, 0.93, 0.095);
      box(line, edge, x * 1.44, 0.9, 0, 0.093, 0.044, 0.11);
      for (let j = 1; j <= 7; j++) box(line, rail, x * 1.44 + j * 0.18, 0.43, 0, 0.016, 0.85, 0.018);
    }
    box(line, rail, 0, 0.955, 0, 20, 0.055, 0.14);
    box(line, edge, 0, 0.987, 0, 20, 0.009, 0.14);
    box(line, strip, 0, 0.936, 0.072, 20, 0.009, 0.012);
    box(line, edge, 0, 0.791, 0, 20, 0.024, 0.044);
    const sprite = gradient();
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: sprite,
        color: '#ff9a43',
        transparent: true,
        opacity: 0.39,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    glow.position.set(0.45, 1.52, -0.96);
    glow.scale.set(2.05, 2.05, 1);
    this.scene.add(glow);
    this.points.setAttribute('position', new T.BufferAttribute(this.sparks, 3).setUsage(T.DynamicDrawUsage));
    const colors = new Float32Array(this.sparks.length);
    const rng = random(18373);
    for (let i = 0; i < colors.length; i += 3) {
      const pale = i % 5 === 0;
      colors[i] = pale ? 0.37 : 1;
      colors[i + 1] = pale ? 0.99 : 0.49 + rng() * 0.42;
      colors[i + 2] = pale ? 1 : 0.025 + rng() * 0.34;
    }
    this.points.setAttribute('color', new T.BufferAttribute(colors, 3));
    const embers = new T.Points(
      this.points,
      new T.PointsMaterial({
        size: 0.058,
        vertexColors: true,
        map: sprite,
        blending: T.AdditiveBlending,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
      }),
    );
    embers.frustumCulled = false;
    this.scene.add(embers);
  }
  start(role: Role) {
    if (this.figure?.role !== role || this.figure.outdated) {
      this.figure?.dispose();
      this.figure = new Puppet(this.scene, role);
      this.figure.indoor = true;
    }
    this.body = actor(role, point(0, 0), 2);
    this.figure.yaw = Math.PI + 0.235;
    const second = this.g.secondRecovery?.role;
    this.deck.visible = !!second;
    if (this.companion && (this.companion.role !== second || this.companion.outdated)) {
      this.companion.dispose();
      this.companion = undefined;
    }
    this.partner = undefined;
    if (second) {
      this.companion ??= new Puppet(this.scene, second);
      this.companion.indoor = true;
      this.figure.yaw = Math.PI - 0.2;
      this.companion.yaw = Math.PI + 0.2;
      this.partner = actor(second, point(0, 0), 3);
      const left = footprint(this.figure, this.body);
      const right = footprint(this.companion, this.partner);
      this.span = left + right;
      this.body.x = -right;
      this.partner.x = left;
    }
    this.time = 0;
    this.facing = 0;
    this.motion = 0;
  }
  draw(renderer: T.WebGLRenderer, dt: number, w = window.innerWidth, h = window.innerHeight, card = false) {
    const f = this.figure;
    const a = this.body;
    if (!a || !f) return;
    if (!this.blurred && this.river.image) {
      this.blurred = paint(2048, 1024, (c, W, H) => {
        c.filter = 'blur(4.5px)';
        c.drawImage(this.river.image, -12, -12, W + 24, H + 24);
      });
      this.scene.background = this.blurred;
    }
    const cinematic = this.g.save.cameraMotion;
    this.time += dt;
    const t = this.time;
    const zoom = cinematic ? Math.exp(-t * 4.2) : 0;
    this.facing += this.motion * dt;
    this.motion *= Math.exp(-7 * dt);
    const otter = mascot(a.role);
    const aspect = w / h;
    if (this.blurred) {
      this.blurred.repeat.set(Math.min(1, aspect / 2), Math.min(1, 2 / aspect));
      this.blurred.offset.set(0.5 - 0.5 * this.blurred.repeat.x, 0.48 - 0.38 * this.blurred.repeat.y);
    }
    const pair = this.partner && this.companion;
    if (pair && this.partner) {
      const compact = w <= 650;
      const center = card ? 0.71 : compact ? 0.83 : 0.79;
      const width = card ? 0.54 : compact ? 0.31 : 0.39;
      const height = Math.max(f.size, pair.size);
      const frustum = 2 * Math.tan((Math.PI * this.cam.fov) / 360);
      const distance = Math.max(height / 0.79, (2 * this.span) / (aspect * width)) / frustum;
      this.cam.setViewOffset(w, h, (0.5 - center) * w, card ? 0 : h * 0.032, w, h);
      this.cam.position.set(0, 1.29, distance + 0.19 + 0.28 * zoom);
      this.cam.lookAt(0, height * 0.51, 0);
    } else {
      this.cam.setViewOffset(w, h, -w * 0.233, 0, w, h);
      this.cam.position.set(0, 1.41, Math.max(otter ? 3.55 : 3.03, 4.14 / aspect) + 0.28 * zoom);
      this.cam.lookAt(0, otter ? 0.91 : 1.16, 0);
    }
    this.cam.updateProjectionMatrix();
    this.pose(f, a, pair ? -1 : 1, dt, zoom, t);
    if (pair && this.partner) this.pose(pair, this.partner, 1, dt, zoom, t + 1.7);
    this.points.drawRange.count = cinematic ? 192 : 0;
    if (cinematic) {
      for (let k = 0; k < this.sparks.length; k += 3) {
        const rise = (k * 1.34321 + t * (0.09 + 0.017 * (k % 7))) % 3.04;
        this.sparks[k] = ((k * 2.95643) % 4.6) - 2.3 + 0.14 * Math.sin(t * 1.03 + 0.574 * k);
        this.sparks[k + 1] = rise - 0.3;
        this.sparks[k + 2] = -0.18 - ((k * 0.7132) % 1.31);
      }
      this.points.attributes.position.needsUpdate = true;
    }
    renderer.render(this.scene, this.cam);
  }
  private pose(f: Puppet, a: Actor, side: number, dt: number, zoom: number, t: number) {
    a.yaw = Math.PI + side * (0.2 + zoom * 0.25) + this.facing + Math.sin(t * 0.74) * 0.075;
    f.update(a, t, dt);
    f.arm.visible = false;
    f.offhand.visible = false;
    f.shadow.visible = !!this.partner;
    f.turn('Head', -0.038 + 0.023 * Math.sin(t * 1.7), side * 0.143, -0.053 * side + 0.025 * Math.cos(t * 2.4));
    if (!mascot(a.role)) f.turn('Spine2', -0.038, side * 0.05, side * 0.026);
  }
  // Use a dedicated render target so saving a card never changes the main canvas,
  // the user's resolution setting, or the position of the guest that was composed.
  souvenir(renderer: T.WebGLRenderer) {
    if (!this.body) return;
    const w = 1920;
    const h = 1080;
    const target = new T.WebGLRenderTarget(w, h, {
      samples: 4,
      colorSpace: T.SRGBColorSpace,
    });
    const pixels = new Uint8Array(w * h * 4);
    const old = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(target);
      this.draw(renderer, 0, w, h, true);
      renderer.readRenderTargetPixels(target, 0, 0, w, h, pixels);
    } finally {
      renderer.setRenderTarget(old);
      target.dispose();
    }
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ink = c.getContext('2d')!;
    const image = ink.createImageData(w, h);
    for (let y = 0; y < h; y++) image.data.set(pixels.subarray((h - y - 1) * w * 4, (h - y) * w * 4), y * w * 4);
    ink.putImageData(image, 0, 0);
    const dark = ink.createLinearGradient(0, 0, w, 0);
    dark.addColorStop(0, '#050d18fa');
    dark.addColorStop(0.36, '#071724dc');
    dark.addColorStop(this.partner ? 0.49 : 0.71, '#07172403');
    ink.fillStyle = dark;
    ink.fillRect(0, 0, w, h);
    const { g } = this;
    const r = summaryOf(g, this.body.role);
    const partner = this.partner && summaryOf(g, this.partner.role);
    const text = (s: string, y: number, size: number, color = '#fff', weight = 700, x = partner ? 98 : 138) => {
      ink.font = `${weight} ${size}px "Microsoft YaHei UI", "Microsoft YaHei", sans-serif`;
      ink.fillStyle = color;
      ink.fillText(s, x, y, partner ? 798 - x : w - x);
    };
    text('猛攻我推    /    柳州 · 五星街', 122, 33, '#ffcf68', 800);
    if (partner) {
      text(`双人撤离     ${clock(g.time)}     ${r.route}`, 222, 28, '#81f5d5');
      [r, partner].forEach((profile, i) => {
        const y = 385 + 208 * i;
        text(profile.name, y, 91, '#ffcf56', 1000);
        text(`${profile.status}   /   ${profile.award}   /   ${profile.when} · ${profile.where}`, y + 61, 29, '#f2f6fb');
      });
    } else {
      text(`成功撤离     ${clock(g.time)}     ${r.route}`, 275, 30, '#81f5d5');
      ink.save();
      ink.transform(1, 0, -0.112, 1, 42, 0);
      text('俘获', 450, 122);
      text(r.name, 450, 141, '#ffcf56', 1000, 423);
      ink.restore();
      text(`${r.status}    /    ${r.award}    /    ${r.when} · ${r.where}`, 564, 36, '#ffdb88');
      text(r.story, 636, 32, '#f2f6fb', 500);
    }
    text(`矿石  +${g.earned}      合金  +${r.alloy}      命中  ${g.hitCount}`, 800, 34);
    ink.fillStyle = '#b5d8eb70';
    ink.fillRect(partner ? 98 : 138, 882, 610, 2);
    text(`路线码    ${g.ticket}`, 956, 31, '#c5deec', 500);
    c.toBlob((b) => {
      if (!b) return;
      const link = document.createElement('a');
      link.download = `猛攻我推-五星街-${r.name}${partner ? `-${partner.name}` : ''}-${g.seed}.png`;
      link.href = URL.createObjectURL(b);
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    });
  }
}
