import * as T from 'three';
import { basic, std, paint, soft } from './materials';
import { random } from './world';

type Emit = (geo: T.BufferGeometry, m: T.Material) => void;
type Pool = (x: number, y: number, z: number, w: number, d: number, color: string) => void;
type XY = [number, number];
const pi = Math.PI;
const tau = pi * 2;
const ochre = '#ffdd94';
const periwinkle = '#9892ff';

// Two very different surfaces meet at the upper point of the star. The void
// between the red sheet and the stone is open all the way through.
let starModel:T.Group | undefined;
export function monument(scene: T.Object3D) {
  if (starModel) {
    const copy = starModel.clone();
    scene.add(copy);
    return copy;
  }
  const group = new T.Group();
  group.rotation.y = -0.117;
  scene.add(group);
  const rng = random(23632);
  const granite = paint(512, 512, (c, w, h) => {
    const pixels = c.createImageData(w, h);
    const grain = Array.from({ length: 128 * 128 }, () => rng());
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = 4 * (y * w + x);
        const fleck = rng();
        const val =
          143 +
          grain[Math.floor(y / 4) * 128 + Math.floor(x / 4)] * 42 +
          Math.sin(x * 0.046 + Math.cos(y * 0.066)) * 9 +
          Math.sin(x * 0.29 + y * 0.13) * 6 +
          fleck * 48 -
          (fleck < 0.11 ? 80 : 0);
        pixels.data[i] = val + 16;
        pixels.data[i + 1] = val * 0.76;
        pixels.data[i + 2] = val * 0.63;
        pixels.data[i + 3] = 255;
      }
    c.putImageData(pixels, 0, 0);
  }, true);
  granite.wrapS = T.RepeatWrapping;
  granite.wrapT = T.RepeatWrapping;
  const mineral = new T.MeshStandardMaterial({
    map: granite,
    bumpMap: granite,
    bumpScale: 0.047,
    roughness: 0.84,
    side: T.DoubleSide,
    flatShading: true,
    vertexColors: true,
  });
  const outline: XY[] = [
    [-0.12, 7.5],
    [0.14, 7.91],
    [0.81, 8.05],
    [1.24, 7.97],
    [1.65, 7.76],
    [2.05, 7.72],
    [2.58, 7.38],
    [2.53, 7.04],
    [2.86, 6.81],
    [2.84, 6.51],
    [3.03, 6.05],
    [2.91, 5.71],
    [3.06, 5.11],
    [2.92, 4.83],
    [2.99, 4.15],
    [2.81, 3.72],
    [2.7, 2.9],
    [2.53, 2.21],
    [1.29, 2.21],
    [0.94, 3.45],
    [0.48, 4.41],
    [1.98, 5.96],
    [0.32, 5.93],
  ];
  const pos: number[] = [];
  const uv: number[] = [];
  const colors: number[] = [];
  const n = outline.length;
  const triangle = (a: T.Vector3, b: T.Vector3, c: T.Vector3, tint: number) => {
    const side = Math.abs(a.z - b.z) > 0.6 || Math.abs(b.z - c.z) > 0.6;
    for (const q of [a, b, c]) {
      pos.push(q.x, q.y, q.z);
      uv.push((side ? q.z + q.x * 0.25 : q.x) * 0.44, q.y * 0.44);
      colors.push(tint, tint, tint);
    }
  };
  const ring = outline.map(([x, y]) => new T.Vector3(x, y, (rng() - 0.5) * 0.25));
  for (const face of [-1, 1]) {
    const ridge = outline.map(([x, y], i) => {
      const thin = i === 0 || i === 21 || i === 20;
      return new T.Vector3(
        x + (1.5 - x) * (thin ? 0.014 : 0.03 + rng() * 0.067),
        y + (5 - y) * (thin ? 0.008 : rng() * 0.041),
        face * (0.32 + rng() * 0.34),
      );
    });
    const cap = outline.map(([x, y], i) => {
      const sx = i >= 20 ? 1.65 : 1.97;
      return new T.Vector3(x + (sx - x) * 0.172, y + (5.2 - y) * 0.09, face * (0.664 + rng() * 0.24));
    });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      for (const [a, b] of [
        [ring, ridge],
        [ridge, cap],
      ]) {
        triangle(a[i], a[j], b[j], 0.82 + rng() * 0.21);
        triangle(a[i], b[j], b[i], 0.84 + rng() * 0.22);
      }
    }
    for (const [i, j, k] of T.ShapeUtils.triangulateShape(
      cap.map((v) => new T.Vector2(v.x, v.y)),
      [],
    )) {
      triangle(cap[i], cap[j], cap[k], 0.94 + rng() * 0.11);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  group.add(new T.Mesh(geo, mineral));
  const red: number[] = [];
  const shade: number[] = [];
  const edge: XY[] = [
    [-0.1, 7.57],
    [-1.4, 5.92],
    [-3.41, 5.91],
    [-2.37, 4.47],
    [-2.03, 2.21],
    [-1.13, 4.47],
  ];
  for (const side of [1, -1]) {
    const middle = new T.Vector3(-1.65, 5.27, 0.71 * side);
    const band = edge.map(([x, y], i) => new T.Vector3(x, y, [0.035, 0.23, 0.048, 0.3, 0.11, 0.095][i] * side));
    const plate = (a: T.Vector3, b: T.Vector3, c: T.Vector3, paintColor: string) => {
      const color = new T.Color(paintColor);
      for (const q of [a, b, c]) {
        red.push(q.x, q.y, q.z);
        shade.push(color.r, color.g, color.b);
      }
    };
    for (let i = 0; i < band.length; i++) {
      const a = band[i];
      const b = band[(i + 1) % band.length];
      plate(a, b, middle, ['#f52414', '#ff4026', '#c3110a', '#ff2d15', '#d31911', '#ff5732'][i]);
      const c = a.clone();
      c.z = 0;
      const d = b.clone();
      d.z = 0;
      plate(a, c, b, '#b7120d');
      plate(b, c, d, '#aa140e');
    }
  }
  const sheet = new T.BufferGeometry();
  sheet.setAttribute('position', new T.Float32BufferAttribute(red, 3));
  sheet.setAttribute('color', new T.Float32BufferAttribute(shade, 3));
  sheet.computeVertexNormals();
  group.add(
    new T.Mesh(
      sheet,
      new T.MeshStandardMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        roughness: 0.31,
        metalness: 0.16,
        emissive: '#821407',
        emissiveIntensity: 0.74,
        flatShading: true,
      }),
    ),
  );
  // Cache the sculpture only. The fountain and the street glow stay outside.
  starModel = group.clone();
  return group;
}

