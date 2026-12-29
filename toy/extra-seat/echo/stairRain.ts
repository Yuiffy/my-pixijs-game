import * as T from "three";
import { scene } from "./art";
import { gates, ground } from "./plan";
import type { Play } from "./play";

// Twenty wet treads and the first few metres of station tile share one
// draw. Keep clear of the steel nosings, yellow lines and raised walkway.
export function stairRain() {
  const positions: number[] = [];
  const uv: number[] = [];
  const faces: number[] = [];
  function slab(left: number, right: number, from: number, to: number, y: number, tread: number) {
    const n = positions.length / 3;
    positions.push(left, y, from, left, y, to, right, y, to, right, y, from);
    uv.push(tread, 0, tread, 1, tread, 1, tread, 0);
    faces.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  for (let i = 0; i < 20; i++) {
    const z = 45.15 + 0.3 * i;
    // The dark lip begins at z+.0515 and the warning paint at z+.0935.
    slab(-1.73, 1.73, z - 0.147, z + 0.049, ground(z) + 0.0012, i);
  }
  // Keep the landing underneath the existing wetFootsteps (+.0051).
  const floor = ground(51) + 0.0012;
  slab(-2.62, -0.159, 51.009, 55.19, floor, -1);
  slab(0.159, 2.62, 51.009, 55.19, floor, -1);
  const mesh = new T.BufferGeometry();
  mesh.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  mesh.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  mesh.setIndex(faces);

  // A single 4 KiB tile for distilled noise at two scales. No scene grab.
  let seed = 533;
  const bytes = new Uint8Array(32 * 32 * 4);
  for (let i = 0; i < bytes.length; i++) {
    seed = Math.imul(seed, 1664525) + 1013904223;
    bytes[i] = Math.floor((seed < 0 ? seed + 4294967296 : seed) / 16777216);
  }
  const speckle = new T.DataTexture(bytes, 32, 32);
  speckle.minFilter = T.LinearFilter;
  speckle.magFilter = T.LinearFilter;
  speckle.wrapS = T.RepeatWrapping;
  speckle.wrapT = T.RepeatWrapping;
  speckle.needsUpdate = true;
  const uniforms = {
    speckle: { value: speckle },
    gate: { value: 0 },
    amount: { value: 0 },
    ning: { value: new T.Vector2() },
    lin: { value: new T.Vector4() },
    boots: { value: new T.Vector4() },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 world;
      varying vec2 tread;
      void main(){
        world=position;
        tread=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader: water,
  });
  const patch = new T.Mesh(mesh, material);
  patch.name = "棠下站 · 雨脚";
  patch.visible = false;
  patch.renderOrder = -1;
  scene.add(patch);
  // Match cast.ts's support and swing halves. Keep both contact shadows
  // under the actual boots, even when Lin swaps sides to let us pass.
  const plant = (side: number, phase: number, speed: number) => {
    const u = (phase + (side < 0 ? 0.5 : 0)) % 1;
    const swing = Math.max(0, (u - 0.516) / 0.484);
    const travel = u <= 0.516 ? 1 - u / 0.258 : -1 + 2 * swing * swing * (3 - 2 * swing);
    const z = 0.062 + travel * 0.315 * speed + 0.029 * side * (1 - speed);
    const weight = 1 - 0.83 * Math.sin(Math.PI * swing) * speed;
    if (side < 0) {
      uniforms.boots.value.x = z;
      uniforms.boots.value.y = weight;
    } else {
      uniforms.boots.value.z = z;
      uniforms.boots.value.w = weight;
    }
  };
  return (p: Play) => {
    const door = gates[1].progress;
    const fade = Math.min(1, (p.z - 38.5) / 3, (60 - p.z) / 3, (7 - Math.abs(p.x)) / 3);
    patch.visible = p.together && (p.stage === 1 || p.stage === 2) && door > 0.002 && fade > 0;
    if (!patch.visible) return;
    uniforms.gate.value = door;
    uniforms.amount.value = fade * Math.min(1, door * 5);
    uniforms.ning.value.set(p.x, p.z);
    const l = p.walk.lin;
    const near = Math.hypot(l.x - p.x, l.z - p.z) < 0.34;
    uniforms.lin.value.set(near ? 80 : l.x, l.z, Math.sin(l.yaw), Math.cos(l.yaw));
    plant(-1, l.stride / 1.358, l.walk);
    plant(1, l.stride / 1.358, l.walk);
  };
}

const water = `
varying vec3 world;
varying vec2 tread;
uniform sampler2D speckle;
uniform float gate,amount;
uniform vec2 ning;
uniform vec4 lin,boots;

float pool(vec2 q){
  float f=max(0.,1.-dot(q,q));
  return f*f;
}
float tube(vec2 q,float width,float blur){
  q=vec2(max(0.,abs(q.x)-width)*.82,max(0.,abs(q.y)-.051));
  q/=blur;
  return 1./(1.+dot(q,q));
}
void main(){
  vec2 p=world.xz;
  vec3 eye=cameraPosition-world;
  vec2 ray=-eye.xz/max(.26,eye.y);
  float hall=1.-step(-.5,tread.x);
  vec4 broad=texture2D(speckle,p*vec2(.153,.218));
  vec4 fine=texture2D(speckle,p*vec2(.72,2.31));
  float grit=fine.b-.5;
  float dry=smoothstep(45.1,51.8,p.y);
  float threshold=.30+.28*dry-.13*hall;
  float surface=.69*broad.r+.31*fine.g;
  float wet=smoothstep(threshold-.11,threshold+.14,surface);
  float film=(.31+.66*wet)*(1.-.67*dry);
  float edge=1.-smoothstep(.60,1.76,abs(p.x));
  float landing=(1.-smoothstep(51.4,55.19,p.y))*(1.-smoothstep(1.8,2.62,abs(p.x)));
  float border=mix(1.,landing,hall);
  // The red lanterns sit just above the upper landing. Their pools advance
  // with the bottom of the shutter, with no timers to reset on reload.
  float reach=45.+4.1*gate;
  float openLight=(1.-smoothstep(reach-.42,reach+.27,p.y))*gate;
  float warmX=abs(p.x)-1.46+.32*(p.y-45.)+.14*grit;
  float amber=openLight*(1.-smoothstep(.0,3.86,p.y-45.))*
    (.17+.73*pool(vec2(warmX*1.46,.0)))*(.63+.42*wet);
  // Intersect the reflected ray with the two stair fixtures and the first
  // pair of strip lights over the concourse. Horizontal surfaces only.
  vec2 d=(broad.gb-.5)*vec2(.19,.27)+(fine.ra-.5)*vec2(.08,.16);
  vec2 lit=p+d;
  vec2 at=lit+ray*(-4.34-world.y);
  vec2 off=vec2(abs(at.x)-1.63,min(abs(at.y-53.4),abs(at.y-57.8)));
  float line=tube(off,.62,.24+.25*broad.b);
  if(hall<.5){
    vec2 nearA=lit+ray*(-1.55-world.y)-vec2(0.,46.1);
    vec2 nearB=lit+ray*(-3.53-world.y)-vec2(0.,49.4);
    line=max(line*step(.0,-4.34-world.y),max(tube(nearA,.69,.23),tube(nearB,.69,.28)));
  }
  float cold=(line*(.27+.62*wet)+.056*edge)*(.96-.35*dry);
  vec3 dye=vec3(.014,.033,.039)*(.86+.4*grit);
  float alpha=film*.37;
  // Two shallow machined grooves land just behind the existing black lip.
  float pixel=clamp(fwidth(tread.y),.002,.25);
  float lip=min(abs(tread.y-.83),abs(tread.y-.917));
  float groove=1.-smoothstep(.008,.008+pixel*.57,lip);
  float ridges=(1.-hall)*(1.-smoothstep(.022,.11,pixel));
  alpha+=ridges*groove*.32;
  cold+=.12*ridges*(1.-smoothstep(.006,.033,abs(lip-.023)));
  float reflection=amber+cold;
  dye=mix(dye,(amber*vec3(.98,.318,.074)+cold*vec3(.53,.903,1.))/max(.001,reflection),
    smoothstep(.0,.41,reflection));
  alpha=clamp(alpha+.60*reflection,.0,.71);

  // Keep a contact patch dark even in front of an overhead light.
  vec2 feet=p-lin.xy;
  vec2 q=vec2(dot(feet,vec2(lin.w,-lin.z)),dot(feet,lin.zw));
  float imprint=pool((q-vec2(-.099,boots.x))*vec2(7.6,4.3))*boots.y+
    pool((q-vec2(.099,boots.z))*vec2(7.6,4.3))*boots.w;
  float contact=.31*pool(feet*vec2(2.31,1.82))+.63*imprint+.42*pool((p-ning)*vec2(2.38,2.19));
  dye=mix(dye,vec3(.002,.005,.009),min(1.,contact*1.68));
  alpha=max(alpha,min(.88,contact));
  gl_FragColor=vec4(dye,alpha*amount*border);
  #include <colorspace_fragment>
}`;
