import * as T from "three";
import { glow, label, pi, scene } from "./art";
import { cast } from "./cast";
import { clamp, dist, shifts } from "./plan";
import type { Play } from "./play";
import { base } from "./insideCraft";
import { returningSteps } from "./insideTracks";

// Keep the same skin, stride, joint palette and level-of-detail changes as a
// commuter. Screen-door coverage reveals only the nearest layer of clothing,
// so the ghost never lights up where a hidden arm crosses the chest.
export function employee(tone: number) {
  const actor = cast("commuter", 4);
  const { root } = actor;
  root.visible = false;
  scene.add(root);
  const shadow = new T.Vector4();
  const color = new T.Color(tone);
  for (const part of root.children) {
    if (!(part instanceof T.Mesh) || !(part.material instanceof T.ShaderMaterial)) continue;
    const skin = part.material;
    if (!skin.uniforms.rig) continue;
    skin.uniforms.shadowState = { value: shadow };
    skin.uniforms.hue = { value: color };
    skin.fragmentShader = `
      uniform vec4 shadowState;
      uniform vec3 hue;
      varying vec3 pigment, viewN, bindP, eyeP;
      varying float family;
      void main() {
        vec3 N=normalize(viewN);
        vec3 V=normalize(eyeP);
        N=faceforward(N,-V,N);
        float edge=pow(1.-max(0.,dot(N,V)),2.);
        float up=.5+.5*dot(N,normalize(vec3(.25,.94,.5)));
        float lightness=dot(pigment,vec3(.213,.711,.076));
        float glow=shadowState.y;
        float closest=shadowState.z;
        float fibre=.5+.5*sin(411.*bindP.y+3.4*shadowState.x);
        float noise=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00583))));
        float cover=shadowState.w*(.826+.118*glow+.077*edge+.032*fibre);
        if(noise>cover)discard;
        float pass=fract(.556*bindP.y+.234*shadowState.x);
        float pulse=exp(-55.*abs(pass-.5));
        float level=.014+.061*up+.31*lightness*up+.388*edge+.012*fibre;
        level+=pulse*(.056+.074*glow);
        vec3 ink=hue*level+pigment*(up*.502+.173);
        if(family>3.5 && family<5.5)ink*=.13;
        if(family>14.5 && family<15.5)ink=hue*.86;
        float fog=1.-exp(-.0014*dot(eyeP,eyeP));
        vec3 lit=mix(ink*(.81+.347*glow+.067*closest),vec3(.007,.017,.022),fog);
        gl_FragColor=vec4(lit,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `;
  }
  const floor = glow(0, base + 0.138, 0, tone, 1.48, 0.38, 0.23);
  return {
    actor,
    light(time: number, distance: number, alpha: number, stamped = false) {
      const near = clamp(1 - distance / 5);
      shadow.set(time, Number(stamped), near, alpha);
      floor.visible = root.visible;
      floor.position.set(root.position.x, base + 0.138, root.position.z);
      floor.material.opacity = (stamped ? 0.341 : 0.197) * alpha;
    },
  };
}

function playback(i: number) {
  const { actor, light } = employee(i ? 0xffb468 : 0x80d7d2);
  const { root } = actor;
  const name = label(
    0,
    2.021,
    0,
    0.786,
    0.208,
    0,
    i ? "−12 s" : "−6 s",
    "",
    "#183235",
    i ? "#ffce80" : "#9fffea",
    0,
    root,
  );
  return (p: Play) => {
    const pose = p.echoes.copies[i];
    const radius = pose ? dist(pose, p) : 0;
    const k = p.region - 5;
    const duplicate =
      pose && k >= 0 && k <= 1 && p.side.visit.covers(k, 0) && dist(pose, shifts[k][0]) < 0.66;
    root.visible = !!pose && !duplicate && radius > 0.55;
    if (root.visible) {
      root.position.set(pose.x, base + 0.03, pose.z);
      root.rotation.y = pose.yaw;
      name.visible = p.listening;
      name.rotation.y = p.yaw + pi - pose.yaw;
      name.position.y = pose.low ? 1.71 : 2.021;
      actor.update({
        time: pose.time,
        walk: pose.walk,
        stride: pose.step,
        attack: pose.rush,
        seated: pose.low ? 0.77 : 0,
        targetPitch: -pose.pitch + 0.245,
        alarm: 0.76,
        distance: radius,
      });
    }
    light(p.clock, radius, clamp((radius - 0.55) * 1.72));
  };
}

export function employees() {
  const steps = returningSteps();
  const early = playback(0);
  const late = playback(1);
  const { actor, light } = employee(0x8ce5db);
  const { root } = actor;
  return (p: Play) => {
    steps(p);
    early(p);
    late(p);
    const room = p.region - 5;
    const { visit } = p.side;
    root.visible = room >= 0 && room <= 1 && visit.shadow > 0;
    let radius = 0;
    if (root.visible) {
      const post = shifts[room][0];
      radius = dist(p, post);
      const look = Math.atan2(p.x - post.x, p.z - post.z) + pi / 2;
      root.position.set(post.x, base + 0.041, post.z);
      root.rotation.y = -pi / 2;
      const lift = clamp((radius - 2) / 2.16);
      actor.update({
        time: p.clock,
        distance: radius,
        targetYaw: Math.atan2(Math.sin(look), Math.cos(look)) * lift,
        targetPitch: 0.72 - 0.598 * lift,
        alarm: 0.88 * lift,
      });
    }
    light(p.clock, radius, visit.shadow, true);
  };
}
