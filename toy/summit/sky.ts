import { zone, wide, islandHeight } from './atlas';
import * as T from 'three';
import { dayAt, inRange, local, slopeHeight } from './range';
import { dice, smooth, mix, Point } from './island';
import { Batch, blend, pigment, place, group, tau, Weather, V } from './paint';

const { sin, cos, PI } = Math;
function skyDome(scene: T.Scene, u: Weather) {
  const dome = new T.Mesh(
    new T.SphereGeometry(1200, 28, 14),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { ...u },
      vertexShader: `
      varying vec3 dir;
      void main() {
        dir=position;
        gl_Position = projectionMatrix*viewMatrix*vec4(position + cameraPosition,1.);
      }`,
      fragmentShader: `
      uniform float dusk, fogMix, time, night, aurora;
      varying vec3 dir;
      uniform vec3 air;
      float seed(vec2 p){return fract(sin(dot(p,vec2(13.074,97.112)))*5791.22);}
      void main(){
        vec3 d=normalize(dir);
        vec3 middle=mix(vec3(.23,.722,.938),vec3(.95,.49,.475),dusk);
        vec3 zenith=mix(vec3(.052,.415,.796),vec3(.102,.148,.432),dusk);
        vec3 tint=mix(air,middle,smoothstep(-.045,.33,d.y));
        tint=mix(tint,zenith,smoothstep(.21,.93,d.y));
        vec3 sun=normalize(vec3(-.67,.41-.25*dusk,-.79));
        float a=max(0.,dot(sun,d));
        float f=length(d-sun);
        tint+=vec3(1.,.865,.488)*(.21*pow(a,8.)+.47*pow(a,104.)+.22*pow(a,1000.));
        tint=mix(tint,vec3(1.,.989,.829),1.-smoothstep(.048,.051,f));
        vec2 sp=(d.xz/(max(.01,d.y)+.25))*110.;
        float star=step(.991,seed(floor(sp)))*(1.-smoothstep(.0,.16,length(fract(sp)-.5)));
        tint+=star*dusk*smoothstep(.24,.7,d.y)*(.6+.4*sin(time*2.+sp.x*4.));
        if(night>.001){
          vec3 sunlight=tint;
          vec3 deep=mix(vec3(.19,.14,.36),vec3(.027,.047,.169),smoothstep(.0,.82,d.y));
          tint=mix(air,deep,smoothstep(-.04,.44,d.y));
          float arc=d.y+.117*sin(d.x*5.+time*.12)+.081*sin(d.z*7.6+time*.179);
          float gauze=(1.-smoothstep(.015,.39,abs(arc-.25)))*smoothstep(.12,.26,arc);
          gauze*=.65+.17*sin(91.*d.x+18.*d.z+time*.53)+.12*sin(d.z*47.-time*.47);
          tint+=aurora*gauze*mix(vec3(.043,.732,.537),vec3(.423,.14,.716),smoothstep(.22,.45,arc));
          tint+=star*smoothstep(.0,.4,d.y)*(.79+.21*sin(time*2.+sp.x*4.));
          tint+=aurora*vec3(.97,.86,.55)*(1.-smoothstep(.066,.068,distance(d,normalize(vec3(.35,.365,-.8)))));
          tint=mix(sunlight,tint,night);
        }
        gl_FragColor=vec4(mix(tint,air,fogMix*.53),1.);
      }`,
    }),
  );
  dome.frustumCulled = false;
  dome.renderOrder = -100;
  scene.add(dome);
  return dome;
}

