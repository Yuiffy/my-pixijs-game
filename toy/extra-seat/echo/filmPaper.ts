import * as T from "three";
import { half, pi, plane } from "./art";
import { streamedPicture } from "./streamedPicture";
import { ticketHands } from "./dateTicketsHand";
import { ease, type Palette } from "./pressureSetKit";
import { furnishing } from "./reunionFurniture";
import { clip, tray, type FilmLab } from "./filmLab";
import type { Play } from "./play";

declare const scans: Record<string, string>;
export const labTexture = (src: string, alternate?: string) => {
  const map = streamedPicture(src, false, alternate);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
};
// Validate by decoding, not just by checking the JPEG prefix in a save.
// A damaged print should not prevent development or change a player's slot.
export function negative(g: Play) {
  const walk = g.walk.story;
  if (!walk.photo) return labTexture(scans["studio-river.webp"]);
  const shoe = document.getElementById("shoe") as HTMLImageElement;
  const original = shoe.dataset.photo ?? shoe.getAttribute("data-original") ?? shoe.src;
  return labTexture(walk.print || original, original);
}

const vertexShader = `
  varying vec2 st;
  void main(){
    st=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;
// Develop in the wet emulsion, from the edge touched by the wave. Keep
// the silver print and water on one surface, also on the light renderer.
const fragmentShader = `
  varying vec2 st;
  uniform sampler2D arranged, realPhoto;
  uniform float time, amount, rock, flow, shore, sourceCrop, removed;
  float random(vec2 p){return fract(sin(dot(p,vec2(17.237,42.083)))*3754.293);}
  void main(){
    float t=time;
    vec2 p=st-.5;
    float head = .5 + .41*flow;
    float dist=length((st-vec2(.5-.42*rock,.36))*vec2(1.42,1.));
    float ring=sin(dist*63.-t*7.4)*exp(-2.52*dist)*abs(rock-flow);
    float ripple=sin(23.*st.x+t*2.2+sin(st.y*9.+t))*.43+
      sin(18.*st.x-16.*st.y+t*1.2)*.2+ring*5.;
    float wave=st.x-head+.023*ripple;
    float front = exp(-abs(wave)*32.)*(.04+abs(flow-rock)*1.4);
    vec2 q=p*vec2(1.19,1.16)+.5+vec2(.002*ripple+.007*front,.003*sin(st.x*12.+t)+ring*.004);
    vec2 v=min(q,1.-q);
    float border=min(v.x*1.5,v.y);
    float white=smoothstep(-.006,0.,border);
    float emulsion=smoothstep(.046,.049,border);
    vec2 uv=(q-.5)*vec2(1.065,1.108)+.5;
    float grain=random(floor(uv*vec2(639.,451.)));
    vec3 couple=texture2D(arranged,uv).rgb;
    vec3 mine=texture2D(realPhoto,vec2((uv.x-.5)*sourceCrop+.5,uv.y)).rgb;
    float edge=shore*(uv.x-.5)*.94 + .18*(uv.y-.5)+.11*ripple+.055*grain;
    float first=smoothstep(.04,1.31,amount+edge*.58);
    float second=smoothstep(2.34,3.67,amount+edge*.56);
    vec3 silver=vec3(dot(couple,vec3(.28,.61,.11)));
    vec3 photo=mix(mix(silver*1.61,couple*1.69,smoothstep(.63,1.74,amount)),mine*1.18,second);
    // Overexposed streak pulled out of the print as the liquid retreats.
    vec3 strip=vec3(.62,.28,.12)*max(0.,.95-abs(second-.5)*2.);
    vec3 paper=mix(vec3(.89,.805,.67),photo,first*emulsion)+strip;
    paper*=mix(vec3(1.08,.26,.137),vec3(1.14,.943,.851),second);
    vec3 enamel=mix(vec3(.102,.042,.029),vec3(.48,.106,.047),st.y);
    float rim=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
    enamel*=.47+.53*smoothstep(.0,.079,rim);
    vec3 color=mix(enamel,paper,white*(1.-removed));
    vec2 reflection=p-vec2(.047+.113*rock,.383);
    float gloss=exp(-abs(reflection.y+.039*ripple+.03*rock)*29.)*.28;
    gloss+=.064*exp(-abs(reflection.x+.006*ripple)*12.);
    gloss+=.6*exp(-abs(rim-.016-.007*ripple)*286.);
    gloss+=front*.49+abs(ring)*.23;
    color+=vec3(1.,.57,.26)*gloss*(1.-.67*white);
    color+=vec3(.047,.036,.029)*(grain-.5);
    color*=.98-.65*dot(p,p);
    gl_FragColor=vec4(max(color,vec3(0.)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
export function wash(p: Palette, photo: T.Texture, family: T.Texture, river: boolean) {
  const basin = new T.Group();
  p.root.add(basin);
  const k = furnishing(1.6);
  k.cuboid(0, -0.01, 0, 0.637, 0.026, 0.45, 0x772316, 0.016);
  // A pair of small rocking feet under the handles keep the tilted rim
  // clear of the sink. The fluid lags slightly behind a change of direction.
  for (const sign of [-1, 1]) {
    k.cuboid(sign * 0.319, 0.025, 0, 0.018, 0.078, 0.46, 0xe09d74, 0.006);
    k.cuboid(0, 0.025, sign * 0.227, 0.646, 0.078, 0.016, 0xe5b8a0, 0.004);
    k.cuboid(0, 0.063, sign * 0.234, 0.689, 0.012, 0.023, 0xf7cd98, 0.006);
    k.cuboid(sign * 0.332, 0.063, 0, 0.029, 0.012, 0.478, 0xfbd2a7, 0.002);
    k.cuboid(sign * 0.357, 0.058, 0, 0.101, 0.015, 0.137, 0xad5824, 0.007);
    for (let i = -2; i <= 2; i++) k.cuboid(sign * 0.363, 0.067, i * 0.017, 0.042, 0.003, 0.004, 0xf1ae76);
  }
  p.mount(k, false, basin);
  const uniforms = {
    time: { value: 0 },
    amount: { value: 0 },
    rock: { value: 0 },
    flow: { value: 0 },
    shore: { value: 0 },
    removed: { value: 0 },
    sourceCrop: { value: river ? 0.64 : 1 },
    arranged: { value: family },
    realPhoto: { value: photo },
  };
  const fluid = plane(new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader }), 0, 0.04, 0, 0.626, 0.445, pi, 0, -half, basin);
  fluid.rotation.order = "ZYX";
  const grip = ticketHands();
  const palms = ([-1, 1] as const).map(side => {
    const { palm } = grip(side);
    palm.rotation.set(-1.463, pi, -side * 0.146, "YXZ");
    basin.add(palm);
    return { palm, side };
  });
  return (a: FilmLab) => {
    const lift = ease(a.zoom);
    basin.position.set(tray.x, 0.996 + lift * 0.071, tray.z - 0.081 * lift);
    basin.rotation.z = 0.103 * a.lean;
    fluid.rotation.z = -0.032 * a.surge;
    uniforms.time.value = a.age;
    uniforms.rock.value = a.lean;
    uniforms.flow.value = a.surge;
    uniforms.amount.value = a.passes ? a.passes - 1 + ease(a.spent / 0.74) : 0;
    uniforms.shore.value = a.edge;
    uniforms.removed.value = a.wet ? 0 : 1;
    const reach = ease((a.zoom - 0.39) / 0.58);
    for (const { palm, side } of palms) {
      palm.visible = reach > 0.06 && a.wet;
      palm.position.set(-side * (0.368 + 0.116 * (1 - reach)), 0.057, -0.009 - 0.23 * (1 - reach));
    }
  };
}

export function cropRiver(planeGeometry: T.BufferGeometry) {
  const uv = planeGeometry.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setX(i, 0.5 + (uv.getX(i) - 0.5) * 0.64);
}

// A real copy in the hand and another attached to the line share the
// same texture. Backing, border and clothespin all have separate depths.
function proof(parent: T.Object3D, map: T.Texture, river: boolean, width: number) {
  const root = new T.Group();
  parent.add(root);
  const height = width * 0.694;
  const backing = new T.Mesh(new T.BoxGeometry(width, height, 0.0024), new T.MeshBasicMaterial({ color: 0xfff0cb }));
  root.add(backing);
  const image = new T.MeshBasicMaterial({ map });
  const print = plane(image, 0, width * 0.004, 0.002, width * 0.95, height - 0.054 * width, 0, 0, 0, root);
  if (river) cropRiver(print.geometry);
  return { root, image, paper: backing.material, height };
}
export function drying(p: Palette, camera: T.PerspectiveCamera, map: T.Texture, river: boolean) {
  const peg = proof(p.root, map, river, 0.467);
  const held = proof(camera, map, river, 0.18);
  const { palm } = ticketHands()(1);
  palm.position.set(0.08, -held.height * 0.404, 0.003);
  held.root.add(palm);
  const corner = new T.Vector3();
  const turn = new T.Quaternion();
  const wet = new T.Color(0xde8e78);
  const lit = new T.Color(0xfff5dd);
  return (a: FilmLab, g: Play) => {
    const placing = a.sheet === "hung" && a.onLine < 0.41;
    peg.root.visible = a.sheet === "hung" && !placing;
    if (a.sheet === "hung") {
      const sway = Math.exp(-a.onLine * 1.72) * Math.sin(8.9 * a.onLine);
      peg.root.position.set(clip.x, 1.671 - peg.height * 0.465, clip.z - 0.019 * sway);
      peg.root.rotation.set(-0.041 - sway * 0.21, pi, 0.053 + sway * 0.086, "YXZ");
      peg.image.color.copy(wet).lerp(lit, a.light);
      peg.paper.color.copy(peg.image.color);
    }
    const returning = a.sheet === "held" ? ease(a.leaving / 0.4) : 0;
    held.root.visible = (a.sheet === "held" && returning < 1) || placing;
    if (!held.root.visible) return;
    const out = placing ? ease(a.onLine / 0.41) : 0;
    const down = ease(a.pickedUp);
    const reach = 1 - Math.sin(pi * down) * 0.08 + out * 0.16;
    const depth = 0.317 * reach;
    const frame = Math.tan((camera.fov * pi) / 360) * depth;
    const fraction = 0.55 * Math.min(camera.aspect, 1.71);
    const x = (fraction * down - 0.41 * out) * frame;
    const bounce = Math.sin(g.stride * 4.7) * g.walking * 0.004;
    held.root.position.set(x, (-0.68 * down + 0.44 * out - 0.33 * (1 - down) - 1.04 * returning) * frame + bounce, -depth);
    held.root.rotation.set(-0.03 - down * 0.21 - returning * 0.49, -0.19 * down, 0.125 - out * 0.21, "YXZ");
    const fit = Math.min(1, (frame * camera.aspect) / 0.143);
    held.root.scale.setScalar(fit);
    if (placing) {
      // Match position, orientation and physical size before letting go.
      // Only one copy is visible, even from the far side of the counter.
      camera.worldToLocal(corner.copy(peg.root.position));
      turn.copy(camera.quaternion).invert().multiply(peg.root.quaternion);
      held.root.position.lerp(corner, out);
      held.root.quaternion.slerp(turn, out);
      held.root.scale.setScalar(T.MathUtils.lerp(fit, peg.height / held.height, out));
      held.image.color.set(0xffffff).lerp(peg.image.color, out);
      held.paper.color.set(0xfff0cb).lerp(peg.paper.color, out);
      palm.position.y = -held.height * (0.404 + 0.27 * ease((out - 0.73) / 0.27));
    }
  };
}
