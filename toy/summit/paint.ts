import * as T from 'three';
import { clamp, mix } from './island';

export type V = [number, number, number];
export type Color = number | string;
const { sin, cos, PI, sqrt } = Math;
export const tau = PI * 2;
export const rgb = (c: Color) => (typeof c === 'string' ? Number.parseInt(c.slice(1), 16) : c);
export const tint = (c: Color, amount: number) => {
  const v = rgb(c);
  const f = (n: number) => Math.round(clamp(n * amount, 0, 255));
  return f(Math.floor(v / 65536)) * 65536 + f(Math.floor(v / 256) % 256) * 256 + f(v % 256);
};
export const blend = (a: number, b: number, t: number) => {
  const channel = (q: number) => Math.round(mix(Math.floor(a / q) % 256, Math.floor(b / q) % 256, clamp(t))) * q;
  return channel(65536) + channel(256) + channel(1);
};
export const mat = (c: Color) => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide });
export function place<TObj extends T.Object3D>(o: TObj, x: number, y: number, z: number) {
  o.position.set(x, y, -z);
  return o;
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  return place(g, x, y, z);
}
const tables = new Map<number, [number, number][]>();
function circle(n: number) {
  let a = tables.get(n);
  if (!a) {
    a = Array.from({ length: n }, (_, j) => [cos((j / n) * tau), sin((j / n) * tau)]);
    tables.set(n, a);
  }
  return a;
}
export class Batch {
  private compact = false;
  constructor(compact = false) {
    this.compact = compact;
  }
  xyz: number[] = [];
  colors: number[] = [];
  normals: number[] = [];
  // Coordinates here use z north. Convert only at vertex emission.
  tri(a: V, b: V, c: V, color: Color, center?: V, endColor?: Color) {
    const x = b[0] - a[0];
    const y = b[1] - a[1];
    const z = b[2] - a[2];
    const h = c[0] - a[0];
    const k = c[1] - a[1];
    const l = c[2] - a[2];
    const nx = y * l - k * z;
    const ny = z * h - l * x;
    const nz = x * k - h * y;
    const mag = sqrt(nx * nx + ny * ny + nz * nz);
    if (mag < 0.0000001) {
      return;
    }
    const facing = center ? (a[0] - center[0]) * nx + (a[1] - center[1]) * ny + (a[2] - center[2]) * nz : ny;
    const f = (facing < 0 ? -127 : 127) / mag;
    const ox = Math.round(nx * f);
    const oy = Math.round(ny * f);
    const oz = -Math.round(nz * f);
    this.xyz.push(a[0], a[1], -a[2], b[0], b[1], -b[2], c[0], c[1], -c[2]);
    this.normals.push(ox, oy, oz, ox, oy, oz, ox, oy, oz);
    const val = rgb(color);
    const r = Math.floor(val / 65536);
    const g = Math.floor(val / 256) % 256;
    const blue = val % 256;
    this.colors.push(r, g, blue, r, g, blue);
    if (endColor === undefined) {
      this.colors.push(r, g, blue);
    } else {
      const v = rgb(endColor);
      this.colors.push(Math.floor(v / 65536), Math.floor(v / 256) % 256, v % 256);
    }
  }
  quad(a: V, b: V, c: V, d: V, col: Color, center?: V) {
    this.tri(a, b, c, col, center);
    this.tri(a, c, d, col, center);
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: Color, ry = 0, rz = 0, rx = 0) {
    const center: V = [x, y, z];
    const point = (i: number, j: number, k: number): V => {
      const u = i * w;
      let v = j * h;
      let a = k * d;
      if (rx) {
        a = k * d * cos(rx) + j * h * sin(rx);
        v = j * h * cos(rx) - k * d * sin(rx);
      }
      const b = u * cos(rz) - v * sin(rz);
      return [x + b * cos(ry) + a * sin(ry), y + u * sin(rz) + v * cos(rz), z + a * cos(ry) - b * sin(ry)];
    };
    const r = 0.5;
    const a = point(-r, -r, -r);
    const b = point(r, -r, -r);
    const m = point(r, r, -r);
    const n = point(-r, r, -r);
    const p = point(-r, -r, r);
    const q = point(r, -r, r);
    const s = point(r, r, r);
    const t = point(-r, r, r);
    this.quad(a, b, m, n, c, center);
    this.quad(p, q, s, t, c, center);
    this.quad(a, p, t, n, c, center);
    this.quad(b, q, s, m, c, center);
    this.quad(n, m, s, t, c, center);
    this.quad(a, b, q, p, c, center);
  }
  tube(a: V, b: V, r: number, s: number, c: Color, n = 7, capped = true) {
    let x = b[0] - a[0];
    let y = b[1] - a[1];
    let z = b[2] - a[2];
    const length = Math.hypot(x, y, z);
    if (length < 0.00001) {
      return;
    }
    x /= length;
    y /= length;
    z /= length;
    const u = Math.hypot(x, y);
    const i = u < 0.001 ? 1 : y / u;
    const j = u < 0.001 ? 0 : -x / u;
    const center: V = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const top: V[] = [];
    const bottom: V[] = [];
    const sides = this.compact ? Math.max(4, Math.round(n * 0.59)) : n;
    for (const [m, f] of circle(sides)) {
      const dx = i * m - z * j * f;
      const dy = j * m + z * i * f;
      const dz = (x * j - y * i) * f;
      bottom.push([a[0] + r * dx, a[1] + r * dy, a[2] + r * dz]);
      top.push([b[0] + s * dx, b[1] + s * dy, b[2] + s * dz]);
    }
    for (let k = 0; k < sides; k++) {
      const l = (k + 1) % sides;
      this.quad(bottom[k], bottom[l], top[l], top[k], c, center);
      if (capped && r) {
        this.tri(bottom[k], bottom[l], a, c, center);
      }
      if (capped && s) {
        this.tri(top[k], top[l], b, c, center);
      }
    }
  }
  pole(x: number, y: number, z: number, h: number, r: number, s: number, c: Color, n = 9) {
    this.tube([x, y, z], [x, y + h, z], r, s, c, n);
  }
  oval(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: Color,
    sides = 8,
    slices = 5,
    rough = 0,
    roll = 0,
  ) {
    const center: V = [x, y, z];
    const rings = this.compact ? Math.max(3, Math.round(slices * 0.58)) : slices;
    const cols = this.compact ? Math.max(5, Math.round(sides * 0.61)) : sides;
    let prev: V[] = [];
    const u = cos(roll);
    const v = sin(roll);
    for (let row = 0; row <= rings; row++) {
      const elev = PI * (row / rings - 0.5);
      const width = cos(elev);
      const layer: V[] = [];
      for (const [ox, oz] of circle(cols)) {
        const radius = (1 + rough * sin(ox * 973 + oz * 321 + row * 37 + x + y)) * width;
        const ax = w * ox * radius;
        const ay = h * sin(elev);
        layer.push([x + ax * u - ay * v, y + ay * u + ax * v, z + d * oz * radius]);
      }
      if (row) {
        for (let j = 0; j < cols; j++) {
          const k = (j + 1) % cols;
          this.quad(prev[j], prev[k], layer[k], layer[j], c, center);
        }
      }
      prev = layer;
    }
  }
  // Static villages span the island. Split by depth so mobile GPUs only draw nearby triangles.
  zones(material: T.Material, parent: T.Object3D, limit: number) {
    const zones = new Map<number, Batch>();
    for (let i = 0; i < this.xyz.length; i += 9) {
      const z = -(this.xyz[i + 2] + this.xyz[i + 5] + this.xyz[i + 8]) / 3;
      const section = Math.floor((z + 12) / 56);
      if (!zones.has(section)) {
        zones.set(section, new Batch());
      }
      const b = zones.get(section)!;
      for (let j = i; j < i + 9; j++) {
        b.xyz.push(this.xyz[j]);
        b.normals.push(this.normals[j]);
        b.colors.push(this.colors[j]);
      }
    }
    for (const [k, b] of zones) {
      const mesh = b.mesh(material, parent);
      mesh.userData.centerZ = k * 56 + 16;
      mesh.userData.reach = limit + 34;
      mesh.geometry.computeBoundingSphere();
    }
  }
  mesh(material: T.Material, parent?: T.Object3D) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3));
    geo.setAttribute('color', new T.Uint8BufferAttribute(this.colors, 3, true));
    geo.setAttribute('normal', new T.Int8BufferAttribute(this.normals, 3, true));
    const model = new T.Mesh(geo, material);
    parent?.add(model);
    return model;
  }
}

