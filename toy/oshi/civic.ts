import { fengqinggang } from './fq-mall';
import { shopping } from './storeys';
import { starCorner } from './corner';
import { streetKit } from './north-finish';
import { northDistrict } from './north-district';
import * as T from 'three';
import type { mall } from './mall';
import { pearlGardens } from './district';
import { shafts, shaftHalfWidth } from './tunnel';
import { express } from './express';
import { random } from './world';
import { basic, paint, sign, soft, std, texture } from './materials';

const pi = Math.PI;
const tau = 2 * pi;
// Two banks of cycling jets light the north edge. Their geometry stays
// behind the stone coping, leaving every metre of the dance floor playable.
function springs(scene: T.Scene) {
  const seed = random(193);
  const drops = [];
  for (let i = -11; i <= 11; i++) {
    for (let j = 0; j < 144; j++) drops.push((j % 2 ? -i : i) * 1.23 + seed() * 0.11, seed(), seed());
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(drops, 3));
  const m = new T.ShaderMaterial({
    depthWrite: false,
    blending: T.AdditiveBlending,
    transparent: true,
    uniforms: { time: { value: 0 } },
    vertexShader: `
    uniform float time;
    varying vec3 tint;
    void main(){
      float x=position.x;
      float wave=.5+.5*sin(2.1*time-.67*abs(x));
      float u=fract(position.y+time*.64);
      float h=4.*u*(1.-u)*(1.1+wave*wave*4.3)*(.80+.35*position.z);
      float dx=cos(position.z*53.)*(.05+.35*u);
      vec4 p=modelViewMatrix*vec4(x+dx,1.02+h,-210.+u*2.4+position.z*.33,1.);
      tint=mix(vec3(.07,.77,1.),vec3(1.,.23,.57),wave)*(1.-smoothstep(20.,86.,-p.z));
      gl_PointSize=clamp(94./(-p.z),1.,8.);
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader: `
    varying vec3 tint;
    void main(){
      float a=max(0.,1.-length(gl_PointCoord-.5)*2.);
      gl_FragColor=vec4(tint,a*.65);
    }`,
  });
  const jets = new T.Points(geo, m);
  jets.frustumCulled = false;
  scene.add(jets);
  return (t: number, visible: boolean, quality: number) => {
    jets.visible = visible;
    geo.setDrawRange(0, quality ? drops.length / 3 : 23 * 72);
    m.uniforms.time.value = t;
  };
}

export function civic(scene: T.Scene, ...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const cars = express(scene);
  const jets = springs(scene);
  const rng = random(55528);
  const granite = std('#62727d');
  const slate = std('#233b4b');
  const edging = std('#c9b093');
  const gold = basic('#ffc779');
  const ice = basic('#9aeef5');
  const ivory = basic('#fff3d3');
  const leaf = std('#2e5d53');
  const trunk = std('#5f4c40');
  const porcelain = std('#d9bb92');
  const copper = new T.MeshStandardMaterial({ color: '#dd6744', metalness: 0.22, roughness: 0.36 });
  const lamp = basic('#fff1be');
  const hot = new T.MeshBasicMaterial({
    map: soft,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    color: '#ffb84a',
    opacity: 0.73,
  });
  const branch = texture('branch.png');
  const leaves = ['#c680ac', '#6ba98d', '#fcbedb'].map(
    (color) => new T.MeshLambertMaterial({ map: branch, side: T.DoubleSide, color, alphaTest: 0.43 }),
  );
  // The traffic corridor is a single carriageway with no pedestrian phase.
  cube(slate, -39, -0.092, -130, 226, 0.2, 12.3);
  const crossing = basic('#ffffff', sign('行人请走地下通道', '#ffeb95', '#284049'));
  const laneName = basic('#ffffff', sign('五一路　→', '#f0faff', '#19547b'));
  const directory = basic('#ffffff', sign('人 民 广 场', '#ffe9af', '#293a53'));
  for (const k of [-1, 1]) {
    cube(edging, -39, 0.018, -130 + k * 5.82, 226, 0.014, 0.19);
    cube(granite, -39, 0.042, -130 + k * 6.21, 226, 0.085, 0.34);
    for (let x = -132; x <= 54; x += 6) {
      cube(porcelain, x, 0.018, -130 + k * 2, 3.15, 0.014, 0.14);
      cube(gold, x, 0.094, -130 + k * 6.21, 0.24, 0.022, 0.14);
    }
    const portal = k > 0 ? 60 : -138;
    cube(granite, portal, 10, -130.4, 12, 10, 13.6);
    cube(slate, portal, 2.48, -137, 12, 4.96, 0.66);
    cube(slate, portal, 2.48, -123.8, 12, 4.96, 0.66);
    cube(ice, portal - k * 6.03, 5.16, -130.4, 0.11, 0.16, 13.35);
    cube(granite, k * 5.6, 2.26, -123.67, 0.18, 4.52, 0.18);
    cube(slate, k * 5.6, 4.24, -123.67, 5.24, 1.15, 0.17);
    quad(k === 1 ? laneName : crossing, k * 5.6, 4.24, -123.57, 5.18, 1.12);
    cube(granite, k * 8.1, 2.79, -139.57, 0.33, 5.58, 0.33);
    cube(slate, k * 8.1, 5.1, -139.57, 7.6, 1.55, 0.23);
    quad(k === 1 ? directory : laneName, k * 8.1, 5.1, -139.44, 7.51, 1.46);
    quad(crossing, k * 8.1, 5.1, -139.7, 7.51, 1.46, pi);
    cube(gold, k * 8.1, 4.32, -139.57, 7.63, 0.059, 0.26);
    for (const x of [15, 31, 47]) {
      cube(slate, k * x, 3.42, -136.92, 0.14, 6.84, 0.14);
      cube(granite, k * x, 6.81, -135, 0.24, 0.17, 4);
      cube(lamp, k * x, 6.68, -133.43, 0.45, 0.12, 1.29);
      pool(k * x, 0.043, -132, 8, 12, '#ffcf86');
    }
  }
  for (const z of [-126, -130, -134]) for (let x = -117; x < 54; x += 18) {
      cube(edging, x, 0.019, z, 3.1, 0.014, 0.22);
      for (const k of [-1, 1]) cube(edging, x + 1, 0.019, z + k * 0.39, 1.56, 0.014, 0.2, k * 0.55);
    }

  // The western span of Wuyi now reaches the Longcheng crossroads.
  for (const x of [-60, -81, -105, -126]) {
    cube(slate, x, 3.42, -136.92, 0.14, 6.84, 0.14);
    cube(granite, x, 6.81, -135, 0.24, 0.17, 4);
    cube(lamp, x, 6.68, -133.43, 0.45, 0.12, 1.29);
    pool(x, 0.043, -132, 8, 12, '#ffcf86');
  }
  cube(granite, -79.5, 2.26, -123.67, 0.18, 4.52, 0.18);
  cube(slate, -79.5, 4.24, -123.67, 5.24, 1.15, 0.17);
  quad(crossing, -79.5, 4.24, -123.57, 5.18, 1.12);

  // Paving inlaid with a five-petal bauhinia blossom. Continue using
  // the city's wet ground for the stone between the brass insets.
  const mosaic = basic(
    '#ffffff',
    paint(1024, 1024, (c) => {
      c.translate(512, 512);
      c.fillStyle = '#42536a';
      c.fillRect(-512, -512, 1024, 1024);
      for (let i = 0; i < 5; i++) {
        c.rotate(tau / 5);
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(-203, -102, -268, -439, -72, -438);
        c.quadraticCurveTo(-32, -440, 0, -392);
        c.quadraticCurveTo(32, -440, 72, -438);
        c.bezierCurveTo(268, -439, 203, -102, 0, 0);
        c.fillStyle = '#744e60';
        c.fill();
        c.strokeStyle = '#c8a487';
        c.lineWidth = 4;
        c.stroke();
        c.beginPath();
        c.moveTo(0, -27);
        c.quadraticCurveTo(60, -247, 0, -335);
        c.quadraticCurveTo(-60, -247, 0, -27);
        c.fillStyle = '#bd927c';
        c.fill();
      }
      for (let i = -512; i <= 512; i += 64) {
        c.fillStyle = '#1724328c';
        c.fillRect(i, -512, 2, 1024);
        c.fillRect(-512, i, 1024, 2);
      }
      for (let i = 0; i < 28; i++) {
        c.rotate(tau / 28);
        c.fillStyle = '#ffdc94';
        c.fillRect(-10, -493, 20, 10);
      }
    }),
  );
  put(new T.CircleGeometry(7.4, 96).rotateX(-pi / 2).translate(0, 0.01, -174), mosaic);
  for (const radius of [7.43, 8.02, 16.2, 22.55]) {
    put(new T.RingGeometry(radius, radius + 0.17, 112).rotateX(-pi / 2).translate(0, 0.014, -174), edging);
    for (let i = 0; i < 36; i++) {
      const a = (i * tau) / 36;
      cube(
        i % 3 ? granite : gold,
        Math.sin(a) * (radius + 0.34),
        0.011,
        -174 + Math.cos(a) * (radius + 0.34),
        0.28,
        0.018,
        0.26,
        a,
      );
    }
  }
  // The west inlay ends at the stair lip. The south crossbar meets the east parapet of F.
  const stair = shafts.find((s) => s.letter === 'F')!;
  for (const k of [-1, 1]) {
    const end = k < 0 ? stair.z : -143.5;
    const mid = (end - 204.5) / 2;
    cube(granite, k * 27, 0.004, mid, 0.72, 0.006, end + 204.5);
    cube(edging, k * 27.52, 0.005, mid, 0.08, 0.007, end + 204.5);
    const start = k > 0 ? stair.x + shaftHalfWidth : -27;
    cube(granite, (start + 27) / 2, 0.004, -174 + k * 24, 27 - start, 0.006, 0.44);
    for (let i = -5; i <= 5; i++) {
      if (-174 + i * 5 + 1 > end) continue;
      cube(ice, k * 27, 0.011, -174 + i * 5, 0.34, 0.01, 0.34);
      pool(k * 27, 0.02, -174 + i * 5, 2, 2, '#5ec2ef');
    }
  }

  // North fountain and the spiral sculpture share a low illuminated plinth.
  cube(slate, 0, 0.49, -209, 30, 0.98, 8);
  cube(granite, 0, 1, -209, 30.1, 0.18, 8.1);
  cube(ice, 0, 0.77, -204.95, 29.95, 0.052, 0.12);
  cube(ice, 0, 1.1, -209, 29.4, 0.02, 7.15);
  const title = basic('#fff', sign('人 民 广 场', '#ffe9aa', '#1b384b'));
  quad(title, 0, 0.46, -204.975, 4.38, 0.79);
  put(new T.CylinderGeometry(2.6, 3.02, 1.22, 40).translate(0, 1.71, -209), granite);
  put(new T.CylinderGeometry(2.62, 2.66, 0.16, 40).translate(0, 2.29, -209), gold);
  const orb = new T.Mesh(new T.SphereGeometry(1.73, 32, 16), lamp);
  lamp.fog = false;
  const orbit = basic('#ffd49b');
  orbit.fog = false;
  orb.position.set(0, 11.8, -209);
  scene.add(orb);
  for (let i = 0; i < 3; i++) {
    const spiral = (r: number) => new T.CatmullRomCurve3(
        Array.from({ length: 21 }, (_, j) => {
          const u = j / 20;
          const a = (i * tau) / 3 + u * 5.68;
          const radius = r + 1.52 - 0.86 * Math.sin(u * 5.65);
          return new T.Vector3(Math.cos(a) * radius, 2.3 + 11.4 * u, -209 + Math.sin(a) * radius);
        }),
      );
    put(new T.TubeGeometry(spiral(0.12), 48, 0.344, 7), copper);
    put(new T.TubeGeometry(spiral(0.47), 48, 0.055, 5), orbit);
  }
  put(new T.TorusGeometry(4.32, 0.077, 6, 64).rotateX(1.18).translate(0, 11.5, -209), ivory);
  put(new T.TorusGeometry(4.76, 0.054, 6, 64).rotateX(-1.27).translate(0, 11.8, -209), orbit);
  put(new T.PlaneGeometry(13, 13).translate(0, 11.8, -207.18), hot);
  pool(0, 0.042, -203, 22, 11, '#4c9fd3');

  // Tree islands have broad low coping. Staff and visitors can pass both
  // in front of the planters and between them and the illuminated arcade.
  for (const [x, z, w, d] of pearlGardens) {
    cube(slate, x, 0.28, z, w, 0.56, d);
    cube(granite, x, 0.52, z, w + 0.05, 0.14, d + 0.05);
    cube(gold, x, 0.42, z, w + 0.026, 0.032, d + 0.026);
    cube(leaf, x, 0.64, z, w - 0.71, 0.11, d - 0.71);
    put(new T.CylinderGeometry(0.14, 0.27, 3.82, 8).translate(x, 2.39, z), trunk);
    for (let i = 0; i < 6; i++) {
      const a = 2.4 * i + rng() * 0.4;
      const u = x + Math.sin(a) * 1.37;
      const v = z + Math.cos(a) * 1.37;
      put(
        new T.CylinderGeometry(0.054, 0.11, 2.09, 6)
          .rotateX(0.73)
          .rotateY(a)
          .translate((x + u) / 2, 3.52, (z + v) / 2),
        trunk,
      );
      for (let j = 0; j < 4; j++) {
        const b = 2.4 * j;
        const g = new T.PlaneGeometry(2.85 + rng() * 1.44, 2.63 + rng());
        g.rotateZ((rng() - 0.5) * 1.4)
          .rotateX(-0.96 * rng())
          .rotateY(a + b);
        put(g.translate(u + Math.sin(b), 4.94 + rng() * 1.07, v + Math.cos(b)), leaves[(i + j) % 3]);
      }
      put(new T.SphereGeometry(0.109, 6, 5).translate(u, 3.74 + rng() * 0.95, v), ivory);
    }
    for (const s of [-1, 1]) {
      const u = x + s * (w * 0.5 - 0.57);
      const v = z + s * (d * 0.5 - 0.57);
      cube(slate, u, 1.39, v, 0.18, 1.87, 0.18);
      cube(gold, u, 2.18, v, 0.26, 0.63, 0.26);
      cube(granite, u, 2.52, v, 0.39, 0.095, 0.39);
      put(new T.PlaneGeometry(2.6, 2.6).translate(u, 2.19, v + 0.18), hot);
      pool(u, 0.035, v, 9, 9, '#ffc676');
    }
  }
  const kit = streetKit();
  starCorner(kit, cube, quad, pool, put);
  fengqinggang(kit, cube, quad, pool, put);
  shopping(kit, cube, quad, pool, put);
  northDistrict(kit, cube, quad, pool, put);
  return (eye: T.Vector3, t: number, quality: number) => {
    cars(eye, t);
    jets(t, eye.z < -114 && eye.y > -1, quality);
    orb.position.y = 11.8 + Math.sin(t * 1.9) * 0.27;
  };
}
