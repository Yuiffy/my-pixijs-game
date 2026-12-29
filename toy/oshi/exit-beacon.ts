import * as T from 'three';
import type { Game } from './game';
import { exitPad, padDistance } from './district';
import { entryRadius, exitRadius, warningRadius } from './hold';

// One flat inlay and eight small louvres in the same draw. Keep the line of
// sight clear, especially looking along a narrow terrace or into a bus stop.
// Geometry is shared by all doors and all trips. Only the uniforms vary.
function buildInlay() {
  const verts = [-1.1, 0, -1.1, -1.1, 0, 1.1, 1.1, 0, 1.1, 1.1, 0, -1.1];
  const indices = [0, 1, 2, 0, 2, 3];
  const uv = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 8; i++) {
    const a = Math.PI * i * 0.25;
    const n = verts.length / 3;
    const width = i % 2 ? 0.035 : 0.092;
    for (const x of [-1, 1]) {
      const b = a + x * width;
      for (const h of [0, 1]) {
        verts.push(Math.cos(b) * 0.979, h * (i % 2 ? 0.17 : 0.31), Math.sin(b) * 0.979);
        uv.push(x, 1 + h);
      }
    }
    indices.push(n, n + 1, n + 3, n, n + 3, n + 2);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  return geo;
}
const inlay = buildInlay();
const vertexShader = `
varying vec2 ground;
varying vec2 fin;
void main() {
  ground = position.xz;
  fin = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;
const fragmentShader = `
uniform float rush;
uniform float progress;
uniform float pulse;
uniform float warning;
uniform float fade;
uniform float limitZ;
varying vec2 ground;
varying vec2 fin;
void main() {
  if (ground.y > limitZ) discard;
  vec3 jade = vec3(.10, .88, .65);
  vec3 amber = vec3(1., .54, .064);
  vec3 light = mix(jade, amber, max(rush, warning));
  float opacity = 0.;
  vec3 tint = light;
  if (fin.y > 0.) {
    float v = fin.y - 1.;
    float rib = 1. - smoothstep(.67, 1., abs(fin.x));
    float peak = 1. - abs(fin.x);
    float arrow = 1. - smoothstep(.09, .17, abs(v - .16 - peak * .58));
    opacity = max(.63 * rib * (1. - v), arrow);
    tint = mix(light, vec3(.86, 1., .98), arrow * .43);
  } else {
    float r = length(ground);
    float px = clamp(fwidth(r) * .6, .002, .047);
    float rim = 1. - smoothstep(.014 - px, .014 + px, abs(r - .982));
    float inner = 1. - smoothstep(.006 - px, .006 + px, abs(r - .888));
    float arc = atan(ground.x, -ground.y + .00001) * .15915494;
    float phase = fract(arc + 1.);
    float tooth = abs(fract(arc * 48. + .5) - .5);
    float tick = (1. - smoothstep(.26, .38, tooth)) * inner;
    float glow = max(0., 1. - abs(r - .964) * 9.);
    float band = 1. - smoothstep(.016 - px, .016 + px, abs(r - .919));
    // The same countdown sweeps around all four sides, so the player can
    // still read it if the camera or a corner cuts off half the pad.
    float holding = step(0., progress);
    float filled = holding * step(fract(phase * 4.), progress);
    float bright = max(rim * .9, band * (.13 + filled * .87));
    float d = min(abs(ground.x), abs(ground.y));
    float t = max(abs(ground.x), abs(ground.y)) - .686 - d * .57;
    float pair = 1. - smoothstep(.018 - px, .018 + px, abs(abs(t) - .044));
    pair *= (1. - smoothstep(.128, .148, d)) * rush;
    opacity = max(max(bright, pair), max(tick * .65, glow * glow * .47));
    opacity = max(opacity, (1. - smoothstep(.76, .98, r)) * (.036 + holding * .021));
    tint = mix(jade, light, max(max(pair, tick), max(warning, band)));
    tint = mix(tint, vec3(1., .98, .74), filled * band * .63);
    tint *= .94 + pulse * (.18 + .22 * holding);
  }
  gl_FragColor = vec4(tint, opacity * fade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class ExitBeacon extends T.Mesh<T.BufferGeometry, T.ShaderMaterial> {
  private readonly squash: number;
  constructor(door: Pick<Game['doors'][number], 'x' | 'z' | 'y'>) {
    super(inlay, new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
      uniforms: {
        rush: { value: 0 },
        progress: { value: -1 },
        pulse: { value: 0 },
        warning: { value: 0 },
        fade: { value: 1 },
        limitZ: { value: 2 },
      },
    }));
    const { yaw, scale } = exitPad(door);
    this.squash = scale;
    this.rotation.y = yaw;
    this.userData.onSlope = true;
    this.position.set(door.x, door.y + 0.042, door.z);
    this.visible = false;
  }

  // This inlay is attached to the local pontoon, clipped at the end of
  // the wooden deck. Use the true boarding radius, including when holding.
  updateDock(radius: number, edge: number, elapsed: number, progress: number, warning: boolean) {
    this.rotation.y = 0;
    this.scale.set(radius, 1, radius);
    const u = this.material.uniforms;
    u.limitZ.value = edge / radius;
    u.progress.value = progress;
    u.warning.value = Number(warning);
    u.pulse.value = (1 + Math.cos(elapsed * (warning ? 7 : 3))) * 0.5;
  }

  update(g: Game, i: number) {
    const d = g.doors[i];
    const dist = Math.hypot(g.player.x - d.x, g.player.z - d.z);
    this.visible = dist < 86 && !g.unknownCrossing(d);
    if (!this.visible) return;
    const hold = g.extractAt === i;
    const radius = hold ? exitRadius : entryRadius;
    this.scale.set(radius, 1, radius * this.squash);
    const u = this.material.uniforms;
    u.progress.value = hold ? Math.min(1, Math.max(0, 1 - g.extract / g.holdSeconds)) : -1;
    u.rush.value = Number(d === g.rushDoor);
    u.warning.value = Number(hold && padDistance(g.player, d) > warningRadius);
    u.pulse.value = (1 + Math.cos(g.time * (u.warning.value ? 7 : 3))) * 0.5;
    u.fade.value = Math.min(1, (86 - dist) / 46);
  }
}
