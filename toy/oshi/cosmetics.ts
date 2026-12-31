import * as T from 'three';
import type { Puppet } from './actors';
import { Sculpture, type Part, type V } from './fan-mesh';
import { fabric, tailoring } from './tailoring';
import { coats, neon } from './loadout';

const { PI } = Math;
const pearl = 0xfff8e5;
const cocoa = 0x472323;
const ink = 0x17223a;
const coral = 0xf977a4;
const sides = [-1, 1];

export function ornament(make: (p: Part) => void) {
  const sculpt = new Sculpture();
  make(sculpt.joint('shape', [0, 0, 0]));
  const { geometry } = sculpt.bake();
  geometry.deleteAttribute('skinIndex');
  geometry.deleteAttribute('skinWeight');
  return geometry;
}

// Raised ridges give the shell a readable silhouette even when edge-on.
export function shell(p: Part, at: V, r: number) {
  const [x, y, z] = at;
  p.oval([0xed6389, 0xffcdbd], [x, y - 0.26 * r, z], [0.97 * r, 0.42 * r, 0.24 * r]);
  for (let n = -3; n <= 3; n++) {
    const a = n * 0.349;
    p.oval(
      [0xff7fa8, 0xffdfec],
      [x + r * 0.51 * Math.sin(a), y + r * (0.51 * Math.cos(a) - 0.42), z + 0.15 * r],
      [0.246 * r, (0.86 - Math.abs(n) * 0.065) * r, r * 0.211],
      [0, 0, -a],
    );
  }
  p.oval([0xd95480, 0xffb8c5], [x, y - r * 0.57, z + r * 0.13], [0.56 * r, 0.221 * r, 0.31 * r]);
  p.oval(pearl, [x, y - r * 0.43, z + r * 0.31], [0.23 * r, 0.23 * r, 0.23 * r]);
}

function otter(p: Part) {
  p.oval([0xbb8169, 0xffe5c8], [0, -0.001, 0], [0.147, 0.149, 0.13], undefined, 36);
  p.oval([0xffe7c5, 0xfff8e6], [0, -0.011, 0.076], [0.126, 0.104, 0.073], undefined, 36);
  for (const d of sides) {
    p.oval([0x4f2d29, 0x956452], [d * 0.12, 0.079, -0.002], [0.036, 0.043, 0.025], [-0.18, d * 0.34, d * 0.55], 18);
    p.oval(0xecac91, [d * 0.117, 0.079, 0.016], [0.022, 0.03, 0.011], [-0.18, d * 0.38, d * 0.55]);
    p.oval(cocoa, [d * 0.045, 0.018, 0.14], [0.0108, 0.0118, 0.008]);
    p.oval(pearl, [d * 0.045 - 0.003, 0.022, 0.147], [0.0031, 0.0031, 0.002]);
    for (let j = -1; j < 2; j++) {
      p.oval(
        coral,
        [d * (0.073 + j * 0.012), -0.009, 0.136 - j * 0.005 - 0.001 * j * j],
        [0.0031, 0.012, 0.0027],
        [0.02, d * 0.4, -0.27],
      );
      const a = 0.73 + j * 0.133;
      p.oval(
        0x915a48,
        [d * (0.077 + 0.042 * Math.sin(a)), -0.008 - 0.078 * Math.cos(a), 0.106 - j * 0.002],
        [0.0022, 0.01, 0.0028],
        [0.5, d * 0.52, d * 0.71],
      );
    }
    // The ears and small ribbon at the nape are visible from the chase camera.
    p.oval([0x9a385c, 0xf38da1], [d * 0.028, -0.071, -0.116], [0.035, 0.021, 0.0095], [0.27, d * 0.19, d * 0.29]);
  }
  p.oval(0xffcca0, [0, -0.069, -0.125], [0.014, 0.014, 0.009]);
  p.badge(
    [0x4d281e, 0x865a46],
    [0, -0.003, 0.152],
    [
      [-0.014, -0.004],
      [0, 0.012],
      [0.014, -0.004],
      [0.011, -0.008],
      [-0.011, -0.008],
    ],
    0.009,
    0.004,
  );
  p.oval(0xf9d0b0, [-0.003, 0.004, 0.16], [0.004, 0.002, 0.002]);
  p.line(
    cocoa,
    [
      [0, -0.012, 0.149],
      [0, -0.018, 0.15],
      [0, -0.022, 0.149],
    ],
    0.0013,
  );
  p.oval(cocoa, [0, -0.025, 0.149], [0.004, 0.005, 0.003]);
}