function water(scene: T.Scene) {
  // Each point is one bead of a ballistic jet. Draw all streams in one pass.
  const data: number[] = [];
  const emission: number[] = [];
  const rng = random(2077);
  for (let i = 0; i < 36; i++) {
    const angle = (i * tau) / 36;
    for (let j = 0; j < 46; j++) {
      data.push(angle, (j + rng()) / 46, rng());
      emission.push(Math.sin(angle), Math.cos(angle), i % 3 === 0 ? 1 : 0);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(data, 3));
  geo.setAttribute('emit', new T.Float32BufferAttribute(emission, 3));
  const mat = new T.ShaderMaterial({
    uniforms: { clock: { value: 0 }, size: { value: 1 } },
    blending: T.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    vertexShader: `
    attribute vec3 emit;
    uniform float clock;
    uniform float size;
    varying vec4 tint;
    void main(){
       float a=position.x;
       float t=fract(position.y+clock*(1.08+.15*position.z));
       float d=position.z-.5;
       float h=.38+.36*emit.z+.27*(.5+.5*cos(clock*2.35+a*4.));
       float r=3.91-1.04*t+.066*d;
       vec3 pos=vec3(emit.x*r,.435+4.*h*t*(1.-t)+d*.089,emit.y*r);
       vec4 mv=modelViewMatrix*vec4(pos,1.);
       gl_Position=projectionMatrix*mv;
       gl_PointSize=clamp(size*(1.+d*.36)/(-mv.z),1.05,11.);
       float blue=.5+.5*sin(a*3.+clock*.87);
       vec3 hue=mix(vec3(1.,.28,.12),vec3(.32,.49,1.),blue);
       tint=vec4(mix(hue,vec3(.86,.97,1.),.28*sin(3.14*t)),.7);
    }`,
    fragmentShader: `varying vec4 tint;
    void main(){
       float r=length(gl_PointCoord-.5);
       gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.12,.51,r)));
    }`,
  });
  const jets = new T.Points(geo, mat);
  jets.frustumCulled = false;
  scene.add(jets);
  return (t: number, near: boolean) => {
    jets.visible = near;
    mat.uniforms.clock.value = t;
    mat.uniforms.size.value = window.innerHeight * 0.069;
  };
}

function engraving() {
  return basic(
    '#fff',
    paint(1024, 128, (ctx, w, h) => {
      const ground = ctx.createLinearGradient(0, 0, 0, h);
      ground.addColorStop(0, '#443c3b');
      ground.addColorStop(1, '#191c21');
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, w, h);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.font = '900 82px Microsoft YaHei,sans-serif';
      ctx.shadowColor = '#090809';
      ctx.shadowOffsetY = 6;
      ctx.shadowBlur = 3;
      const brass = ctx.createLinearGradient(0, 20, 0, 100);
      brass.addColorStop(0, '#fff1c4');
      brass.addColorStop(0.72, '#ca9260');
      brass.addColorStop(1, '#ffdfaa');
      ctx.fillStyle = brass;
      ctx.fillText('爱国  敬业  诚信  友善', 512, 65, 942);
    }),
  );
}
export function plaza(scene: T.Scene, emit: Emit, pool: Pool) {
  const group = monument(scene);
  const jets = water(scene);
  const dark = std('#252630');
  const rock = std('#796f68');
  const edges = std('#b69768');
  const light = basic(ochre);
  const indigo = basic(periwinkle);
  const low = basic('#4e5361');
  const brass = std('#a68859');
  const sign = engraving();
  const surround = std('#59524b');
  const ring = (r: number, w: number, y: number, m: T.Material) => emit(new T.TorusGeometry(r, w, 6, 96).rotateX(pi * 0.5).translate(0, y, 0), m);
  const disk = (r: number, h: number, y: number, m: T.Material, top = r, n = 72) => emit(new T.CylinderGeometry(top, r, h, n).translate(0, y + h * 0.5, 0), m);
  // Brass inlaid pavement with five rays that give the two overlooks a clear landmark.
  for (const r of [4.3, 4.39, 5.6, 7.8, 7.93]) ring(r, 0.022, 0.013, edges);
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5;
    for (const d of [-1, 1]) {
      const near = 4.41;
      const far = 7.8;
      const b = a + d * 0.51;
      const x = (near * Math.sin(b) + far * Math.sin(a)) * 0.5;
      const z = (near * Math.cos(b) + far * Math.cos(a)) * 0.5;
      const dx = far * Math.sin(a) - near * Math.sin(b);
      const dz = far * Math.cos(a) - near * Math.cos(b);
      emit(
        new T.BoxGeometry(0.077, 0.014, Math.hypot(dx, dz)).rotateY(Math.atan2(dx, dz)).translate(x, 0.012, z),
        edges,
      );
    }
  }
  disk(4.21, 0.14, 0, surround);
  disk(4.07, 0.31, 0.13, dark);
  disk(3.98, 0.046, 0.403, basic('#273e62'));
  for (const r of [3.1, 3.91]) ring(r, 0.039, 0.456, indigo);
  ring(4.12, 0.105, 0.4, rock);
  ring(4.08, 0.024, 0.27, light);
  disk(2.58, 0.7, 0.42, dark, 2.51);
  disk(2.54, 1.04, 1.1, surround, 2.87, 12);
  for (let i = 0; i < 9; i++) ring(2.53 + 0.038 * i, 0.03, 1.16 + i * 0.114, low);
  disk(2.9, 0.124, 2.105, dark, 2.83);
  disk(2.84, 0.031, 2.225, brass, 2.84);
  ring(2.55, 0.041, 1.06, indigo);
  for (const side of [1, -1]) {
    emit(new T.BoxGeometry(4.35, 0.62, 0.62).translate(0, 1.68, 2.23 * side), dark);
    emit(new T.PlaneGeometry(4.25, 0.545).rotateY(side === 1 ? 0 : pi).translate(0, 1.68, 2.546 * side), sign);
  }
  for (let i = 0; i < 36; i++) {
    const a = (i * tau) / 36;
    const x = Math.sin(a);
    const z = Math.cos(a);
    const glow = i % 3 ? indigo : light;
    emit(new T.CylinderGeometry(0.045, 0.046, 0.09, 8).translate(x * 3.89, 0.493, z * 3.89), glow);
    for (let k = 0; k < 2; k++) {
      const b = a + (k * tau) / 72;
      const r = 4.142;
      emit(
        new T.TorusGeometry(0.158, 0.017, 4, 8, pi).rotateY(b).translate(Math.sin(b) * r, 0.77, Math.cos(b) * r),
        brass,
      );
      emit(
        new T.CylinderGeometry(0.019, 0.017, 0.34, 5).translate(
          Math.sin(b + 0.038) * r,
          0.612,
          Math.cos(b + 0.038) * r,
        ),
        brass,
      );
    }
  }
  ring(4.142, 0.015, 0.589, brass);
  for (const k of [-1, 1]) {
    pool(-1, 0.044, k * 3.5, 9, 8, '#ed4935');
    pool(2, 0.045, k * 3.5, 6.5, 9, '#915fff');
  }
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      color: '#ff4931',
      blending: T.AdditiveBlending,
      opacity: 0.24,
      depthWrite: false,
    }),
  );
  glow.position.set(-1.72, 5.33, 0.17);
  glow.scale.setScalar(9);
  group.add(glow);
  return (eye: T.Vector3, t: number, quality: number) => {
    group.visible = Math.abs(eye.x) + Math.abs(eye.z) < 132;
    jets(t, !!quality && eye.x * eye.x + eye.z * eye.z < 55 * 55);
    glow.visible = quality === 2 && eye.x * eye.x + eye.z * eye.z > 45;
    indigo.color.setHSL(0.66 + 0.06 * Math.cos(t * 0.69), 0.86, 0.52);
  };
}
