import * as T from 'three';
import { initiate, moves } from './combat';
import { actor, names } from './entity';
import { angle } from './fan-cards';
import { asFan, fans, species, supporters } from './fans';
import { fanModel } from './fan-pose';
import { paint } from './materials';
import { clamp, point } from './world';

const panels = ['待机', '移动', '招式'];
const pi = Math.PI;

// Keep the model viewer out of the main HUD stylesheet. Its styles only live
// while a specimen is open, including in the one-file offline edition.
const styles = `<style>
#overlay.fanShow{padding:4vh 6vw;display:grid;grid-template-rows:auto minmax(0,1fr) auto;grid-template-columns:37% 63%;color:#f5fbff;background:linear-gradient(100deg,#06121da6 2%,transparent 60%);--dim:#a6c1cc;--line:#c1e2ff34}
.fanShow header,.fanShow footer,.fanShow .fSwitcher,.fanShow .fPoses{display:flex;align-items:center;justify-content:space-between;gap:10px}
.fanShow header,.fanShow footer{grid-column:1/-1;padding:1.9vh 0}
.fanShow header{border-bottom:1px solid var(--line);font-weight:bold;color:var(--dim);letter-spacing:.12em}
.fanShow footer{position:static;border-top:1px solid var(--line);letter-spacing:0;text-shadow:none}
.fanShow button{margin:0;padding:10px 16px;font-size:15px;background:#15293899;line-height:1.2}
.fanShow button:is(:hover,:focus-visible,[aria-pressed=true]){border-color:var(--ink);background:var(--ink);color:#081522}
.fanShow .fClose{background:none;border:none;color:#fff;padding-left:0}
.fanShow .fClose:is(:hover,:focus-visible){color:var(--ink);transform:none;box-shadow:inset 0 -2px var(--ink);background:none}
.fanShow .fInfo{display:flex;flex-direction:column;justify-content:center;min-height:0;gap:clamp(12px,3.7vh,38px);max-width:480px}
.fanShow .fNumber{display:flex;align-items:center;gap:clamp(5px,.86vw,14px);color:var(--ink);font-size:clamp(12px,1.23vw,16px);font-weight:bold;letter-spacing:.075em;white-space:nowrap}
.fanShow .fNumber span{border-left:1px solid var(--line);padding-left:1em;letter-spacing:.055em;color:#e5f1f5}
.fanShow .fNumber:before{content:'';width:clamp(12px,2vw,36px);height:3px;background:var(--ink)}
.fanShow .fName{font-weight:900;letter-spacing:.055em;font-size:clamp(46px,min(6.8vw,10vh),94px);line-height:1.18;margin:1vh 0}
.fanShow .fBlurb{line-height:1.6;font-size:clamp(14px,1.12vw,19px);color:var(--dim)}
.fanShow .fTechnique{border-left:3px solid var(--ink);padding:1.8vh 1.6vw;background:linear-gradient(90deg,color-mix(in srgb,var(--ink) 10%,transparent),transparent)}
.fanShow .fTechnique b{font-size:clamp(17px,1.6vw,22px);display:block;color:var(--ink);margin-bottom:.6vh}
.fanShow .fInfo button[data-fan]{background:var(--ink);color:#10202a;border:none;width:100%;max-width:292px;margin:0;display:flex;justify-content:space-between;font-size:17px;clip-path:polygon(0 0,100% 0,100% 71%,95% 100%,0 100%);padding:15px 22px}
.fanShow .fInfo button[data-fan]:is(:hover,:focus-visible){background:white}
.fanShow .fRotate{align-self:stretch;position:relative;cursor:grab;touch-action:none;min-height:0}
.fanShow .fRotate:active{cursor:grabbing}
.fanShow .fHint{position:absolute;bottom:3%;left:0;width:100%;text-align:center;color:var(--dim);font-size:13px;letter-spacing:.1em;pointer-events:none}
.fanShow .fSwitcher{gap:14px;color:var(--dim);font-size:15px;font-weight:bold;white-space:nowrap}
.fanShow .fSwitcher span{font-family:monospace;font-size:18px;letter-spacing:.09em}
.fanShow .fSwitcher button{padding:9px 17px;font-size:18px}
.fanShow .fPoses{gap:5px}
.fanShow .fPoses button{min-width:84px}
.fanShow .fMove{letter-spacing:.08em;font-size:14px;font-weight:bold;color:var(--ink);min-width:7em;text-align:right;margin-right:16px}
@media(max-height:605px) and (min-aspect-ratio:5/4){
#overlay.fanShow{padding:1vh 4vw}
.fanShow .fInfo{gap:2vh}.fanShow .fName{font-size:8vh}.fanShow button,.fanShow .fInfo button[data-fan]{padding:8px 13px}.fanShow .fTechnique{padding:1vh 1.2vw}.fanShow .fBlurb{line-height:1.45}
.fanShow .fHint{bottom:0}.fanShow header,.fanShow footer{padding:1vh 0}
}
@media(max-aspect-ratio:5/4),(max-width:720px){
#overlay.fanShow{padding:1.5vh 5vw;grid-template-columns:1fr;grid-template-rows:auto minmax(210px,1fr) auto auto;align-content:start;gap:0}
.fanShow .fRotate{grid-row:2}
.fanShow header,.fanShow footer{padding:1.2vh 0}
.fanShow .fInfo{max-width:none;gap:1.1vh;min-height:auto;padding:1.5vh 0;position:relative}
.fanShow .fNumber{font-size:12px;gap:6px}.fanShow .fNumber:before{width:18px;height:2px}
.fanShow .fName{font-size:clamp(32px,5vh,50px);margin:.6vh 0}
.fanShow .fTechnique{padding:1vh 12px}.fanShow .fBlurb{font-size:14px}
.fanShow .fInfo button[data-fan]{font-size:14px;position:absolute;right:0;top:4.4vh;width:128px;padding:10px 14px}
.fanShow .fHint,.fanShow .fMove{font-size:12px;bottom:0}
.fanShow .fSwitcher,.fanShow .fPoses{gap:4px}
.fanShow .fPoses button,.fanShow .fSwitcher button{min-width:0;padding:9px 11px;font-size:14px}
.fanShow .fSwitcher span{font-size:13px}.fanShow .fMove{display:none}
.fanShow header,.fanShow .fClose{font-size:13px}
}
@media(max-width:370px){.fanShow .fPoses button,.fanShow .fSwitcher button{padding:9px 6px}.fanShow .fSwitcher span{letter-spacing:0}}
</style>`;

