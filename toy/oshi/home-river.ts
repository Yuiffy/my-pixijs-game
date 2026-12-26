import * as T from 'three';
import { basic, box, texture } from './materials';
import type { Atmosphere } from './home-atmosphere';
import { riverside } from './home-bank';
import { random } from './world';
import { surface, bankX, bankRadius, bankProjection } from './home-panorama';

const vertexShader = `
 varying vec3 vPlace;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   vPlace=p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`;
const common = `
 varying vec3 vPlace;
 uniform sampler2D sun,evening,after;
 uniform vec3 tones;
 uniform float drops,seconds;
 uniform vec2 ferries;
 float hash(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*.1031);
   p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
 float noise(vec2 p){
   vec2 i=floor(p);vec2 f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
 }
 ${bankProjection}
 vec3 city(vec2 point) {
   vec2 uv=bankUV(point);
   vec3 col=vec3(0.);
   if(tones.x>.001)col+=texture2D(sun,uv).rgb*tones.x;
   if(tones.y>.001)col+=texture2D(evening,uv).rgb*tones.y;
   if(tones.z>.001)col+=texture2D(after,uv).rgb*tones.z;
   vec2 glow=vec2((uv.x-.274)*221.,point.y-30.);
   col+=exp(-.003*dot(glow,glow))*tones.y*vec3(.39,.123,.05);
   float altitude=point.y*inversesqrt(radius*radius + point.y*point.y);
   vec3 zenith=vec3(.118,.445,.91)*tones.x+vec3(.054,.054,.138)*tones.y+vec3(.001,.004,.021)*tones.z;
   vec3 horizon=vec3(.59,.76,.89)*tones.x+vec3(.415,.205,.244)*tones.y+vec3(.012,.033,.091)*tones.z;
   vec3 sky=mix(horizon,zenith,smoothstep(.04,.74,altitude));
   float blend=max(smoothstep(.51,.835,altitude),smoothstep(.479,.499,abs(uv.x-.5)));
   col=mix(col,sky,blend);
   vec3 mist=vec3(.062,.106,.189);
   return mix(col,col*.64+mist,drops*.48);
 }`;
const banks = `${common}
 void main(){
  vec3 c=city(bankPoint(vPlace));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`;
const water = `${common}
 float wake(vec2 xy,float dir){
    float d=-xy.x*dir;
    float width=abs(xy.y)-.45-max(0.,d)*.25;
    return (1.-smoothstep(.03,.59,abs(width)))*smoothstep(-.5,2.,d)*(1.-smoothstep(2.,12.,d));
 }
 void main(){
   vec2 p=vPlace.xz;
   float t=seconds;
   float fade=1.-smoothstep(radius-15.,radius,length(p-centre));
   float a=noise(p*vec2(1.8,11.)+vec2(-t*.48,t*1.6));
   float b=noise(p*vec2(.66,3.2)+vec2(t*.36,t*.72));
   float c=noise(p*vec2(4.,32.)-vec2(t*.38,t*2.6));
   vec2 reflected=bankPoint(vPlace);
   reflected+=vec2(a*.33+b*.67-.5,b*.61+c*.39-.5)*vec2(.041,16.)*fade;
   vec3 base=vec3(.016,.235,.229)*tones.x+vec3(.17,.073,.13)*tones.y+vec3(.007,.028,.069)*tones.z;
   vec3 col=base*(.65+b*.49+a*.44) + city(reflected)*mix(.95,.49,fade);
   float glitter=smoothstep(.52,.915,.38*a+.43*b+.19*c);
   float sheen=exp(-.0018*pow(abs(bankUV(reflected).x-.274)*221.,2.))*tones.y;
   col+=glitter*(.83*vec3(.7,.89,1.)*tones.x+vec3(1.5,.56,.17)*sheen*4.+vec3(.1,.16,.22)*tones.z);
   col+=vec3(.64,.93,1.)*(a*b+.12)*(wake(p-vec2(ferries.x,-40.),1.)+wake(p-vec2(ferries.y,-65.),-1.));
   // Cast of the bridge piers, shortened by waves near the river walk.
   float bridge=p.x-66.-(p.y+15.)*45./89.;
   float grid=abs(fract((p.y+15.)*3./89.)-.5);
   col*=1.-.43*(1.-smoothstep(1.2,3.9,abs(bridge+a)))*smoothstep(.29,.49,grid);
   col+=vec3(.55,.052,.018)*tones.z*glitter*(1.-smoothstep(.1,3.,abs(bridge-1.)));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`;

