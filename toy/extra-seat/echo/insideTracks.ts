import * as T from "three";
import { pi, scene } from "./art";
import { delay } from "./echoes";
import { base } from "./insideCraft";
import { clamp, shifts } from "./plan";
import type { Play } from "./play";
import { shoeprint } from "./shoeprint";

// At a sprint the two copies span at most 87 landings. Use a single draw,
// including the second colour, and no draw while the floor is quiet.
const capacity = 96;

export function returningSteps() {
  let seed = 317;
  const sole = shoeprint(() => {
    seed = (1664525 * seed + 1013904223) % 4294967296;
    return seed / 4294967296;
  });
  const marks = new T.InstancedMesh(
    new T.PlaneGeometry(0.173, 0.312).rotateX(-pi / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { sole: { value: sole } },
      vertexShader: `
        varying vec2 st;
        varying vec4 glow;
        void main(){
          st=vec2(.5+instanceColor.x*(uv.x-.5),uv.y);
          vec4 eye=modelViewMatrix*instanceMatrix*vec4(position,1.);
          vec3 ink=mix(vec3(.19,.72,.68),vec3(1.,.52,.13),instanceColor.y);
          glow=vec4(ink,instanceColor.z*(1.-smoothstep(5.2,10.,length(eye.xyz))));
          gl_Position=projectionMatrix*eye;
        }
      `,
      fragmentShader: `
        varying vec2 st;
        varying vec4 glow;
        uniform sampler2D sole;
        void main(){
          gl_FragColor=vec4(glow.rgb,glow.a*texture2D(sole,st).a);
          #include <colorspace_fragment>
        }
      `,
    }),
    capacity,
  );
  const matrix = new T.Matrix4();
  const data = new T.Color();
  marks.visible = false;
  marks.frustumCulled = false;
  marks.setColorAt(0, data);
  marks.instanceMatrix.setUsage(T.DynamicDrawUsage);
  marks.instanceColor!.setUsage(T.DynamicDrawUsage);
  marks.renderOrder = 1;
  scene.add(marks);
  return (p: Play) => {
    marks.visible = false;
    const room = p.region - 5;
    const steps = p.echoes.tracks.prints;
    if (!steps.length || room < 0 || room > 1 || p.echoes.open[room] || p.lab ||
        p.story.phone || p.side.target || Math.abs(p.x) > 15 ||
        (room === 1 && p.side.visit.lookingAtEasel(p, 4.6))) return;
    const listen = p.guided;
    let n = 0;
    for (const step of steps) {
      const age = p.clock - step.time;
      const late = room === 1 ? clamp((age - delay - 0.35) * 2.6) : 0;
      const first = age - delay;
      const second = age - 2 * delay;
      const strike = room === 1 && first > 1.2 ? second : first;
      // Heel to toe, followed by a wet sheen that recedes after a second.
      const glow = clamp((strike + 0.15) * 8) * clamp(1 - strike / 1.2);
      const ahead = listen ? 0.34 * clamp((delay * (room + 1) - age) * 2) : 0;
      const alpha = (step.low ? 0.7 : 1) * Math.max(glow * 0.82, ahead);
      if (alpha < 0.01 || n >= capacity) continue;
      const x = step.x + step.side * Math.cos(step.yaw) * 0.12;
      const z = step.z - step.side * Math.sin(step.yaw) * 0.12;
      if ((p.x - x) ** 2 + (p.z - z) ** 2 > 100) continue;
      const onMat = shifts[room].some((s) => Math.abs(x - s.x) < 1.42 && Math.abs(z - s.z) < 1.42);
      matrix.makeRotationY(step.yaw + pi + step.side * 0.082);
      matrix.setPosition(x, base + (onMat ? 0.054 : 0.017), z);
      marks.setMatrixAt(n, matrix);
      marks.setColorAt(n++, data.setRGB(step.side, late, alpha));
    }
    if (!n) return;
    marks.count = n;
    marks.visible = true;
    marks.instanceMatrix.needsUpdate = true;
    marks.instanceColor!.needsUpdate = true;
  };
}