// A separate actor and a separate scene share the game's renderer and skin.
// Animation playback cannot update the run or trigger a hit, loot or audio.
export class FanStage {
  private scene = new T.Scene();
  private camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 24);
  private viewer!: HTMLElement;
  private label!: HTMLElement;
  private actor!: ReturnType<typeof actor>;
  private figure!: ReturnType<typeof fanModel>;
  private tint = new T.MeshBasicMaterial();
  private rim = new T.DirectionalLight(0xcceeff, 3.3);
  private backdrop = paint(768, 768, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#ffffff70');
    g.addColorStop(0.44, '#cceeff30');
    g.addColorStop(1, '#95bbaa00');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.lineWidth = 1;
    c.strokeStyle = '#cdedff40';
    for (let i = 0; i < 120; i++) {
      const a = (i * pi) / 60;
      const r = i % 10 ? 166 : 158;
      c.beginPath();
      c.moveTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
      c.lineTo(w / 2 + Math.cos(a) * 170, h / 2 + Math.sin(a) * 170);
      c.stroke();
    }
    for (const r of [146, 174, 225]) {
      c.strokeStyle = r === 174 ? '#cdeaff3c' : '#cdeaff1c';
      c.beginPath();
      c.arc(w / 2, h / 2, r, 0, 2 * pi);
      c.stroke();
    }
  });
  private haze = new T.MeshBasicMaterial({ map: this.backdrop, transparent: true, depthWrite: false });
  private shadow = paint(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#020b13e6');
    g.addColorStop(0.56, '#030712b2');
    g.addColorStop(1, '#00000000');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  private pad = new T.Group();
  private facing = 0;
  private pitch = 0.178;
  private time = 0;
  private pose = 0;
  private attack = -1;
  private drag = -1;
  private x = 0;
  private y = 0;
  private lastWidth = 0;
  private lastHeight = 0;
  constructor(
    private host: HTMLElement,
    private renderer: T.WebGLRenderer,
    private index: number,
  ) {
    host.className = 'fanShow';
    this.scene.background = new T.Color(0x0b1c2a);
    const key = new T.DirectionalLight(0xffefe1, 2.34);
    key.position.set(-3, 5, 4);
    this.rim.position.set(2, 3, -4);
    const glow = new T.Mesh(new T.PlaneGeometry(5.95, 5.95), this.haze);
    glow.position.z = -8;
    this.camera.add(glow);
    this.scene.add(this.camera, this.pad, key, this.rim, new T.HemisphereLight(0xfffaff, 0xe8c7c2, 1.78));
    const base = new T.Mesh(
      new T.CylinderGeometry(1.09, 1.01, 0.12, 96),
      new T.MeshStandardMaterial({ color: 0x244150, roughness: 0.68, metalness: 0.27 }),
    );
    base.position.y = -0.069;
    this.pad.add(base);
    for (const [r, w, y] of [
      [1.077, 0.009, -0.003],
      [0.916, 0.004, -0.003],
      [1.039, 0.004, -0.083],
    ]) {
      const ring = new T.Mesh(new T.TorusGeometry(r, w, 6, 104), this.tint);
      ring.rotation.x = pi / 2;
      ring.position.y = y;
      this.pad.add(ring);
    }
    const blob = new T.Mesh(
      new T.PlaneGeometry(1.54, 1.34),
      new T.MeshBasicMaterial({ map: this.shadow, transparent: true, depthWrite: false }),
    );
    blob.position.y = -0.002;
    blob.rotation.x = -pi / 2;
    this.pad.add(blob);
    this.select(index);
  }

  private release() {
    if (!this.figure) return;
    this.scene.remove(this.figure.mesh);
    this.figure.mesh.skeleton.dispose();
    this.figure.material.dispose();
  }
  dispose() {
    this.release();
    this.scene.traverse((node) => {
      if (node instanceof T.Mesh) {
        node.geometry.dispose();
        if (node.material !== this.tint) node.material.dispose();
      }
    });
    this.tint.dispose();
    this.backdrop.dispose();
    this.shadow.dispose();
    this.host.style.removeProperty('--ink');
  }
  private select(index: number) {
    this.release();
    this.index = (index + species.length) % species.length;
    const kind = species[this.index];
    const trait = fans[kind];
    this.actor = asFan(actor('imp', point(0, 0), 2), kind);
    this.figure = fanModel(kind);
    this.scene.add(this.figure.mesh);
    this.facing = angle[kind];
    this.pitch = 0.178;
    this.drag = -1;
    this.attack = -1;
    this.time = 0;
    this.tint.color.set(trait.color);
    this.rim.color.set(trait.color).lerp(new T.Color(0xffffff), 0.33);
    this.haze.color.copy(this.rim.color);
    this.host.style.setProperty('--ink', trait.color);
    this.host.innerHTML = `${styles}
      <header><button class="fClose" id="closeFan">←\u3000返回图鉴\u3000Esc</button>五星街\u3000/\u3000应援怪</header>
      <div class="fInfo">
        <div>
          <div class="fNumber">NO. 0${this.index + 1}  /  ${trait.place}<span>应援 ${names[supporters[kind]]}</span></div>
          <div class="fName">${trait.name}</div>
          <div class="fBlurb">${trait.flavor}</div>
        </div>
        <div class="fTechnique"><b>${trait.move}</b><div class="fBlurb">${trait.tip}</div></div>
        <button data-fan="${this.index}" aria-label="与${trait.name}单独演练">单独演练<span>↗</span></button>
      </div>
      <div class="fRotate"><div class="fHint">拖动旋转\u3000·\u3000双击复位</div></div>
      <footer>
      <div class="fSwitcher"><button data-step="-1" aria-label="上一只">←</button><span>0${this.index + 1} / 0${species.length}</span><button data-step="1" aria-label="下一只">→</button></div>
      <div class="fPoses"><span class="fMove"></span>${panels.map((p, i) => `<button data-pose="${i}">${p}</button>`).join('')}</div></footer>`;
    const panel = this.host.querySelector<HTMLElement>('.fRotate')!;
    this.viewer = panel;
    this.label = this.host.querySelector<HTMLElement>('.fMove')!;
    panel.onpointerdown = (e) => {
      if (this.drag !== -1 || e.button !== 0) return;
      this.drag = e.pointerId;
      this.x = e.clientX;
      this.y = e.clientY;
      panel.setPointerCapture(e.pointerId);
    };
    panel.onpointermove = (e) => {
      if (this.drag !== e.pointerId) return;
      this.facing += (e.clientX - this.x) * 0.011;
      this.pitch = clamp(this.pitch + (e.clientY - this.y) * 0.005, 0.025, 0.88);
      this.x = e.clientX;
      this.y = e.clientY;
      this.render(0);
    };
    panel.onlostpointercapture = () => {
      this.drag = -1;
    };
    panel.ondblclick = () => {
      this.facing = angle[kind];
      this.pitch = 0.178;
      this.render(0);
    };
    this.lastWidth = 0;
    this.animate(this.pose);
  }
  private animate(pose: number) {
    this.pose = pose;
    this.attack = -1;
    this.actor.sequence = 0;
    this.actor.act = 'idle';
    this.actor.elapsed = 0;
    this.actor.landed = false;
    this.label.textContent = '';
    this.host
      .querySelectorAll<HTMLButtonElement>('[data-pose]')
      .forEach((b, i) => b.setAttribute('aria-pressed', String(i === pose)));
    this.render(0);
  }
  action(target: HTMLElement) {
    const b = target.closest<HTMLButtonElement>('button');
    if (b?.id === 'closeFan') return 'exit';
    if (b?.dataset.step) this.select(this.index + Number(b.dataset.step));
    if (b?.dataset.pose) this.animate(Number(b.dataset.pose));
    return 'stay';
  }
  key(code: string) {
    if (code === 'ArrowLeft' || code === 'ArrowRight') this.select(this.index + (code === 'ArrowLeft' ? -1 : 1));
    if (/^Digit[1-3]$/.test(code)) this.animate(Number(code.slice(-1)) - 1);
  }
  private frame() {
    if (window.innerWidth === this.lastWidth && window.innerHeight === this.lastHeight) return;
    const box = this.viewer.getBoundingClientRect();
    if (!box.width || !box.height) return;
    this.lastWidth = window.innerWidth;
    this.lastHeight = window.innerHeight;
    const scale = Math.max(2.68 / box.width, 3.07 / box.height);
    const cx = box.left + box.width * 0.5;
    const cy = box.top + box.height * 0.47;
    const cam = this.camera;
    cam.left = -cx * scale;
    cam.right = (window.innerWidth - cx) * scale;
    cam.top = cy * scale;
    cam.bottom = (cy - window.innerHeight) * scale;
    cam.updateProjectionMatrix();
  }
  render(dt: number) {
    this.time += dt;
    this.frame();
    const a = this.actor;
    const kind = species[this.index];
    a.pace = this.pose === 1 ? fans[kind].speed : 0;
    a.escaping = kind === 'pup' && a.pace ? 1 : 0;
    a.walk += a.pace * dt * 2.22;
    if (this.pose === 2) {
      // Alternate the close and ranged versions where distance changes the move.
      if (this.attack < 0 || this.time - this.attack >= a.duration + 0.65) {
        initiate(a, a.sequence % 2 === 0 ? 7 : 1);
        this.attack = this.time;
        this.label.textContent = moves[a.tech].label;
      }
      a.elapsed = this.time - this.attack;
      a.landed = a.elapsed >= moves[a.tech].wind;
      if (a.elapsed >= a.duration) a.act = 'idle';
    }
    const { camera } = this;
    const cy = kind === 'jelly' ? 0.92 : kind === 'bunny' ? 0.88 : 0.79;
    camera.position.set(0, cy + 5 * Math.sin(this.pitch), 5 * Math.cos(this.pitch));
    camera.lookAt(0, cy, 0);
    this.figure.pulse(a, this.time + 1.12);
    this.figure.mesh.rotation.y = this.facing;
    this.renderer.render(this.scene, camera);
  }
  text() {
    return {
      kind: species[this.index],
      supporter: supporters[species[this.index]],
      pose: this.pose,
      tech: this.pose === 2 ? this.actor.tech : null,
      yaw: this.facing,
      pitch: this.pitch,
    };
  }
}