function ocean(scene: T.Scene, u: Weather) {
  const sea = new T.Mesh(
    new T.PlaneGeometry(2500, 2500, 1, 1),
    new T.ShaderMaterial({
      uniforms: { ...u },
      side: T.DoubleSide,
      vertexShader: `
      varying vec3 pos;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        pos=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
      fragmentShader: `
      uniform float time,dusk;
      uniform vec3 air;
      varying vec3 pos;
      float hash(vec2 p){return fract(sin(dot(p,vec2(41.37,289.1)))*44538.74);}
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
      }
      void main(){
        vec3 ray=pos-cameraPosition;
        float d=length(ray);
        vec2 xz=pos.xz;
        float cloud=noise(xz*.016);
        float swell=noise(xz*vec2(.16,.41)+vec2(time*.24,-time*.41));
        vec3 deep=mix(vec3(.06,.56,.72),vec3(.07,.8,.76),cloud);
        vec3 sea=mix(deep,vec3(.16,.83,.79),.55*smoothstep(135.,55.,abs(pos.x)));
        float waves=noise(xz*vec2(.6,1.73)+vec2(swell*1.37,time*.6));
        sea+=.025*step(swell,.52);
        float sun=pow(max(0.,dot(normalize(ray.xz),normalize(vec2(-.67,-.79)))),11.);
        float spark=smoothstep(.85-.26*sun,.91-.2*sun,waves*swell);
        sea=mix(sea,vec3(.95,1.,.95),spark);
        sea=mix(sea,vec3(.34,.36,.54)+vec3(.56,.39,.28)*sun+spark*.33,dusk*.81);
        gl_FragColor=vec4(mix(sea,air,smoothstep(60.,540.,d)*.95),1.);
      }`,
    }),
  );
  sea.rotation.x = -PI / 2;
  sea.position.z = -330;
  scene.add(sea);
  return sea;
}
function peaks(scene: T.Scene, u: Weather) {
  const rand = dice(45677);
  const g = new Batch();
  const mountain = (x: number, z: number, h: number, r: number) => {
    const count = 13;
    const w = (rand() - 0.5) * 0.62;
    const center: V = [x, h * 0.5, z];
    let low: V[] = [];
    let upper: V[] = [];
    for (let l = 0; l <= 5; l++) {
      const f = l / 5;
      upper = [];
      for (let j = 0; j < count; j++) {
        const angle = (j / count) * tau;
        const radius = r * (1 - f ** 1.48) * (0.62 + rand() * 0.5);
        const y = l === 5 ? h : f * h * (0.82 + rand() * 0.19) - (l ? 0 : 7);
        upper.push([x + f * r * w + cos(angle) * radius, y, z + sin(angle) * radius]);
      }
      if (l) {
        for (let k = 0; k < count; k++) {
          const next = (k + 1) % count;
          const snow = h > 110 && (l === 5 || (l === 4 && rand() < 0.55));
          const shade = blend(0x347377, 0x618795, rand());
          const c = snow ? 0xf2f6ff : l < 3 && h < 90 ? blend(0x277977, 0x4b9a72, rand()) : shade;
          g.tri(low[k], upper[k], upper[next], c, center);
          g.tri(low[k], low[next], upper[next], l === 4 && snow ? shade : c, center);
        }
      }
      low = upper;
    }
  };
  for (const side of [-1, 1]) {
    for (let j = -6; j < 20; j++) {
      const z = j * 65 + rand() * 25;
      const high = z > 280;
      mountain(side * (190 + rand() * 195), z, (high ? 53 : 7) + rand() * (high ? 201 : 87), 49 + rand() * 92);
    }
  }
  for (let j = -4; j <= 4; j++) {
    mountain(110 * j + rand() * 40, 905 + rand() * 40, 185 + rand() * 158, 121 + rand() * 96);
    mountain(100 * j, -225 - rand() * 240, 22 + rand() * 112, 64 + rand() * 71);
  }
  return g.mesh(pigment(u, 'far'), scene);
}
function billows(scene: T.Scene, u: Weather, compact: boolean) {
  const rand = dice(62889);
  const b = new Batch(compact);
  for (let i = 0; i < 43; i++) {
    const a = rand() * tau;
    const r = 180 + rand() * 440;
    const x = cos(a) * r;
    const z = sin(a) * r;
    const s = 12 + rand() * 24;
    const h = r * (0.12 + rand() * 0.54);
    for (let j = 0; j < 11; j++) {
      const dx = (rand() - 0.5) * 5;
      const dz = (rand() - 0.5) * 1.7;
      const w = s * (0.45 + rand() * 0.89);
      const size = w * (0.98 - Math.abs(dx) * 0.27);
      if (compact && j > 6) {
        continue;
      }
      b.oval(x + dx * s, h + size * 0.52, z + s * dz, w * 1.2, size, w, 0xffffff, 9, 6, 0.12);
    }
  }
  const m = b.mesh(pigment(u, 'cloud'), scene);
  const layer = new Batch(compact);
  for (let j = 0; j < 113; j++) {
    const x = (92 + rand() * 276) * (j % 2 ? 1 : -1);
    const z = 330 + rand() * 624;
    const s = 15 + rand() * 57;
    layer.oval(x, 47 + rand() * 23, z, s * 1.43, s * 0.48, s, 0xffffff, 9, 6, 0.18);
  }
  const bank = layer.mesh(pigment(u, 'cloud'), scene);
  return { m, bank };
}
function birds(scene: T.Scene, u: Weather) {
  const b = new Batch();
  b.oval(0, 0, 0, 0.18, 0.2, 0.78, 0xfffae4);
  b.tube([0, 0.02, 0.61], [0, -0.01, 1.07], 0.15, 0, 0xf5ad42, 5);
  const w = new Batch();
  w.quad([0, 0, -0.35], [1, 0.36, -0.46], [1, 0.4, 0.32], [0, 0, 0.45], 0xfff9ed);
  w.tri([1, 0.36, -0.46], [1, 0.4, 0.33], [2.28, 0, -0.54], 0x555b6d);
  const mat = pigment(u);
  const wing = w.mesh(mat);
  const body = b.mesh(mat);
  return Array.from({ length: 8 }, (_, i) => {
    const g = group(scene);
    const a = wing.clone();
    const m = wing.clone();
    m.scale.x = -1;
    g.add(body.clone(), a, m);
    g.scale.setScalar(0.48 + (i % 3) * 0.11);
    return { g, a, m };
  });
}
export function sky(scene: T.Scene, u: Weather, compact = false) {
  skyDome(scene, u);
  const sea = ocean(scene, u);
  const ridge = peaks(scene, u);
  const clouds = billows(scene, u, compact);
  const flock = birds(scene, u);
  const white = new T.Vector3(0.775, 0.917, 0.972);
  const gold = new T.Vector3(1, 0.782, 0.625);
  const haze = new T.Vector3(0.73, 0.845, 0.819);
  const air = new T.Vector3();
  // Cross-fade weather at biome edges. Entering a save, riding a flare,
  // or switching islands should settle immediately at the destination.
  let lastX = Infinity;
  let lastZ = Infinity;
  return (p: Point, t: number, dt: number, end: boolean) => {
    const day = wide(p.z) ? zone(p.x, p.z) : inRange(p.z) ? dayAt(p.z) : -1;
    const height = wide(p.z) ? islandHeight(p.x, p.z) : day >= 0 ? slopeHeight(day, local(p.z)) : 0;
    const field = wide(p.z);
    const change = field ? Math.abs(lastX - p.x) + Math.abs(lastZ - p.z) > 47 : day !== u.biome.value || wide(lastZ);
    lastX = p.x;
    lastZ = p.z;
    const fade = !field || change ? 1 : 1 - Math.exp(-dt * 0.55);
    u.night.value = mix(u.night.value, Number(day === 4 || day === 5), fade);
    u.aurora.value = mix(u.aurora.value, Number(day === 5), fade);
    u.biome.value = day;
    sea.position.set(day < 0 ? 0 : p.x, 0, day < 0 ? -330 : -p.z);
    ridge.visible = day < 0;
    const mist =
      day >= 0 ? [0.032, 0.244, 0.085, 0.047, 0.18, 0.027][day] : smooth(220, 285, p.z) * smooth(390, 324, p.z);
    const twilight =
      day >= 0
        ? [0.055, 0.14, 0.05, 0.67, 0.15, 0.2][day]
        : end
          ? 0.78
          : 0.28 * smooth(380, 480, p.z) * smooth(550, 518, p.z);
    u.time.value = t;
    if (change) {
      u.dusk.value = twilight;
      u.fogMix.value = mist;
    }
    u.dusk.value = mix(u.dusk.value, twilight, 1 - Math.exp(-dt * 0.78));
    u.fogMix.value = mix(u.fogMix.value, mist, 1 - Math.exp(-dt * 0.8));
    air.copy(white).lerp(gold, u.dusk.value).lerp(haze, u.fogMix.value);
    if (day === 1) air.set(0.777, 0.885, 0.766);
    if (day === 2) air.set(0.733, 0.935, 0.886);
    if (day === 4) air.set(0.141, 0.152, 0.334);
    if (day === 5) air.set(0.476, 0.609, 0.864);
    u.air.value.lerp(air, fade);
    clouds.m.visible = u.night.value < 0.985;
    clouds.m.position.set(
      sin(t * 0.013) * 60 + (day >= 0 ? p.x : 0),
      day >= 0 ? height * 0.96 : Math.max(0, p.z - 425) * 0.26,
      -p.z,
    );
    clouds.bank.visible = day < 0;
    clouds.bank.position.x = sin(t * 0.019) * 7;
    flock.forEach(({ g, a, m }, i) => {
      if (u.night.value > 0.88 || (compact && i > 3)) {
        g.visible = false;
        return;
      }
      g.visible = true;
      const angle = t * 0.098 + i * 0.41;
      const z = 53 + p.z * (day >= 0 ? 1 : 0.97) + 21 * sin(angle) + i * 2;
      const h = day >= 0 ? height + 21 + (day === 1 ? 23 : 0) : Math.max(27, (p.z - 60) * 0.21 + 43);
      place(g, 41 * cos(angle) + 15 + (day >= 0 ? p.x : 0), h + 3 * sin(angle * 3.6) - i * 1.38, z);
      g.rotation.y = angle;
      a.rotation.z = 0.34 * sin(i * 4 + t * 3.8) * smooth(0.2, 1, sin(angle * 3)) - 0.05;
      m.rotation.z = -a.rotation.z;
    });
  };
}