const shared = new T.BoxGeometry();
function beam(
  g: T.Group,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  x1: number,
  y1: number,
  z1: number,
  r: number,
) {
  const d = new T.Vector3(x1 - x, y1 - y, z1 - z);
  const o = new T.Mesh(shared, m);
  o.position.set(0.5 * (x + x1), 0.5 * (y + y1), 0.5 * (z + z1));
  o.scale.set(r, d.length(), r);
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  g.add(o);
}
// Static geometry only. Use local matrices so reparenting around the apartment
// origin or a disabled furniture group does not change placement.
function compact(g: T.Group) {
  const batches = new Map<T.Material, T.Mesh[]>();
  for (const o of g.children) if (o instanceof T.Mesh) {
      if (!batches.has(o.material)) batches.set(o.material, []);
      batches.get(o.material)!.push(o);
    }
  for (const [mat, parts] of Array.from(batches)) {
    const row = new T.InstancedMesh(shared, mat, parts.length);
    parts.forEach((m, i) => {
      m.updateMatrix();
      row.setMatrixAt(i, m.matrix);
      m.removeFromParent();
    });
    g.add(row);
  }
}
function bridge(parent: T.Scene) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(43.5, surface, -59.5);
  g.rotation.y = -Math.atan2(89, 45);
  const rail = basic('#747585');
  const red = basic('#c54332');
  const concrete = basic('#746766');
  const strip = basic('#ffc69b');
  const lamp = basic('#ffefd7');
  box(g, concrete, 0, 2.36, 0, 100, 0.32, 2.93);
  box(g, rail, 0, 2.55, 0, 100, 0.12, 3.05);
  for (let i = 0; i < 4; i++) {
    const x = -50 + (i * 100) / 3;
    box(g, concrete, x, 1.12, 0, 1.05, 2.27, 3.44);
    box(g, rail, x, 0.21, 0, 1.49, 0.49, 3.86);
    for (const side of [-1, 1]) {
      box(g, red, x, 2.17, side * 1.43, 0.65, 1.45, 0.56);
      if (!i) continue;
      let px = x - 100 / 3;
      let py = 1.22;
      for (let j = 1; j <= 28; j++) {
        const u = j / 28;
        const nx = x + ((u - 1) * 100) / 3;
        const ny = 1.22 + u * (1 - u) * 26.88;
        beam(g, red, px, py, 1.45 * side, nx, ny, 1.45 * side, 0.373);
        beam(g, strip, px, py + 0.044, 1.65 * side, nx, ny + 0.044, 1.65 * side, 0.065);
        if (ny > 2.7) box(g, rail, nx, (ny + 2.61) / 2, 1.36 * side, 0.033, ny - 2.61, 0.033);
        if (j % 4 === 2) box(g, red, nx, ny, 0, 0.17, 0.15, 2.92);
        px = nx;
        py = ny;
      }
    }
  }
  for (let i = 0; i < 41; i++) {
    const x = i * 2.5 - 50;
    box(g, rail, x, 3.04, 0, 0.045, 1.1, 0.045);
    box(g, lamp, x, 3.56, 0, 0.086, 0.068, 0.64);
  }
  box(g, lamp, 0, 2.5, 1.54, 100, 0.055, 0.056);
  compact(g);
  const traffic = new T.Group();
  g.add(traffic);
  const tail = basic('#ff6042');
  const cars = Array.from({ length: 32 }, (_, i) => {
    const dir = i % 2 === 0 ? 1 : -1;
    const car = box(traffic, dir > 0 ? lamp : tail, 0, 2.72, dir * 0.69, 0.23, 0.068, 0.17);
    return car;
  });
  return (t: number, a: Atmosphere) => {
    const night = a.tones.z + 0.42 * a.tones.y;
    strip.color.set('#ffd096').multiplyScalar(0.27 + 1.1 * night);
    rail.color.set('#9ca5ae').multiplyScalar(0.82 - 0.68 * night);
    concrete.color.set('#bfb9ac').multiplyScalar(0.93 - 0.81 * night);
    red.color.set('#dc4436').multiplyScalar(1 - 0.59 * night);
    traffic.visible = night > 0.12;
    cars.forEach((c, i) => {
      c.position.x = (((t * (1.8 + 0.09 * (i % 5)) + i * 21.759) % 100) - 50) * Math.sign(c.position.z);
    });
  };
}
function ferry(scene: T.Scene, dir: number) {
  const g = new T.Group();
  scene.add(g);
  g.rotation.y = dir < 0 ? Math.PI : 0;
  const snow = basic('#daddd4');
  const wood = basic('#9d6a4a');
  const light = basic('#ffe3ad');
  const turquoise = basic('#319c97');
  const ink = basic('#26354a');
  box(g, ink, 0, 0.086, 0, 4.32, 0.18, 1.09);
  for (let i = 0; i < 3; i++) {
    const y = 0.19 + i * 0.41;
    const w = 4.7 - 0.69 * i;
    box(g, snow, 0, y, 0, w, 0.116, 1.32 - i * 0.12);
    box(g, wood, -0.1, y + 0.193, 0, w - 0.4, 0.36, 1.02 - i * 0.12);
    for (const z of [-1, 1]) {
      box(g, turquoise, 0, y, z * (0.67 - 0.06 * i), w, 0.061, 0.03);
      for (let j = 0; j < 10; j++) box(g, light, (w - 0.6) * (j / 10 - 0.47), y + 0.24, z * (0.52 - i * 0.06), (w - 0.6) * 0.079, 0.175, 0.029);
    }
  }
  box(g, light, 0, 1.394, 0, 3.05, 0.072, 1.11);
  box(g, ink, 0.4, 1.64, 0, 0.052, 0.44, 0.062);
  box(g, turquoise, 0.21, 1.8, 0, 0.39, 0.18, 0.056);
  compact(g);
  return (t: number, x: number, z: number, a: Atmosphere) => {
    g.position.set(x, surface + 0.036 + 0.017 * Math.sin(t * 1.76), z);
    g.rotation.z = 0.008 * Math.cos(t * 1.69);
    light.color.set('#ffe1a3').lerp(new T.Color('#39586b'), a.tones.x);
  };
}

