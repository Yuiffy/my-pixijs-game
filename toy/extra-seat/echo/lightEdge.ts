import * as T from "three";
import { clamp } from "./plan";
import type { Play } from "./play";

// Trace just the part the player can touch. All outlines share one draw
// call and the scene depth buffer, including on the low-spec renderer.
const vertexShader = `
attribute vec4 profile;
attribute float pulse;
varying vec4 outline;
varying vec2 surface;
varying float phase;
void main(){
  outline=profile;
  phase=pulse;
  surface=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}
`;

const fragmentShader = `
varying vec2 surface;
varying vec4 outline;
varying float phase;
void main(){
  vec2 halfSize=outline.xy;
  vec2 d=abs(surface)-halfSize+outline.z;
  float sdf=length(max(d,0.))+min(max(d.x,d.y),0.)-outline.z;
  float px=max(.00004,length(vec2(dFdx(sdf),dFdy(sdf))));
  float line=abs(sdf)/px;
  float rim=1.-smoothstep(.35,1.38,line);
  float soft=exp(-line*.49);
  vec2 at=surface/halfSize;
  float sweep=exp(-18.*pow(abs(at.x*.55+at.y*.45-phase),2.));
  float shine=outline.w*(.72+.44*sweep);
  float a=clamp(shine*(.89*rim+.32*soft+.05*step(sdf,0.)),0.,.96);
  if(a<.012)discard;
  vec3 gold=mix(vec3(1.,.54,.17),vec3(1.,.955,.688),.46*rim+.52*sweep);
  gl_FragColor=vec4(gold*(1.03+.63*sweep),a);
  #include <colorspace_fragment>
}
`;
const profiles = ["自然", "明亮", "仅侧耳"];
const key = "chopsticks.echo.rim";
const slots = 48;
const stream = (n: number) => new T.BufferAttribute(new Float32Array(slots * 4 * n), n).setUsage(T.DynamicDrawUsage);
const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const fixed = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export class LightEdge {
  private mode = 0;
  private readonly geometry = new T.BufferGeometry();
  private readonly vertices = stream(3);
  private readonly uvs = stream(2);
  private readonly profile = stream(4);
  private readonly pulses = stream(1);
  private readonly mesh: T.Mesh;
  private readonly origin = new T.Vector3();
  private readonly front = new T.Vector3();
  private readonly point = new T.Vector3();
  private readonly axis = new T.Matrix4();
  private readonly euler = new T.Euler();
  private readonly towards = new T.Vector3();
  private readonly screen = new T.Matrix4();
  private readonly names: string[] = [];
  private count = 0;
  private clock = 0;
  private boost = 0;

  constructor(private readonly scene: T.Scene) {
    const indices: number[] = [];
    for (let i = 0; i < slots * 4; i += 4) indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
    this.geometry.setIndex(indices);
    this.geometry.setAttribute("position", this.vertices);
    this.geometry.setAttribute("uv", this.uvs);
    this.geometry.setAttribute("profile", this.profile);
    this.geometry.setAttribute("pulse", this.pulses);
    this.mesh = new T.Mesh(this.geometry, new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
      forceSinglePass: true,
    }));
    this.mesh.name = "物件反光";
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = 3;
    scene.add(this.mesh);
    try {
      this.mode = Math.max(0, profiles.indexOf(localStorage.getItem(key) || ""));
    } catch { /* File URLs may disable preferences. */ }
  }

  get label() { return profiles[this.mode] }
  change() {
    this.mode = (this.mode + 1) % profiles.length;
    try { localStorage.setItem(key, this.label) } catch { /* Session only. */ }
  }
  state() {
    return { mode: this.label, boost: this.boost, surfaces: this.names };
  }
  clear() {
    this.mesh.visible = false;
    this.names.length = 0;
    this.count = 0;
    this.boost = 0;
  }
  begin(camera: T.PerspectiveCamera, p: Play, scene = this.scene) {
    this.clear();
    this.boost = p.glint;
    if (this.mode === 2 && !this.boost) return false;
    if (this.mesh.parent !== scene) scene.add(this.mesh);
    this.clock = p.clock;
    this.origin.copy(camera.position);
    camera.getWorldDirection(this.front);
    this.screen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    return true;
  }
  finish() {
    if (!this.count) return;
    this.geometry.setDrawRange(0, this.count * 6);
    this.vertices.needsUpdate = true;
    this.uvs.needsUpdate = true;
    this.profile.needsUpdate = true;
    this.pulses.needsUpdate = true;
    this.mesh.visible = true;
  }

  // YXZ matches the art kits. A negative tilt lays the outline on a desk.
  face(
    name: string,
    active: boolean,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    yaw = 0,
    tilt = 0,
    radius = 0.012,
    range = 5.8,
    roll = 0,
  ) {
    if (this.count >= slots) return;
    const q = this.point.set(x, y, z);
    const base = range * (this.mode === 1 ? 1.32 : 1);
    const far = base + Math.max(0, 12 - base) * this.boost;
    const dir = this.towards.subVectors(q, this.origin);
    const distance = dir.length();
    if (distance > far || distance < 0.14) return;
    const gaze = dir.dot(this.front) / distance;
    if (gaze < 0.21) return;
    q.applyMatrix4(this.screen);
    if (Math.abs(q.x) > 1.13 + width / distance || Math.abs(q.y) > 1.13 + height / distance) return;
    const attention = clamp((gaze - 0.53) / 0.41);
    const fade = clamp((far - distance) / (far * 0.52));
    const shift = x * 0.55 + z * 0.27;
    const breath = fixed ? 0.84 : 0.76 + 0.24 * Math.cos(this.clock * 2.15 + shift);
    const steady = this.mode === 2 ? 0 : active ? 1.03 : (0.15 + 0.58 * attention) * breath;
    const strength = steady + this.boost * (1.17 - steady);
    const alpha = fade * strength * (this.mode === 1 ? 1.57 : 1);
    if (alpha < 0.04) return;
    const cycle = this.clock * 0.39 + shift;
    const phase = fixed ? -0.26 : (cycle - Math.floor(cycle)) * 3.75 - 1.49;
    const w = width * 0.5;
    const h = height * 0.5;
    const halo = Math.min(0.072, 0.013 * distance);
    this.axis.makeRotationFromEuler(this.euler.set(tilt, yaw, roll, "YXZ"));
    for (let i = 0; i < 4; i++) {
      const vertex = this.count * 4 + i;
      const u = corners[i][0] * (w + halo);
      const v = corners[i][1] * (h + halo);
      q.set(u, v, 0).applyMatrix4(this.axis);
      this.vertices.setXYZ(vertex, q.x + x, q.y + y, q.z + z);
      this.uvs.setXY(vertex, u, v);
      this.profile.setXYZW(vertex, w, h, Math.min(w, h, radius), alpha);
      this.pulses.setX(vertex, phase);
    }
    this.count++;
    if (!this.names.includes(name)) this.names.push(name);
  }
  top(name: string, active: boolean, x: number, y: number, z: number, w: number, d: number, yaw = 0, radius = 0.012, range = 5.8) {
    this.face(name, active, x, y, z, w, d, yaw, -Math.PI / 2, radius, range);
  }
}