export const uniforms = () => ({
  biome: { value: -1 },
  horizon: { value: 0 },
  night: { value: 0 },
  aurora: { value: 0 },
  shadeFrame: { value: new T.Vector3() },
  trailColor: { value: new T.Vector3(1, 0.767, 0.45) },
  focus: { value: new T.Vector3(0, -400, 0) },
  time: { value: 0 },
  dusk: { value: 0 },
  fogMix: { value: 0 },
  air: { value: new T.Vector3(0.73, 0.891, 0.943) },
  lightDir: { value: new T.Vector3(-0.58, 0.76, 0.32).normalize() },
});
export type Weather = ReturnType<typeof uniforms>;
export const fog = `
uniform vec3 air;
uniform float fogMix, dusk, night, horizon;
float veil(float d) {
  float depth = max(0., d - 17.) * (horizon > 0. ? .00285 + fogMix * .0034 : .0042 + fogMix * .009);
  float haze = 1. - exp(-pow(depth,1.45));
  if (horizon > 0.) haze=mix(haze,1.,smoothstep(310.,horizon,d));
  return haze;
}
vec3 grading(vec3 c) {
  return mix(c, c*vec3(1.03,.77,.79)+vec3(.035,.008,.05),dusk);
}
`;
export function pigment(
  u: Weather,
  type: 'plain' | 'cover' | 'grass' | 'earth' | 'far' | 'cloud' | 'face' | 'trail' | 'bloom' = 'plain',
  atlas?: T.Texture,
) {
  const ground = type === 'earth';
  const skin = type === 'face';
  const trail = type === 'trail';
  return new T.ShaderMaterial({
    uniforms: { ...u, atlas: { value: atlas || null }, expression: { value: 0 } },
    side: T.DoubleSide,
    vertexColors: true,
    vertexShader: `
      uniform float time;
      uniform vec3 lightDir;
      ${skin ? 'uniform float expression; varying vec2 features;' : ''}
      ${trail ? 'attribute float channel; varying float frost; varying vec2 track;' : ''}
      varying vec3 dyed;
      varying vec3 place;
      varying float dist;
      // Each highp float carries an exact 24-bit RGB value. This fits all
      // three dyes in instanceColor on devices with eight vertex attributes.
      #ifdef USE_INSTANCING_COLOR
        vec3 decodeRGB(float c) {
          return mod(floor(c/vec3(65536.,256.,1.)),256.)/255.;
        }
      #endif
      void main() {
        mat4 model = modelMatrix;
        vec3 paint = color;
        ${trail ? 'track=uv; frost=channel;' : ''}
        ${skin ? 'features = vec2(.25 - position.x / 18. + expression, (position.y + 1.678) / 8.);' : ''}
        #ifdef USE_INSTANCING
          model *= instanceMatrix;
          #ifdef USE_INSTANCING_COLOR
            // Magenta marks scarf fabric. Green to cyan marks dark to
            // light feather blends. All other pigments stay untouched.
            if (color.g<.001 && abs(color.r-color.b)<.001) paint=decodeRGB(instanceColor.r)*color.r;
            if (color.g>.999 && color.r<.001) paint=mix(decodeRGB(instanceColor.g),decodeRGB(instanceColor.b),color.b);
          #endif
        #endif
        vec4 p=model*vec4(position,1.);
        vec3 n=normalize(mat3(model)*normal);
        float day=max(dot(lightDir,n),0.);
        vec3 soft = vec3(.67,.73,.825) + .097*n.y;
        vec3 lit = paint * (soft + vec3(.39,.32,.225)*day);
        ${
          type === 'grass'
            ? `
          float breeze=sin(time*2.1 + p.x*.33 + p.z*.61) * .08 + .06;
          p.x+=breeze*step(.55,color.r+color.g);
          lit = color * (1.+.3*breeze);
        `
            : ''
        }
        ${type === 'cloud' ? 'lit=mix(vec3(.70,.83,.93),vec3(1.,.997,.945),smoothstep(-.51,.77,n.y*.65+day*.45));' : ''}
        vec4 view=viewMatrix*p;
        dyed=${type === 'bloom' ? 'paint*1.19+vec3(.025,.05,.061)' : 'lit'};
        place=p.xyz;
        dist=length(view.xyz);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader: `
      uniform sampler2D atlas;
      ${skin ? 'varying vec2 features;' : ''}
      uniform vec3 focus;
      uniform float biome;
      ${trail ? 'varying float frost; varying vec2 track; uniform vec3 trailColor,shadeFrame;' : ''}
      varying vec3 dyed;
      varying vec3 place;
      varying float dist;
      ${fog}
      void main() {
        vec3 c=dyed;
        ${skin ? 'c *= texture2D(atlas,features).rgb;' : ''}
        ${
          type === 'cover'
            ? `
        vec3 look=focus-cameraPosition;
        vec3 ray=place-cameraPosition;
        float a = dot(look,ray)/max(.01,dot(look,look));
        if(a<1. && a>=0.){
          float t=length(ray-a*look);
          float fade=smoothstep(1.05,1.29,t)*smoothstep(1.25,1.63,dist);
          float cut = 1.-smoothstep(.94,1.,a);
          float grain=fract(52.982*fract(.06711*gl_FragCoord.x+.005837*gl_FragCoord.y));
          if(grain < (1.-fade)*cut) discard;
        }`
            : ''
        }

        ${
          ground
            ? `
          vec2 uv = vec2((place.x+128.)/256., (-place.z+40.)/768.);
          vec4 map=texture2D(atlas,uv);
          float dust=1.-map.g;
          vec3 path=mix(vec3(.927,.733,.472),vec3(.68,.615,.61),smoothstep(522.,580.,-place.z));
          path += vec3(.09)*(map.b-.6);
          c=mix(c, path * (.69 + .38 * min(1.,dyed.g+.16)), dust);
          c*=mix(vec3(.48,.61,.73),vec3(1.),map.r);
        `
            : ''
        }
        ${
          trail
            ? `
          float wave=sin(place.x*1.7+place.z*.84)*sin(place.x*.66-place.z*.81);
          float grain=sin(place.x*.614+place.z*1.02)*.121+sin(place.x*2.134-place.z*2.17)*.089;
          float width=1.75+.27*sin(place.z*.17+place.x*.133);
          float offset=min(abs(track.x)-width,abs(track.y)-1.083)+grain*1.21;
          float dirt=1.-smoothstep(-.421,.57,offset);
          float wash=.694+min(.293,dot(c,vec3(.179,.223,.153)));
          c=mix(c,trailColor*(wash+wave*.026+grain*.064-.026*smoothstep(-1.72,.08,offset)),dirt);
          if(biome>4.5&&abs(frost)<4.3){
            float polish=1.-smoothstep(2.72,3.72,abs(frost)+grain);
            float haze=.34+.18*wave+.13*grain;
            float sheet=sin(place.z*.687+frost*.293)+.31*wave;
            float streak=smoothstep(.914,.999,sin(3.38*frost+1.26*sin(place.z*.18)+place.z*.036))*smoothstep(-.23,.862,sheet);
            streak+=.53*smoothstep(.963,.996,sin(place.z*1.42+frost*2.08+wave*.29))*smoothstep(.12,.81,-sheet);
            vec3 glaze=mix(vec3(.164,.571,.84),vec3(.61,.96,.97),haze+.32*streak);
            c=mix(c,glaze*wash,polish);
          }
          vec2 coord=(vec2(place.x,-place.z)-shadeFrame.xy)*shadeFrame.z+vec2(.5);
          float edge=max(abs(coord.x-.5),abs(coord.y-.5));
          float shadow=(1.-texture2D(atlas,coord).r)*(1.-smoothstep(.36,.488,edge));
          c*=mix(vec3(1.),vec3(.457,.574,.68),shadow);
          if((biome<.5||abs(biome-2.)<.5)&&place.y<1.91){
            c=mix(c,mix(vec3(.96,.825,.535),vec3(.51,.769,.475),step(1.,biome)),(1.-smoothstep(.57,1.91,place.y))*(1.-.82*dirt));
            c=mix(c,vec3(.88,1.,.947),1.-smoothstep(.08,.21,place.y+.03*wave));
          }
        `
            : ''
        }
        float f=veil(dist);
        ${type === 'far' ? 'f=min(.86, .12+dist*.0012+fogMix*.45);' : ''}
        ${type === 'cloud' ? 'f=min(.58,dist*.00047+fogMix*.5);' : ''}
        vec3 shaded=grading(c);
        if(night>.001)shaded=mix(shaded,mix(c*vec3(.72,.83,1.)+vec3(.006,.022,.049),c,1.-smoothstep(3.,48.,dist)),night);
        ${type === 'cloud' ? 'f=mix(f,1.,night);' : ''}
        gl_FragColor=vec4(mix(shaded,air,f),1.);
      }`,
  });
}