function rainfall(scene: T.Scene) {
  const rnd = random(7828);
  const geo = new T.BufferGeometry();
  const pos = [];
  const tips = [];
  for (let i = 0; i < 4700; i++) {
    const x = rnd() * 120 - 32;
    const z = -8.1 - rnd() * 16;
    const y = rnd() * 19;
    pos.push(x, y, z, x, y, z);
    tips.push(0, 0.146 + rnd() * 0.208);
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('tip', new T.Float32BufferAttribute(tips, 1));
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { clock: { value: 0 }, amount: { value: 0 } },
    vertexShader: `
   uniform float clock;
   attribute float tip;
   varying float fade;
   void main(){
    vec3 p=position;
    float y=mod(p.y-clock*(8.2+sin(p.z*27.)*1.9),19.);
    fade=smoothstep(0.,1.,y)*(1.-smoothstep(17.,18.97,y));
    p.x+=.092*y+.17*tip;
    p.y=y-6.+tip;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
    fragmentShader: `
   uniform float amount;
   varying float fade;
   void main(){
    gl_FragColor=vec4(.70,.86,1.,.31*fade*amount);
    #include <colorspace_fragment>
   }`,
  });
  const rain = new T.LineSegments(geo, material);
  scene.add(rain);
  return (a: Atmosphere, t: number) => {
    rain.visible = a.rain > 0.001;
    material.uniforms.clock.value = t;
    material.uniforms.amount.value = a.rain;
  };
}
export function homeRiver(scene: T.Scene, a: Atmosphere) {
  const uniforms = {
    sun: { value: texture('home-sun.png') },
    evening: { value: texture('home-dusk.png') },
    after: { value: texture('bank.png') },
    tones: { value: a.tones },
    drops: { value: 0 },
    seconds: { value: 0 },
    ferries: { value: new T.Vector2() },
  };
  for (const u of [uniforms.sun, uniforms.evening, uniforms.after]) {
    u.value.wrapS = T.ClampToEdgeWrapping;
    u.value.wrapT = T.ClampToEdgeWrapping;
  }
  // Enclose the whole field of view, including the highest photo angle.
  // The cap uses the same ray projection as the sides, so there is no seam.
  const bg = new T.Mesh(
    new T.CylinderGeometry(bankRadius, bankRadius, 240, 160),
    new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader: banks, side: T.BackSide }),
  );
  bg.position.set(bankX, surface + 80, 0);
  const liu = new T.Mesh(
    new T.CircleGeometry(bankRadius + 0.1, 160),
    new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader: water }),
  );
  liu.rotation.x = -Math.PI / 2;
  liu.position.set(bankX, surface, 0);
  scene.add(bg, liu);
  const bank = riverside(scene);
  const traffic = bridge(scene);
  const l = ferry(scene, 1);
  const r = ferry(scene, -1);
  const rain = rainfall(scene);
  return (t: number) => {
    const pos = uniforms.ferries.value;
    pos.set(((t * 1.05 + 124) % 264) - 98, 148 - ((t * 0.81 + 148) % 276));
    l(t, pos.x, -40, a);
    r(t, pos.y, -65, a);
    bank(a, t);
    traffic(t, a);
    rain(a, t);
    uniforms.seconds.value = t;
    uniforms.drops.value = a.rain;
  };
}
