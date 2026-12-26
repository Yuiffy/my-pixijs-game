import * as T from "three";
import type { Kit } from "./dateKit";
import { riverX } from "./datePlan";

// The fireworks behind the dining room are still going. For once, there's
// time to stop and watch. Start the first shell when the lift is in view.
export function riverFireworks(k: Kit, camera?: T.Camera) {
  if (!camera) return;
  const root = new T.Group();
  root.position.set(riverX, 1.854, 88.9);
  k.root.add(root);
  const eye = new T.Vector3();
  const target = new T.Vector3(riverX, 1.68, 80.96);
  const aim = new T.Vector3();
  const clock = { value: 0 };
  const stars: number[] = [];
  const paths: number[] = [];
  const colors: number[] = [];
  for (const [x, y, z, start, r, tint] of [
    [0.58, 0.49, 0.09, 0, 1.02, 0xffbd71],
    [-0.74, 0.36, -0.6, 0.46, 0.78, 0xfd765b],
    [-1.22, 0.94, 0.36, 3.65, 0.91, 0x71d5dd],
    [0.14, 0.48, 0.81, 4.18, 0.81, 0xf2b967],
    [1.43, 0.88, 0.16, 4.58, 0.9, 0xe75136],
  ]) {
    const count = 102;
    const { r: red, g: green, b: blue } = new T.Color(tint);
    for (let i = 0; i < count; i++) {
      const phi = i * 2.39996;
      const high = (i / (count - 1)) * 2 - 1;
      const range = (0.79 + k.random() * 0.31) * r;
      const a = range * Math.sqrt(1 - high * high);
      for (let j = 0; j < 5; j++) for (const step of [j, j + 1]) {
          stars.push(x, y, z);
          paths.push(a * Math.sin(phi), high * range, a * Math.cos(phi), start + step * 0.041);
          colors.push(red, green, blue, step * 0.2);
        }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(stars, 3));
  geometry.setAttribute("drift", new T.Float32BufferAttribute(paths, 4));
  geometry.setAttribute("tone", new T.Float32BufferAttribute(colors, 4));
  geometry.boundingSphere = new T.Sphere(new T.Vector3(), 4);
  const light = new T.ShaderMaterial({
    uniforms: { clock },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec4 drift,tone;
      varying vec4 tint;
      uniform float clock;
      void main(){
        float t=clamp(clock-drift.w,0.,2.);
        vec3 p=position+drift.xyz*(1.-exp(-2.3*t));
        p.x+=.12*t*t;
        p.y-=.37*t*t;
        float flicker=.71+.29*sin(13.4*t+131.*drift.x);
        float a=smoothstep(0.,.12,t)*(1.-smoothstep(.61,1.87,t))*(1.-tone.w);
        a*=smoothstep(-.786,-.537,p.y);
        tint=vec4(tone.rgb,a*flicker);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader: `
      varying vec4 tint;
      void main(){
        gl_FragColor=tint;
        #include <colorspace_fragment>
      }
    `,
  });
  const streaks = new T.LineSegments(geometry, light);
  streaks.renderOrder = 2;
  root.add(streaks);
  root.visible = false;
  let active = false;
  k.actions.push((_time, dt, _lap, _chase, kind, _open, canLeave) => {
    if (!kind || !canLeave || camera.position.z < 70.35) {
      active = false;
      root.visible = false;
      clock.value = 0;
      return;
    }
    if (!active) {
      camera.getWorldDirection(eye);
      aim.subVectors(target, camera.position).normalize();
      if (aim.dot(eye) < 0.84) return;
      active = true;
    }
    clock.value = (clock.value + dt) % 9.32;
    root.visible = clock.value < 2.52 || (clock.value > 3.65 && clock.value < 6.7);
  });
}
