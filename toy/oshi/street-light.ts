import * as T from 'three';
import { compact } from './mobile-profile';
import { solids, random } from './world';

// A linear light map in street coordinates. RGB is spill from the actual
// shop windows. Alpha records how much sky each building / cart occludes.
// It is sampled by the road itself, so no light cards float across stairs.
export function streetLight() {
  const n = compact ? 576 : 1344;
  const scale = n / 448;
  const data = new Uint8Array(n * n * 4);
  const tex = new T.DataTexture(data, n, n);
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearFilter;
  tex.needsUpdate = true;
  for (const s of solids) {
    if (s.y > 0.09 || s.y + s.h < 0.32 || s.type === 'rail' || s.type === 'tree') continue;
    const x0 = (s.x + 168) * scale - 0.5;
    const z0 = (s.z + 284) * scale - 0.5;
    const dx = s.w * scale * 0.5;
    const dz = s.d * scale * 0.5;
    const spread = scale * Math.min(s.h * 0.22 + 0.56, 2.73);
    const left = Math.max(0, Math.floor(x0 - dx - spread));
    const right = Math.min(n - 1, x0 + dx + spread);
    const end = Math.min(n - 1, z0 + dz + spread);
    for (let z = Math.max(0, Math.floor(z0 - dz - spread)); z <= end; z++) {
      const v = Math.max(0, Math.abs(z - z0) - dz);
      for (let x = left; x <= right; x++) {
        const u = Math.max(0, Math.abs(x - x0) - dx);
        const d = Math.sqrt(u * u + v * v);
        if (d >= spread) continue;
        const p = (z * n + x) * 4 + 3;
        const base = 1 - d / spread;
        const contact = Math.max(0, 1 - d / (scale * 0.65));
        data[p] = Math.max(data[p], 75 * base * base + 142 * contact * contact);
      }
    }
  }
  const color = new T.Color();
  function pool(x: number, z: number, w: number, d: number, hex: string) {
    const x0 = (x + 168) * scale - 0.5;
    const z0 = (z + 284) * scale - 0.5;
    const dx = w * scale * 0.5;
    const dz = d * scale * 0.5;
    const left = Math.max(0, Math.floor(x0 - dx));
    const right = Math.min(n - 1, x0 + dx);
    const end = Math.min(n - 1, z0 + dz);
    color.set(hex);
    for (let j = Math.max(0, Math.floor(z0 - dz)); j <= end; j++) {
      const v = (j - z0) / dz;
      for (let i = left; i <= right; i++) {
        const u = (i - x0) / dx;
        const a = 1 - u * u - v * v;
        if (a <= 0) continue;
        const p = (j * n + i) * 4;
        const b = 154 * a * a * a;
        data[p] = Math.min(255, data[p] + b * color.r);
        data[p + 1] = Math.min(255, data[p + 1] + b * color.g);
        data[p + 2] = Math.min(255, data[p + 2] + b * color.b);
      }
    }
  }
  return { tex, pool };
}

// A tiny repeatable noise field for cloud layers. Drawn at far depth so
// silhouettes, the real river panorama and the skyline all stay in front.
export function rainSky(scene: T.Scene) {
  const rng = random(315957);
  const bytes = Uint8Array.from({ length: 128 * 128 }, () => 256 * rng());
  const noise = new T.DataTexture(bytes, 128, 128, T.RedFormat);
  noise.wrapS = T.RepeatWrapping;
  noise.wrapT = T.RepeatWrapping;
  noise.magFilter = T.LinearFilter;
  noise.minFilter = T.LinearMipmapLinearFilter;
  noise.generateMipmaps = true;
  noise.needsUpdate = true;
  const uniforms = {
    grain: { value: noise },
    seconds: { value: 0 },
    horizon: { value: new T.Color('#384c68') },
    density: { value: 0 },
  };
  const dome = new T.Mesh(
    new T.BoxGeometry(2, 2, 2),
    new T.ShaderMaterial({
      name: 'Evening clouds',
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 ray;
    void main(){
      ray=position;
      vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      gl_Position=p.xyww;
    }`,
      fragmentShader: `varying vec3 ray;
    uniform sampler2D grain;
    uniform vec3 horizon;
    uniform float seconds,density;
    float soft(vec2 p){
      vec2 f=fract(p);
      return texture2D(grain,(floor(p)+f*f*(3.-2.*f)+.5)/128.).r;
    }
    void main(){
      vec3 dir=normalize(ray);
      mat2 curl=mat2(1.77,1.09,-1.09,1.77);
      vec2 uv=dir.xz/(.32+max(.0,dir.y));
      vec2 wind=vec2(.014,-.007)*seconds;
      vec2 p=uv*3.16+wind;
      float n=.49*soft(p);
      p=curl*p+n;
      n+=.26*soft(p+wind);
      p=curl*p+n;
      n+=.145*soft(p);
      p=curl*p;
      n+=.072*soft(p)+.033*soft(curl*p);
      float falloff=smoothstep(.02,.43,dir.y);
      float billow=smoothstep(.18,.81,n);
      vec3 mist=mix(vec3(.073,.135,.23),vec3(.33,.493,.695),billow);
      mist*=1.-.62*max(dir.y,0.);
      mist*=1.-.45*density;
      vec3 col=mix(horizon,mix(mist,horizon,.16),falloff);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  // Same far depth as the river horizon (order 10), which blends over us.
  dome.renderOrder = 8;
  dome.frustumCulled = false;
  scene.add(dome);
  return (t: number, rain: number, fog: T.Color) => {
    uniforms.seconds.value = t;
    uniforms.density.value = rain;
    uniforms.horizon.value.copy(fog);
  };
}
