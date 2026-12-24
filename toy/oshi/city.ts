import { skyline } from './skyline';
import { arcade } from './arcade';
import { food, foodBays } from './food';
import { cinema } from './cinema';
import { hotel } from './hotel';
import { overlooks } from './overlooks';
import { market } from './market';
import { promenade } from './promenade';
import { northLane } from './north-lane';
import { civic } from './civic';
import { books } from './books';
import { waterfront } from './waterfront';
import { dongmen } from './dongmen';
import { plaza } from './plaza';
import { lanterns } from './lanterns';
import * as T from 'three';
import { Reflector, BufferGeometryUtils } from 'three/addons';
import { streetPlane, basement } from './subterranean';
import { street } from './street';
import { mall } from './mall';
import { random, solids, stores } from './world';

import { texture, basic, std, sign, soft } from './materials';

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
  let grade = 0;
  const put = (g: T.BufferGeometry, m: T.Material) => {
    if (grade) g.translate(0, grade, 0);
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
  // The market passages have their own mix of food and small shops, not random chains.
  const marketShops = [
    ...foodBays,
    { x: -49, z: 20.25, id: 13 }, // flowers
    { x: -43, z: 12.75, id: 4 }, // tea
    { x: -37, z: 35.5, id: 1 }, // fruit
    { x: -50.5, z: 31, id: 11 }, // photographer
    { x: -45.5, z: 31, id: 10 }, // pickles
    { x: -38.5, z: 24, id: 8 }, // hot soy milk
  ];
  const nearby: { x: number; z: number; id: number }[] = [...marketShops];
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
  const gold = basic('#ffbb58');
  const stone = std('#67737c');
  const dark = std('#17202d');
  const wood = std('#874334');
  const green = std('#205843');
  const fruitSigns = ['鲜 切 水 果', '柳 州 酸 嘢', '冰 镇 果 串', '酸 嘢 拼 盘'].map((t, i) => {
    const bg = ['#8d2316', '#285224', '#075363', '#842844'][i];
    return basic('#fff', sign(t, '#fff5ca', bg, 512, 128));
  });
  skyline(put);
  basement(scene, cube, quad, pool, put);
  promenade(cube, quad, pool, put, lane, retail, balcony);
  northLane(cube, quad, pool, put);
  const buildCinema = cinema(cube, quad, pool, put);
  const buildHotel = hotel(cube, quad, pool, put);
  const buildMarket = market(cube, quad, pool, put);
  const buildArcade = arcade(cube, quad, pool, put, retail, lane);
  const buildBooks = books(cube, quad, pool, put, shops, retail);
  const detail = street(cube, put, pool);
  const buildFood = food(cube, quad, pool, put, detail.lantern, balcony);
  const gate = dongmen(cube, quad, pool, put);
  const buildMall = mall(cube, quad, pool, put);
  for (const s of solids) {
    grade = s.z > 123 && /^(tree|stall|planter|freight)$/.test(s.type) ? s.y : 0;
    if (
      s.type === 'arcWalk' ||
      s.type === 'basin' ||
      s.type === 'fixture' ||
      s.type === 'outing' ||
      s.type === 'callbox' ||
      buildArcade(s) ||
      buildBooks(s) ||
      buildFood(s) ||
      buildCinema(s) ||
      buildHotel(s) ||
      buildMarket(s) ||
      gate(s) ||
      buildMall(s)
    ) continue;
    const { x, z, w, d, y, h, type } = s;
    if (type === 'stall') {
      cube(iron, x, 0.48, z, w, 0.89, d);
      cube(silver, x, 0.95, z, w + 0.12, 0.08, d + 0.1);
      for (const side of [-1, 1]) for (const end of [-1, 1]) cube(silver, x + side * 1.42, 1.68, z + end * 0.82, 0.07, 1.54, 0.07);
      cube(wood, x, 2.4, z, w + 0.25, 0.22, d + 0.24);
      cube(white, x, 2.24, z, 2.9, 0.05, 1.3);
      const label = fruitSigns[Math.floor(rnd() * fruitSigns.length)];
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
        // The two north-facing rows in north-lane.ts have four and two fixed snack signs.
        // Match their bays right to left and crop the original shop names off the interiors.
        if (dz === -1 && z === -104 && (x === 20 || x === 45)) {
          const interiors = x === 20 ? [1, 3, 3, 0] : [1, 0];
          const bay = length / interiors.length;
          for (let j = 0; j < interiors.length; j++) {
            const id = interiors[j];
            const u = bay * (j + 0.5) - length / 2;
            nearby.push({ x: X(u), z: Z(u), id: id + 7 });
            const ox = (id % 3) / 3 + 0.004;
            const oy = (2 - Math.floor(id / 3)) / 3 + 0.005;
            if (id === 1) {
              // Leave out the breakfast shop's printed menu between the two window panes.
              const split = u + bay * 0.08;
              quad(lane, X(u - bay * 0.21), 1.51, Z(u), bay * 0.58, 3.02, rot, 0.156, 0.231, ox, oy);
              quad(lane, X(u + bay * 0.29), 1.51, Z(u), bay * 0.42, 3.02, rot, 0.115, 0.231, ox + 0.209, oy);
              cube(wood, X(split, 0.08), 1.51, Z(u, 0.08), 0.13, 3.02, 0.12);
            } else if (id === 3 && j === 1) {
              // Dessert counter with stacked jars and six ceramic bowls.
              quad(lane, X(u), 1.96, Z(u), bay - 0.09, 2.12, rot, 0.189, 0.118, ox + 0.007, oy + 0.107);
              cube(green, X(u, 0.12), 0.48, Z(u, 0.12), bay, 0.96, 0.23);
              cube(wood, X(u, 0.17), 1, Z(u, 0.17), bay, 0.09, 0.32);
              for (let b = -2.5; b <= 2.5; b++) {
                put(
                  new T.CylinderGeometry(0.155, 0.08, 0.123, 10).translate(X(u + b * 0.59), 1.1, Z(u, 0.18)),
                  white,
                );
              }
            } else {
              const flip = x === 45;
              quad(
                lane,
                X(u),
                1.51,
                Z(u),
                bay - 0.09,
                3.02,
                rot,
                flip ? -0.325 : 0.325,
                0.231,
                flip ? ox + 0.325 : ox,
                oy,
              );
            }
            cube(wood, X(u, 0.14), 3.58, Z(u, 0.14), bay - 0.07, 1.24, 0.27, rot);
            cube(iron, X(u - bay / 2, 0.08), 2.13, Z(u - bay / 2, 0.08), 0.21, 4.26, 0.23);
          }
          // Keep the seeded storefront and blade rolls for the rest of town stable.
          for (let j = 0; j < n * 2; j++) rnd();
          continue;
        }
        const span = length / n;
        for (let j = 0; j < n; j++) {
          const u = span * (j + 0.5) - length / 2;
          const anchor = stores.find(
            (o) => Math.abs(o.z - Z(u)) < 0.1 && Math.abs(o.x - X(u, 1.425)) < 0.1 && dx === o.face,
          );
          const k = anchor ? anchor.tile : 2;
          const bay = marketShops.find((p) => Math.abs(p.x - X(u)) < 0.1 && Math.abs(p.z - Z(u)) < 0.1);
          const roll = Math.floor(rnd() * 16);
          const alt = bay ? bay.id : shopAt(X(u), Z(u), roll);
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
          if (rnd() < 0.34 && !(z < -88 && x > 0 && x < 60)) {
            const frame = rnd() < 0.5 ? dark : iron;
            if (bay) continue;
            // Take the sign from the same tile as the storefront, including the supply bakery.
            const m = anchor || alt === 6 ? shops : alt > 6 ? lane : retail;
            const id = m === shops ? k : m === lane ? alt - 7 : alt;
            const columns = m === shops ? 2 : 3;
            const tileRows = m === lane ? 3 : 2;
            const ox = (id % columns) / columns + 0.006;
            const top = 1 - Math.floor(id / columns) / tileRows;
            const height = m === lane ? 0.081 : 0.109;
            cube(frame, X(u, 1), 5.92, Z(u, 1), 0.13, 0.67, 2, rot);
            for (const e of [-1, 1]) {
              const v = u + e * 0.073;
              quad(
                m,
                X(v, 1),
                5.92,
                Z(v, 1),
                1.95,
                0.61,
                rot + (e * pi) / 2,
                1 / columns - 0.012,
                height,
                ox,
                top - height - 0.004,
              );
            }
          }
        }
      }
    }
  }
  grade = 0;
  waterfront(cube, quad, pool, put);
  const star = plaza(scene, put, pool);
  const people = civic(scene, cube, quad, pool, put);
  const fountain = (eye: T.Vector3, t: number, quality: number) => {
    star(eye, t, quality);
    people(eye, t, quality);
  };
  overlooks(cube, quad, pool, put);
  for (const z of [66]) {
    for (const x of [-6, 6]) cube(iron, x, 3.2, z, 0.6, 6.4, 0.6);
    cube(iron, 0, 6, z, 13.3, 1.6, 0.6);
    for (const f of [-1, 1]) quad(
        basic('#fff', sign(f > 0 ? '↑  五 星 广 场' : '↑  南 口 车 站', '#f4f6ed', '#116956')),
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
  return { ground, strings, fountain };
}