function shark(p: Part) {
  p.oval([0x175593, 0x58d9f5], [0, 0.003, -0.005], [0.159, 0.138, 0.134], undefined, 32);
  p.oval([0xaecbe1, 0xfffff5], [0, -0.052, 0.037], [0.148, 0.087, 0.127], undefined, 28);
  p.oval([0x2c83c0, 0x6befff], [0, 0.018, 0.054], [0.141, 0.084, 0.112], undefined, 30);
  p.badge(
    [0x2378b7, 0x57dafa],
    [0, 0.107, -0.042],
    [
      [-0.058, -0.029],
      [-0.04, 0.017],
      [0.007, 0.069],
      [0.055, 0.093],
      [0.049, 0.05],
      [0.076, 0.004],
      [0.101, -0.054],
    ],
    0.016,
    0.012,
    [0, PI / 2, 0],
  );
  p.oval(ink, [0, -0.04, 0.146], [0.081, 0.036, 0.024], undefined, 24);
  p.oval(coral, [0, -0.059, 0.159], [0.042, 0.01, 0.01]);
  for (const d of sides) {
    p.oval([0x135188, 0x51cdf6], [d * 0.149, -0.018, -0.023], [0.056, 0.017, 0.049], [0.31, d * 0.49, -0.51 * d]);
    p.oval(ink, [d * 0.079, 0.021, 0.145], [0.014, 0.021, 0.011], [0, d * 0.54, 0]);
    p.oval(pearl, [d * 0.081, 0.029, 0.155], [0.004, 0.005, 0.003]);
    p.oval(coral, [d * 0.098, -0.001, 0.131], [0.018, 0.006, 0.005], [0, d * 0.68, 0]);
    for (let j = 0; j < 3; j++) {
      p.oval(0x1b6398, [d * (0.156 - j * 0.001), 0.012, -0.011 - j * 0.017], [0.003, 0.015, 0.003], [0.51, 0, 0]);
    }
  }
  for (let i = -2; i <= 2; i++) {
    p.spool(pearl, [i * 0.024, -0.029, 0.169 - 0.0034 * i * i], [0.011, 0.0001, 0.023], [0.1, 0, i * 0.036], 6);
  }
  p.torus(0xff9047, [0, -0.116, 0], 0.096, 0.022, [PI / 2, 0, 0]);
  for (let j = 0; j < 4; j++) {
    p.torus(pearl, [0, -0.116, 0], 0.096, 0.023, [PI / 2, 0, (j * PI) / 2 + 0.61], [1, 1, 1], 0.36);
  }
}

const pieces = new Map<number, T.BufferGeometry[]>();
export function attire(guise: number) {
  const cached = pieces.get(guise);
  if (cached) return cached;
  const head = ornament(guise === 1 ? otter : shark);
  const badge = ornament((p) => {
    if (guise === 1) {
      shell(p, [0, 0, 0], 0.031);
    } else {
      p.torus(0xfe773a, [0, 0, 0], 0.023, 0.007);
      for (let i = 0; i < 4; i++) p.torus(pearl, [0, 0, 0], 0.023, 0.0074, [0, 0, (i * PI) / 2 + 0.61], [1, 1, 1], 0.39);
      p.spool(0xffd454, [0, 0, 0], [0.006, 0.006, 0.04]);
    }
  });
  const packTag = ornament((p) => {
    if (guise === 1) shell(p, [0, 0, 0], 0.044);
    else {
      p.oval([0x1363a8, 0x65e9ff], [0, 0, 0], [0.044, 0.027, 0.013]);
      p.badge(
        0x68d7ef,
        [-0.04, 0, 0],
        [
          [-0.024, 0.027],
          [0.007, 0.001],
          [-0.024, -0.027],
        ],
        0.01,
        0.004,
      );
      p.oval(ink, [0.022, 0.008, 0.012], [0.005, 0.005, 0.002]);
    }
  });
  const set = [head, badge, packTag];
  pieces.set(guise, set);
  return set;
}

