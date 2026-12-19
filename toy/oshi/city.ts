import { lanterns } from './lanterns';
import * as T from 'three';
import { Reflector, BufferGeometryUtils } from 'three/addons';
import { streetPlane, basement } from './subterranean';
import { street } from './street';
import { mall } from './mall';
import { random, solids, stores } from './world';

import { texture, paint, basic, std, sign, soft } from './materials';

const pi = Math.PI;
function wet(scene: T.Scene) {
  const mesh = new Reflector(streetPlane(), {
    textureWidth: 640,
    textureHeight: 360,
    multisample: 0,
    clipBias: 0.003,
    shader: {
      name: 'Rain',
      uniforms: {
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        color: { value: null },
        slab: { value: null },
        norm: { value: null },
        rough: { value: null },
        mirrors: { value: 1 },
      },
      vertexShader: `uniform mat4 textureMatrix;
 varying vec4 proj; varying vec2 uvw; varying float depth;
 void main(){proj=textureMatrix*vec4(position,1.);uvw=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);depth=gl_Position.w;}`,
      fragmentShader: `uniform sampler2D tDiffuse,slab,norm,rough;
 uniform float mirrors;
 varying vec4 proj;varying vec2 uvw;varying float depth;
 void main(){
 vec2 uv=uvw/4.;
 vec2 n=texture2D(norm,uv).rg-.5;
 vec3 pavement=texture2D(slab,uv).rgb;
 float film=clamp((.68-texture2D(rough,uv*.53).r)*3.,.08,.85);
 vec2 f=fract(uvw*vec2(1.35,2.7));
 float edge=smoothstep(.001,.02,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
 vec3 ref=vec3(.066,.106,.145);
 if(mirrors>.5){
 vec2 screen=proj.xy/proj.w;
 vec2 st=screen+n*vec2(.056,.14)*(1.3-film);
 ref=texture2D(tDiffuse,st).rgb*.4;
 for(int i=1;i<=3;i++){vec2 k=vec2(.0006,.004)*float(i);ref+=(texture2D(tDiffuse,st+k).rgb+texture2D(tDiffuse,st-k).rgb)*.1;}
 }
 float fres=clamp(depth/18.,0.,1.);
 vec3 rgb=pavement*vec3(.21,.28,.38)+ref*(.13+.52*film+.23*fres);
 rgb*=mix(.52,1.,edge);
 gl_FragColor=vec4(mix(rgb,vec3(.043,.085,.14),smoothstep(28.,88.,depth)),1.);
 #include <colorspace_fragment>
 }`,
    },
  });
  const u = (mesh.material as T.ShaderMaterial).uniforms;
  u.slab.value = texture('concrete_floor_02_diff_1k.jpg');
  u.norm.value = texture('concrete_floor_02_nor_gl_1k.jpg', false);
  u.rough.value = texture('concrete_floor_02_rough_1k.jpg', false);
  const mirror = mesh.onBeforeRender.bind(mesh);
  mesh.onBeforeRender = (...args) => {
    if (u.mirrors.value) mirror(...args);
  };
  mesh.position.z = 15;
  mesh.rotation.x = -pi / 2;
  scene.add(mesh);
  return (quality: number) => {
    u.mirrors.value = quality > 0 ? 1 : 0;
  };
}
export function city(scene: T.Scene) {
  const rnd = random(314159);
  scene.background = new T.Color('#506584');
  scene.fog = new T.FogExp2('#384c68', 0.019);
  scene.add(new T.HemisphereLight('#d0e6ff', '#f6b894', 1.55));
  const sun = new T.DirectionalLight('#fff2e3', 2.04);
  sun.position.set(6, 11, 7);
  scene.add(sun);
  const rim = new T.DirectionalLight('#8ddcff', 1.35);
  rim.position.set(-4, 6, -7);
  scene.add(rim);
  const ground = wet(scene);
  const batches = new Map<T.Material, T.BufferGeometry[]>();
  const put = (g: T.BufferGeometry, m: T.Material) => {
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
    if (!batches.has(m)) batches.set(m, []);
    batches.get(m)!.push(g);
  };
  const cube = (m: T.Material, x: number, y: number, z: number, w: number, h: number, d: number, rot = 0) => put(new T.BoxGeometry(w, h, d).rotateY(rot).translate(x, y, z), m);
  const quad = (
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    rot = 0,
    rx = 1,
    ry = 1,
    ox = 0,
    oy = 0,
  ) => {
    const g = new T.PlaneGeometry(w, h).rotateY(rot).translate(x, y, z);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < 4; i++) uv.setXY(i, ox + uv.getX(i) * rx, oy + uv.getY(i) * ry);
    put(g, m);
  };
  const lamps = new T.MeshBasicMaterial({
    map: soft,
    transparent: true,
    opacity: 0.32,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexColors: true,
  });
  const pool = (x: number, y: number, z: number, w: number, d: number, color: string) => {
    const g = new T.PlaneGeometry(w, d).rotateX(-pi / 2).translate(x, y, z);
    g.setAttribute('color', new T.Float32BufferAttribute(Array(4).fill(new T.Color(color).toArray()).flat(), 3));
    put(g, lamps);
  };
  const flats = basic('#ecf2ff', texture('flats.png'));
  const shops = basic('#ffefe5', texture('shops.png'));
  const retail = basic('#fff5f0', texture('retail.png'));
  const lane = basic('#fff5f1', texture('lane.png'));
  const balcony = basic('#e2eafa', texture('balcony.png'));
  const nearby: { x: number; z: number; id: number }[] = [];
  // Shops that share a sight line should have distinct signs, including the opposite pavement.
  const shopAt = (x: number, z: number, id: number) => {
    const busy = nearby.filter((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 19 * 19).map((p) => p.id);
    for (let i = 0; i < 16 && busy.includes(id); i++) id = (id + 5) % 16;
    nearby.push({ x, z, id });
    return id;
  };
  const iron = std('#243143');
  const silver = std('#758797');
  const white = basic('#ffefd1');
  const teal = basic('#58f3ee');
  const gold = basic('#ffbb58');
  const stone = std('#67737c');
  const dark = std('#17202d');
  const wood = std('#874334');
  const green = std('#205843');
  const strips = [
    '炒 螺 蛳',
    '柳 州 小 吃',
    '夜 市',
    '金 鱼 巷',
    '宾 馆',
    '烧 烤',
    '手 打 柠 檬 茶',
    '牛 杂',
    '卷 粉',
    '手 机 维 修',
    '桌 球',
    '茶 楼',
  ].map((t, i) => basic(
      '#ffffff',
      sign(t, ['#fff8df', '#ffe088', '#affeff'][i % 3], ['#a32216', '#5e1b20', '#075363'][i % 3], 512, 144),
    ),);
  const high = basic(
    '#c9def8',
    paint(512, 512, (c) => {
      c.fillStyle = '#1e3248';
      c.fillRect(0, 0, 512, 512);
      for (let x = 0; x < 16; x++) for (let y = 0; y < 12; y++) {
          c.fillStyle = rnd() < 0.2 ? (rnd() < 0.6 ? '#ffd595' : '#92c0d3') : '#30465b';
          c.fillRect(x * 32 + 4, y * 43 + 6, 25, 26);
        }
    }),
  );
  for (let i = 0; i < 48; i++) {
    const r = 186 + rnd() * 18;
    const a = (i / 48) * 2 * pi;
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    const h = 32 + rnd() * 65;
    if (z < 132) cube(high, x, h / 2, z, 23, h, 26);
  }
  basement(scene, cube, quad, pool, put);
  const detail = street(cube, put, pool);
  const buildMall = mall(cube, quad, pool, put);
  for (const s of solids) {
    if (s.type === 'fixture' || buildMall(s)) continue;
    const { x, z, w, d, y, h, type } = s;
    if (type === 'stall') {
      cube(iron, x, 0.48, z, w, 0.89, d);
      cube(silver, x, 0.95, z, w + 0.12, 0.08, d + 0.1);
      for (const side of [-1, 1]) for (const end of [-1, 1]) cube(silver, x + side * 1.42, 1.68, z + end * 0.82, 0.07, 1.54, 0.07);
      cube(wood, x, 2.4, z, w + 0.25, 0.22, d + 0.24);
      cube(white, x, 2.24, z, 2.9, 0.05, 1.3);
      const label = strips[Math.floor(rnd() * strips.length)];
      for (const side of [-1, 1]) quad(label, x, 2.18, z + side * 1.07, 3.17, 0.58, side < 0 ? pi : 0);
      detail.cart(x, z);
      pool(x, 0.02, z, 8, 7, '#ff942a');
    } else if (type === 'tree') {
      cube(stone, x, 0.28, z, w, 0.55, d);
      cube(green, x, 0.6, z, w, 0.2, d);
      detail.canopy(s);
      cube(gold, x, 0.42, z, w + 0.01, 0.04, d + 0.01);
    } else if (type === 'bridge' || type === 'column') {
      cube(stone, x, y + h / 2, z, w, h, d);
    } else {
      cube(dark, x, h / 2, z, w, h, d);
      cube(iron, x, 4.4, z, w + 0.6, 0.34, d + 0.6);
      cube(stone, x, h, z, w + 0.4, 0.45, d + 0.4);
      for (let i = 0; i < 4; i++) {
        const rot = (i * pi) / 2;
        const dx = Math.round(Math.sin(rot));
        const dz = Math.round(Math.cos(rot));
        const length = i % 2 ? d : w;
        const dep = i % 2 ? w : d;
        const X = (u: number, v = 0) => x + dx * (dep / 2 + 0.025 + v) + dz * u;
        const Z = (u: number, v = 0) => z + dz * (dep / 2 + 0.025 + v) - dx * u;
        if (Math.abs(X(0)) > 150.5 || Z(0) < -120.5 || Z(0) > 153 || length < 3) continue;
        const bright = Math.floor(x * 7 + z * 11 + w * 13) % 3 !== 0;
        const rows = Math.max(1, Math.round((h - 4.4) / 3.35));
        quad(
          bright ? balcony : flats,
          X(0),
          h / 2 + 2.2,
          Z(0),
          length,
          h - 4.4,
          rot,
          Math.max(1, Math.round(length / 4.3)) * 0.25,
          rows * 0.25,
          Math.floor(rnd() * 4) * 0.25,
          0,
        );
        if (bright) for (let k = 4; k < rows; k += 4) {
            cube(stone, X(0, 0.03), 4.4 + ((h - 4.4) * k) / rows, Z(0, 0.03), length, 0.13, 0.26, rot);
          }
        const n = Math.max(1, Math.round(length / 6.6));
        const span = length / n;
        for (let j = 0; j < n; j++) {
          const u = span * (j + 0.5) - length / 2;
          const anchor = stores.find(
            (o) => Math.abs(o.z - Z(u)) < 0.1 && Math.abs(o.x - X(u, 1.425)) < 0.1 && dx === o.face,
          );
          const k = anchor ? anchor.tile : 2;
          const alt = shopAt(X(u), Z(u), Math.floor(rnd() * 16));
          if (anchor) {
            cube(iron, X(u, 0.45), 0.47, Z(u, 0.45), 2.34, 0.93, 0.84, rot);
            cube(basic(anchor.color), X(u, 0.45), 0.97, Z(u, 0.45), 2.36, 0.075, 0.87, rot);
            quad(
              basic('#fff', sign('免费补给\u3000＋', anchor.color, '#112333', 512, 128)),
              X(u, 0.89),
              0.56,
              Z(u, 0.89),
              1.96,
              0.49,
              rot,
            );
            for (const side of [-1, 1]) cube(
                basic(anchor.color),
                X(u + span * 0.47 * side, 0.09),
                2.16,
                Z(u + span * 0.47 * side, 0.09),
                0.045,
                4.32,
                0.12,
                rot,
              );
          }
          if (!anchor && alt > 6) {
            const id = alt - 7;
            quad(
              lane,
              X(u),
              2.13,
              Z(u),
              span - 0.1,
              4.26,
              rot,
              0.326,
              0.324,
              (id % 3) / 3 + 0.003,
              (2 - Math.floor(id / 3)) / 3 + 0.005,
            );
            pool(
              X(u, 1.14),
              0.016,
              Z(u, 1.14),
              dx ? 8 : span * 1.5,
              dx ? span * 1.5 : 8,
              id === 2 ? '#76a9ff' : id === 8 ? '#70f9ff' : id === 3 ? '#8ade74' : '#f68228',
            );
          } else if (!anchor && alt !== 6) {
            quad(
              retail,
              X(u),
              2.13,
              Z(u),
              span - 0.1,
              4.26,
              rot,
              0.323,
              0.49,
              (alt % 3) / 3 + 0.005,
              alt < 3 ? 0.505 : 0.005,
            );
            if ([1, 3, 5].includes(alt)) pool(
                X(u, 1.23),
                0.017,
                Z(u, 1.23),
                dx ? 9 : span * 1.5,
                dx ? span * 1.5 : 9,
                alt === 3 ? '#8aeaff' : alt === 5 ? '#ef3594' : '#ff992b',
              );
          } else quad(
              shops,
              X(u),
              2.13,
              Z(u),
              span - 0.1,
              4.26,
              rot,
              0.495,
              0.495,
              (k % 2) * 0.5 + 0.002,
              k < 2 ? 0.502 : 0.002,
            );
          cube(iron, X(u - span / 2, 0.08), 2.13, Z(u - span / 2, 0.08), 0.21, 4.26, 0.23);
          if (k !== 2) pool(
              X(u, 0.88),
              0.015,
              Z(u, 0.88),
              dx ? 9 : span * 1.7,
              dx ? span * 1.7 : 9,
              k === 1 ? '#53ccff' : '#ff852d',
            );
          if (rnd() < 0.34) {
            const m = strips[Math.floor(rnd() * strips.length)];
            cube(dark, X(u, 1), 5.92, Z(u, 1), 0.13, 0.95, 2, rot);
            for (const e of [-1, 1]) quad(m, X(u + e * 0.073, 1), 5.92, Z(u + e * 0.073, 1), 2, 0.95, rot + (e * pi) / 2);
          }
        }
      }
    }
  }
  for (const f of [-1, 1]) {
    for (let i = -22; i <= 22; i += 2) if (f === 1 || Math.abs(Math.abs(i) - 17) > 1.5) cube(iron, i, 5, f * 2.33, 0.07, 1, 0.07);
    for (const y of [4.72, 5.07, 5.46]) {
      if (f === 1) cube(silver, 0, y, 2.33, 46, 0.07, 0.08);
      else for (const [cx, w] of [
          [-21, 4],
          [0, 30],
          [21, 4],
        ]) cube(silver, cx, y, -2.33, w, 0.07, 0.08);
    }
    cube(teal, 0, 4.2, f * 2.41, 46, 0.04, 0.05);
    const title = basic('#fff', sign('★   柳 州   ·   五 星 街   ★', '#ffeac2', '#a62923'));
    quad(title, 0, 4.97, f * 2.49, 10, 1.8, f === 1 ? 0 : pi);
  }
  for (const z of [-58, 66]) {
    for (const x of [-6, 6]) cube(iron, x, 3.2, z, 0.6, 6.4, 0.6);
    cube(iron, 0, 6, z, 13.3, 1.6, 0.6);
    for (const f of [-1, 1]) quad(
        basic('#fff', sign('柳 州 五 星 步 行 街', '#fff0b0', '#b53927')),
        0,
        6,
        z + f * 0.31,
        13,
        1.55,
        f < 0 ? pi : 0,
      );
  }
  const strings = lanterns(scene, detail.lantern, iron);
  for (const [m, geos] of Array.from(batches)) {
    const mesh = new T.Mesh(BufferGeometryUtils.mergeGeometries(geos), m);
    scene.add(mesh);
  }
  return { ground, strings };
}