const headless = new WeakMap<T.BufferGeometry, T.BufferGeometry>();
const necklines = new WeakMap<T.BufferAttribute, T.BufferAttribute>();
function jacketOnly(src: T.BufferGeometry) {
  const old = headless.get(src);
  if (old) return old;
  const base = src.getIndex()!;
  const g = new T.BufferGeometry();
  for (const [key, attr] of Object.entries(src.attributes)) g.setAttribute(key, attr);
  // All cuts share the same source index and leave the neckline untouched.
  // Filter the embedded head once, including when changing outfits mid-raid.
  const neckline = necklines.get(base);
  if (neckline) g.setIndex(neckline);
  else {
    const pos = src.getAttribute('position');
    const triangles: number[] = [];
    for (let i = 0; i < base.count; i += 3) {
      const a = base.getX(i);
      const b = base.getX(i + 1);
      const c = base.getX(i + 2);
      if ((pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3 < 0.831) triangles.push(a, b, c);
    }
    g.setIndex(triangles);
    necklines.set(base, g.getIndex()!);
  }
  headless.set(src, g);
  return g;
}

export function costume(f: Puppet) {
  let skin!: T.SkinnedMesh<T.BufferGeometry, T.MeshStandardMaterial>;
  f.body.traverse((node) => {
    if (node instanceof T.SkinnedMesh) skin = node;
  });
  const style = tailoring(skin, f.mats);
  const tone = { value: new T.Color() };
  const dye = { value: 0 };
  const mat = skin.material;
  // Dye only the blue fabric. The original seams, print, gold buttons, hands
  // and white tee remain in the base texture and are never modified globally.
  mat.customProgramCacheKey = () => 'oshi-player-jacket';
  mat.onBeforeCompile = (program) => {
    program.uniforms.inkColor = tone;
    program.uniforms.inkStrength = dye;
    program.uniforms.styleCut = style.active;
    program.vertexShader = `varying vec2 suitPin;\n${program.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nsuitPin=position.yz;',
    )}`;
    program.fragmentShader = `uniform vec3 inkColor; uniform float inkStrength; uniform vec3 styleCut; varying vec2 suitPin;\n${program.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      vec3 cJacket=diffuseColor.rgb;
      float suitHeight=suitPin.x;
      float cloth=step(.49,suitHeight)*(1.-step(.826,suitHeight));
      float blueJacket=smoothstep(.001,.013,cJacket.b-min(cJacket.r,cJacket.g))*(1.-smoothstep(.18,.46,cJacket.g));
      vec3 tinted=inkColor*clamp(.12+dot(cJacket,vec3(3.1,5.5,3.0)),.11,1.78);
      float dyed=cloth*blueJacket;
      if(inkStrength>1.5){
        float side=abs(suitPin.y);
        float sleeve=smoothstep(.095,.123,side+max(suitHeight-.695,0.)*.28);
        float panel=suitHeight-.666-.55*side;
        vec3 lilac=vec3(.49,.19,.95);
        vec3 mint=vec3(.15,1.,.92);
        vec3 rose=vec3(1.,.145,.54);
        float band=suitHeight+.65*side;
        vec3 dye=mix(vec3(.038,.023,.134),lilac,smoothstep(-.09,.08,panel));
        dye=mix(dye,mix(rose,mint,smoothstep(.66,.817,band)),sleeve);
        dye=mix(dye,vec3(.022,.017,.083),1.-smoothstep(.51,.554,suitHeight));
        tinted=dye*clamp(.26+dot(cJacket,vec3(4.5,5.,3.6)),.18,1.49);
        float stripes=(1.-smoothstep(.004,.0055,abs(abs(band-.735)-.01)))*sleeve;
        float piping=(1.-smoothstep(.002,.0036,abs(panel)))*(1.-sleeve);
        float hem=1.-smoothstep(.0014,.0026,abs(suitHeight-.529));
        vec3 glow=mix(mix(rose,mint,smoothstep(-.09,.09,suitPin.y)),vec3(1.),stripes*.47);
        float trim=clamp(stripes+piping+hem,0.,1.);
        tinted=mix(tinted,glow,trim);
        totalEmissiveRadiance+=glow*trim*dyed*.45;
      }
      diffuseColor.rgb=mix(cJacket,tinted,dyed*min(1.,inkStrength));
      ${fabric}`,
    )}`;
  };
  // Bind all accessories once while the mannequin is upright. Toggling in
  // a photo, embrace or other seated pose must never bake that pose in.
  function socket(bone: string, x: number, y: number, z: number, yaw = 0) {
    const pivot = new T.Group();
    f.pivot.add(pivot);
    pivot.position.set(x, y, z);
    pivot.rotation.y = yaw;
    f.rig.get(bone)!.b.attach(pivot);
    return pivot;
  }
  const packLogo = new T.Group();
  packLogo.position.set(0, 1.134, -0.299);
  packLogo.rotation.y = PI;
  f.bag!.add(packLogo);
  const sockets = [
    socket('Head', 0, 1.459, -0.018),
    socket('Spine2', 0.077, 1.186, 0.067),
    socket('Spine2', 0, 1.149, -0.154, PI),
    packLogo,
  ];
  // A bite must follow the tilt of the head. These local points come
  // from the mouth shapes of the three heads, measured at bind time.
  const lips = new T.Object3D();
  f.lips = lips;
  const mouth = (guise: number) => {
    lips.position.set(
      0,
      guise === 2 ? -0.043 : guise ? -0.025 : -0.021,
      guise === 2 ? 0.172 : guise ? 0.152 : 0.14,
    );
    sockets[0].add(lips);
  };
  mouth(0);
  const surface = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.61, metalness: 0.034 });
  f.mats.push(surface);
  const chest = sockets[1].position.clone();
  const back = sockets[2].position.clone();
  const normal = new T.Vector3(0, 0, 1).applyQuaternion(sockets[1].quaternion).divideScalar(f.size);
  let current = 0;
  let lastBody = 0;
  let lastSuit = 0;
  let lastCoat = 0;
  let lastShirt = 0;
  return (guise: number, jacket: number, body = 0, suit = 0, shirt = 0) => {
    if (guise === current && lastBody === body && lastSuit === suit && lastCoat === jacket && lastShirt === shirt) return;
    lastShirt = shirt;
    lastBody = body;
    lastSuit = suit;
    lastCoat = jacket;
    f.sleeveRoom = (suit === 2 ? 0.117 : suit === 1 ? 0.075 : 0) + 0.027 * shirt;
    const full = style.change(body, suit, jacket, shirt);
    skin.geometry = guise ? jacketOnly(full) : full;
    tone.value.set(coats[jacket][1]);
    dye.value = jacket === neon ? 2 : Number(jacket !== 0);
    sockets[1].position.copy(chest).addScaledVector(normal, shirt ? 0.049 - 0.005 * body : -0.006 * body);
    sockets[2].position.copy(back).addScaledVector(normal, shirt ? -0.081 : 0.01 * body);
    if (guise === current) return;
    current = guise;
    for (const [i, s] of sockets.entries()) {
      s.clear();
      if (!guise) continue;
      const item = new T.Mesh(attire(guise)[Math.min(2, i)], surface);
      item.castShadow = skin.castShadow;
      item.receiveShadow = skin.receiveShadow;
      s.add(item);
    }
    mouth(guise);
  };
}
