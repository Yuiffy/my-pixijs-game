import * as T from "three";
// eslint-disable-next-line import/extensions
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp, ground } from "./plan";
import { contacts } from "./contacts";

declare const scans: Record<string, string>;
export const pi = Math.PI;
export const half = pi / 2;
export const scene = new T.Scene();
scene.background = new T.Color(0x09161e);
scene.fog = new T.FogExp2(0x142329, 0.044);
let seed = 11037;
export const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
export const vec = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
type Paint = (c: CanvasRenderingContext2D, w: number, h: number) => void;
export function paint(w: number, h: number, draw: Paint) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  // These are one-shot texture sources, many of them tiny handwritten
  // signs. Keep their rasterisation off the GPU compositor used by video.
  draw(el.getContext("2d", { willReadFrequently: true })!, w, h);
  const map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
// Even a tiny offscreen canvas can start the browser's raster service.
// Cache shared sprites only once a room actually uses them.
export function deferredPaint(w: number, h: number, draw: Paint) {
  let map: T.CanvasTexture | undefined;
  return () => {
    map ??= paint(w, h, draw);
    return map;
  };
}
const loader = new T.TextureLoader();
const scanNames = [
  "rough_plaster_03",
  "concrete_floor_02",
  "wood_table_001",
];
const scanSet = (suffix:string) => scanNames.map((k) => {
  const t = loader.load(scans[`${k}_${suffix}_1k.jpg`], (texture) => {
    // TextureLoader fires on image load. The JPEG pixels can still be
    // compressed until the first upload. Decode while the set is built.
    const image = texture.image as HTMLImageElement;
    image.decode?.().catch(() => { /* WebGL can still use the normal image path. */ });
  });
  t.wrapS = T.RepeatWrapping;
  t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
});
let scansList: T.Texture[];
let reliefList: T.Texture[];
let glossList: T.Texture[];
let materials: T.MeshBasicMaterial[] | undefined;
// None of the building surfaces are needed by the title, a family visit,
// the photo studio or the wardrobe. Decode them on first use only.
export function surfaces() {
  if (materials) return materials;
  scansList = scanSet("diff");
  reliefList = scanSet("nor_gl");
  glossList = scanSet("rough");
  const maps = [
    ...scansList,
    paint(512, 512, (c) => {
      c.fillStyle = "#888";
      c.fillRect(0, 0, 512, 512);
      for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) {
          const col = Math.floor(rnd() * 40 + 180);
          c.fillStyle = `rgb(${col},${col},${col})`;
          c.fillRect(x * 64 + 1, y * 64 + 1, 62, 62);
          c.fillStyle = "#ffffff80";
          c.fillRect(x * 64 + 1, y * 64 + 1, 61, 1);
          c.fillStyle = "#16212045";
          c.fillRect(x * 64 + 2, y * 64 + 62, 61, 1);
        }
      for (let i = 0; i < 34000; i++) {
        c.fillStyle = rnd() < 0.62 ? "#2937311b" : "#fff3";
        c.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 1.7, 1 + rnd() * 1.7);
      }
    }),
    paint(512, 512, (c) => {
      for (let i = 0; i < 32; i++) {
        const g = c.createLinearGradient(0, 16 * i, 0, 16 * i + 16);
        g.addColorStop(0, "#434446");
        g.addColorStop(0.2, "#dddddd");
        g.addColorStop(0.8, "#999");
        g.addColorStop(1, "#525252");
        c.fillStyle = g;
        c.fillRect(0, 16 * i, 512, 16);
      }
      for (let i = 0; i < 1800; i++) {
        c.fillStyle = "#49393813";
        c.fillRect(rnd() * 512, rnd() * 512, 1, rnd() ** 5 * 130);
      }
    }),
  ];
  maps.forEach((m) => {
    m.wrapS = T.RepeatWrapping;
    m.wrapT = T.RepeatWrapping;
  });
  materials = [...maps, undefined].map(worldMaterial);
  return materials;
}
const lightData = Array.from({ length: 6 }, () => new T.Vector4(0, -40, 0, 0));
export const realtime = lightData;
const wetness = { value: 0 };
const mood = { value: new T.Vector3() };
export function setMood(chase:number, flash:number, warmth:number) {
  mood.value.set(chase, flash, warmth);
}
const shadeMap = { value: null as T.Texture | null };
// These world textures are bound in onBeforeCompile. They don't appear in
// Material.map, but still need the same upload and eviction budget as albedo.
export function surfaceTextures(material: T.Material, visit: (value: unknown) => void) {
  if (!materials || !(material instanceof T.MeshBasicMaterial)) return;
  const index = materials.indexOf(material);
  if (index < 0) return;
  visit(shadeMap.value);
  visit(scansList[1]);
  if (index < 3) {
    visit(reliefList[index]);
    visit(glossList[index]);
  }
}
export function setTime(t: number) {
  wetness.value = t;
}
function worldMaterial(map: T.Texture | undefined, index: number) {
  const m = new T.MeshBasicMaterial({ map: map || null, vertexColors: true });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.occluded = shadeMap;
    shader.uniforms.sources = { value: lightData };
    shader.uniforms.clock = wetness;
    shader.uniforms.mood = mood;
    shader.uniforms.dust = { value: scansList[1] };
    if (index < 3) {
      shader.uniforms.relief = { value: reliefList[index] };
      shader.uniforms.rough = { value: glossList[index] };
    }
    shader.vertexShader = `attribute vec3 tint; attribute vec3 incident; varying vec3 albedo,litAxis; varying vec3 surfaceP, surfaceN;\n${shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
    #include <begin_vertex>
    albedo=tint; litAxis=incident; surfaceP=(modelMatrix*vec4(position,1.)).xyz;
    surfaceN=normalize(mat3(modelMatrix)*normal);
    `,
    )}`;
    shader.fragmentShader = `varying vec3 albedo,litAxis; varying vec3 surfaceP,surfaceN; uniform sampler2D relief; uniform sampler2D rough; uniform vec4 sources[6]; uniform sampler2D dust; uniform sampler2D occluded; uniform float clock; uniform vec3 mood;\n${shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
    ${index === 0 ? "diffuseColor.rgb=mix(vec3(.58),diffuseColor.rgb,surfaceP.x>50.?.45:.69);" : ""}
    vec3 baseTint=diffuseColor.rgb*albedo;
    #include <color_fragment>
    vec3 toEye=cameraPosition-surfaceP;
    float d=length(toEye);
    vec3 eye=toEye/max(d,.001);
    vec3 flatN=normalize(surfaceN);
    vec3 tangent=abs(flatN.x)>.65?vec3(0.,0.,1.):vec3(1.,0.,0.);
    vec3 bitangent=abs(flatN.y)>.65?vec3(0.,0.,-1.):vec3(0.,1.,0.);
    vec2 coord=vec2(dot(surfaceP,tangent),dot(surfaceP,bitangent));
    float grit=texture2D(dust,coord*.48).r;
    float wear=texture2D(dust,coord*.184+vec2(.17,.56)).r;
    float city=1.-step(50.,surfaceP.x);
    float y=surfaceP.y+city*3.6*(clamp((surfaceP.z-16.)/6.,0.,1.)+clamp((surfaceP.z-45.)/6.,0.,1.));
    float roughness=.77;
    vec3 n=flatN;
    ${index < 3 ? `
    vec3 local=texture2D(relief,vMapUv).rgb*2.-1.;
    float scale=${[".51", ".78", ".65"][index]}*(1.-smoothstep(6.,23.,d));
    n=normalize(flatN+scale*(local.x*tangent+local.y*bitangent));
    roughness=texture2D(rough,vMapUv).r;
    ` : ""}
    float lambert=max(0.,dot(n,eye));
    float sheen=.33+.67*smoothstep(.354,.718,grit);
    float intensity=length(litAxis);
    vec3 lightDir=litAxis/max(.0001,intensity);
    float detail=dot(n-flatN,lightDir);
    diffuseColor.rgb*=clamp(1.+detail*1.38,.63,1.54);
        float rain=city*smoothstep(28.83,29.08,surfaceP.z)*(1.-smoothstep(44.95,45.21,surfaceP.z))*max(0.,surfaceN.y)*(1.-smoothstep(.015,.049,y));
    vec2 shadowLoc=city>0.5?surfaceP.xz+vec2(32.,5.):(surfaceP.x>160.?surfaceP.xz+vec2(-190.,80.):surfaceP.xz+vec2(-70.,9.));
    vec2 shadowPixel=shadowLoc*vec2(19.-7.*city,19.)+vec2((1.-city)*768.,0.);
    float shade=texture2D(occluded,vec2(shadowPixel.x/1920.,1.-shadowPixel.y/3584.)).r;
    float shine=(1.-.85*roughness)*.23+rain*.75;
    float polish=pow(max(0.,dot(n,normalize(eye+lightDir))),mix(86.,12.,roughness));
    float edge=pow(1.-lambert,4.);
    float film=mix(.39,1.,rain);
    vec3 glint=vec3(.76,.85,.91)*shine*min(intensity,3.)*(.55*polish+edge*.13)*film;
    float flicker=.982+.018*sin(29.*clock+surfaceP.z);
    float spill=city*smoothstep(3.93,4.01,surfaceP.z)*(1.-smoothstep(16.03,16.21,surfaceP.z));
    float dark=spill*(1.-smoothstep(.1,.7,abs(sin(.41*clock+surfaceP.x*.17))));
    float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.989,78.233)))*43758.54);
    vec3 lights=vec3(.042,.06,.072)+vec3(.37,.38,.32)*(.35+.65*lambert)/(1.+.58*d*d);
    vec3 spec=vec3(0.);
    for(int i=0;i<6;i++){
      vec3 delta=sources[i].xyz-surfaceP;
      float len=length(delta);
      float facing=max(0.,dot(n,delta/max(len,.001)));
      vec3 tint=i==5?vec3(1.,.054,.016):vec3(.95,.88,.56);
      float power=sources[i].w/(1.+len*len);
      lights+=tint*power*(.25+.75*facing)*(1.-smoothstep(1.,7.,len));
      float h=dot(n,normalize(eye+normalize(delta)));
      spec+=tint*power*pow(max(0.,h),29.)*shine;
    }
    diffuseColor.rgb+=baseTint*lights;
    diffuseColor.rgb*=clamp(.77+grit*.29+wear*.18,.71,1.17);
    diffuseColor.rgb+=glint;
    diffuseColor.rgb*=.6+.4*smoothstep(0.,.45,y+abs(surfaceN.y));
    vec3 streetGlow=vec3(.028,.23,.24)*(.5+.5*sin(surfaceP.x*.61))+vec3(.46,.05,.018)*(.5+.5*cos(surfaceP.x*1.4+surfaceP.z*.32));
    float ripple=.9+.1*sin(25.*clock+grit*38.);
    diffuseColor.rgb+=spec*sheen+streetGlow*rain*sheen*pow(1.-lambert,2.)*.77*ripple;
    diffuseColor.rgb*=mix(.36+.64*shade,1.,smoothstep(.04,.36,y));
    diffuseColor.rgb*=mix(1.,flicker-.34*dark,spill);
    diffuseColor.rgb*=.975+.05*grain;
    diffuseColor.rgb*=mix(vec3(1.),vec3(.73,.55,.82),mood.x);
    diffuseColor.rgb*=vec3(1.+mood.z*.16,1.+mood.z*.028,1.-mood.z*.21);
    diffuseColor.rgb+=mood.y*baseTint*vec3(.29,.41,.48);
    
    `,
    )}`;
  };
  m.customProgramCacheKey = () => `wet${index}`;
  return m;
}
const batches = new Map<string, { m:T.Material; geo:T.BufferGeometry[]; tag:string }>();
const byLabel = new Map<string, T.Mesh[]>();
let currentTag = "";
/** Keep spatially coherent pieces independently cullable without baking
 * lamps early. Nested builders restore their caller's label even on errors. */
export function withBatchTag<T>(tag:string, build:()=>T):T {
  const prev = currentTag;
  currentTag = tag;
  try { return build() } finally { currentTag = prev }
}
export function batchObjects(tag:string) {
  if (!byLabel.has(tag))byLabel.set(tag, []);
  return byLabel.get(tag)!;
}
const lamps: Array<{ p: T.Vector3; c: T.Color; r: number; strength: number }> =
  [];
export const poolLights:ReadonlyArray<Readonly<(typeof lamps)[number]>> = lamps;
export function pool(
  x: number,
  y: number,
  z: number,
  color: number,
  strength = 3,
  r = 6,
) {
  lamps.push({ p: vec(x, y, z), c: new T.Color(color), r, strength });
}
const raw = new Map<number, T.MeshBasicMaterial>();
export function bright(color: number) {
  if (!raw.has(color)) raw.set(color, new T.MeshBasicMaterial({ color }));
  return raw.get(color)!;
}
const cube = new T.BoxGeometry();
const sphere = new T.SphereGeometry(0.5, 14, 10);
const cyl = new T.CylinderGeometry(0.5, 0.5, 1, 12);
export function piece(
  parent: T.Object3D,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  form = 0,
) {
  const item = new T.Mesh([cube, sphere, cyl][form], m);
  item.scale.set(w, h, d);
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}
type Trim = T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>;
function combine(parent: T.Object3D, parts: (Trim | T.Sprite)[], geometry: T.BufferGeometry, material: T.Material) {
  const batch = new T.InstancedMesh(geometry, material, parts.length);
  parts.forEach((part, index) => {
    part.updateMatrix();
    batch.setMatrixAt(index, part.matrix);
    batch.setColorAt(index, part.material.color);
    parent.remove(part);
  });
  parent.add(batch);
}

// Only the rigid trim. Never include a door's lettering, dial, bulbs or
// handles that move independently of its frame.
export function joinTrim(frame: T.Group) {
  const pieces = frame.children.filter((part): part is Trim => (
    part instanceof T.Mesh && part.geometry === cube && part.material instanceof T.MeshBasicMaterial &&
    !part.material.map && !part.material.transparent));
  if (pieces.length > 1) combine(frame, pieces, cube, bright(0xffffff));
}
export function fixed(g: T.BufferGeometry, color: number, index: number) {
  const m = (materials ?? surfaces())[index];
  const pos = g.getAttribute("position");
  const uv = g.getAttribute("uv");
  const norm = g.getAttribute("normal");
  const p = new T.Vector3();
  const n = new T.Vector3();
  const colors = [];
  const base = new T.Color(color);
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    n.fromBufferAttribute(norm, i);
    const rate = index === 3 ? 0.47 : index === 4 ? 0.42 : 0.35;
    uv.setXY(
      i,
      (Math.abs(n.x) > 0.65 ? p.z : p.x) * rate,
      (Math.abs(n.y) > 0.65 ? -p.z : p.y) * rate,
    );
    colors.push(base.r, base.g, base.b);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const key = [currentTag, index, Math.round(p.x / 12), Math.round(p.z / 12)].join("_");
  if (!batches.has(key)) batches.set(key, { m, geo: [], tag: currentTag });
  batches.get(key)!.geo.push(g);
}
export function box(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  index = 5,
  ry = 0,
  rz = 0,
  rx = 0,
) {
  const parts = (u: number) => Math.min(30, Math.ceil(u / (y > 4 ? 2 : 0.76)));
  const g = new T.BoxGeometry(w, h, d, parts(w), parts(h), parts(d));
  g.rotateX(rx);
  g.rotateZ(rz);
  g.rotateY(ry);
  g.translate(x, y, z);
  fixed(g, color, index);
}
export function ball(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
) {
  fixed(sphere.clone().scale(w, h, d).translate(x, y, z), color, 5);
}
export function tube(
  x: number,
  y: number,
  z: number,
  x2: number,
  y2: number,
  z2: number,
  r: number,
  color: number,
) {
  const a = vec(x, y, z);
  const b = vec(x2, y2, z2);
  const q = new T.Quaternion().setFromUnitVectors(
    vec(0, 1, 0),
    b.clone().sub(a).normalize(),
  );
  const g = cyl
    .clone()
    .scale(r * 2, a.distanceTo(b), r * 2)
    .applyQuaternion(q);
  fixed(g.translate((x + x2) / 2, (y + y2) / 2, (z + z2) / 2), color, 5);
}
export function line(points: number[][], r: number, color: number) {
  const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => vec(x, y, z)));
  fixed(new T.TubeGeometry(path, 16, r, 5), color, 5);
}
export function fuse(finish = true) {
  if (finish)shadeMap.value = contacts();
  const p = new T.Vector3();
  const n = new T.Vector3();
  const dir = new T.Vector3();
  batches.forEach(({ m, geo, tag }) => {
    const g = mergeGeometries(geo, false);
    const pos = g.getAttribute("position");
    const c = g.getAttribute("color");
    const norm = g.getAttribute("normal");
    g.setAttribute("tint", c.clone());
    const axes = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
    g.setAttribute("incident", axes);
    const keyDirection = new T.Vector3();
    g.computeBoundingBox();
    const bounds = g.boundingBox!;
    const nearby = lamps.filter((lamp) => bounds.distanceToPoint(lamp.p) < lamp.r);
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      n.fromBufferAttribute(norm, i);
      const y = p.y - ground(p.z, p.x);
      let r = 0.018;
      let b = 0.036;
      let v = 0.029;
      if (y > 3.2) {
        r += 0.045;
        b += 0.099;
        v += 0.064;
      }
      keyDirection.set(0, 0, 0);
      for (const lamp of nearby) {
        const ds = p.distanceToSquared(lamp.p);
        if (ds > lamp.r * lamp.r) continue;
        const k =
          (lamp.strength *
            (0.15 +
              0.85 *
                Math.max(0, dir.subVectors(lamp.p, p).normalize().dot(n))) *
            clamp(1 - ds / (lamp.r * lamp.r))) /
          (1 + ds);
        keyDirection.addScaledVector(dir, k);
        r += k * lamp.c.r;
        v += k * lamp.c.g;
        b += k * lamp.c.b;
      }
      c.setXYZ(i, c.getX(i) * r, c.getY(i) * v, c.getZ(i) * b);
      axes.setXYZ(i, keyDirection.x, keyDirection.y, keyDirection.z);
    }
    const mesh = new T.Mesh(g, m);
    if (tag) {
      mesh.userData.batchTag = tag;
      batchObjects(tag).push(mesh);
    }
    scene.add(mesh);
    geo.forEach((part) => part.dispose());
  });
  batches.clear();
}
const signage = new Map<string, T.MeshBasicMaterial>();
export function plane(
  m: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  ry = 0,
  rz = 0,
  rx = 0,
  parent: T.Object3D = scene,
) {
  const obj = new T.Mesh(new T.PlaneGeometry(w, h), m);
  obj.position.set(x, y, z);
  obj.rotation.set(rx, ry, rz, "YXZ");
  parent.add(obj);
  return obj;
}
export function label(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  ry: number,
  title: string,
  sub = "",
  bg = "#192a29",
  ink = "#d9ebd0",
  tilt = 0,
  parent: T.Object3D = scene,
) {
  const key = [title, sub, bg, ink, Math.round((w / h) * 10)].join("_");
  if (!signage.has(key)) {
    const map = paint(
      512,
      clamp(Math.round((512 * h) / w), 80, 840),
      (c, W, H) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, W, H);
        c.strokeStyle = ink;
        c.lineWidth = 3;
        c.strokeRect(9, 8, W - 18, H - 16);
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = ink;
        const lines = title.split("|");
        const lh = (H * (sub ? 0.66 : 0.88)) / lines.length;
        c.font = `bold ${Math.floor(lh * 0.73)}px Microsoft YaHei`;
        lines.forEach((s, i) => c.fillText(s, W / 2, H * 0.075 + lh * (i + 0.5), W * 0.9),);
        if (sub) {
          c.font = `${Math.floor(H * 0.153)}px Microsoft YaHei`;
          c.fillText(sub, W / 2, H * 0.82, W * 0.89);
        }
        for (let i = 0; i < 3200; i++) {
          c.fillStyle = rnd() < 0.7 ? "#15101719" : "#fff3";
          c.fillRect(
            rnd() * W,
            rnd() * H,
            rnd() * 3,
            1 + rnd() ** 9 * H * 0.13,
          );
        }
      },
    );
    signage.set(key, new T.MeshBasicMaterial({ map }));
  }
  return plane(signage.get(key)!, x, y, z, w, h, ry, tilt, 0, parent);
}
const smear = deferredPaint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 1, 64, 64, 64);
  g.addColorStop(0, "white");
  g.addColorStop(0.33, "#ffffff53");
  g.addColorStop(1, "#fff0");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
export function glow(
  x: number,
  y: number,
  z: number,
  color: number,
  w: number,
  h: number,
  opacity = 0.34,
) {
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      color,
      map: smear(),
      opacity,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  sprite.scale.set(w, h, 1);
  sprite.position.set(x, y, z);
  scene.add(sprite);
  return sprite;
}
let dark: T.MeshBasicMaterial | undefined;
export function shadow(x: number, z: number, w: number, h: number) {
  dark ??= new T.MeshBasicMaterial({
    color: 0x000705,
    map: smear(),
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  return plane(dark, x, ground(z, x) + 0.014, z, w, h, 0, 0, -half);
}
// The ceiling tubes and their halos have no animated properties. Keep
// each visibility group independent so culling a shop still hides its lights.
const fixtures = new WeakSet<T.Object3D>();
export function joinLights(root: T.Group) {
  const rooms = new Map<T.Object3D, Map<number, { tubes: Trim[]; halos: T.Sprite[] }>>();
  root.traverse(obj => {
    const { parent } = obj;
    if (!parent || !fixtures.has(obj)) return;
    const rows = rooms.get(parent) ?? new Map<number, { tubes: Trim[]; halos: T.Sprite[] }>();
    rooms.set(parent, rows);
    const zone = Math.floor(obj.position.z / 14);
    const row = rows.get(zone) ?? { tubes: [], halos: [] };
    rows.set(zone, row);
    if (obj instanceof T.Sprite) row.halos.push(obj);
    else if (obj instanceof T.Mesh) row.tubes.push(obj as Trim);
  });
  let halo: T.MeshBasicMaterial | undefined;
  const quad = new T.PlaneGeometry();
  rooms.forEach((rows, parent) => rows.forEach(({ tubes, halos }) => {
    if (tubes.length > 1) combine(parent, tubes, cube, bright(0xffffff));
    if (halos.length <= 1) return;
    if (!halo) {
      const { opacity, blending, map } = halos[0].material;
      halo = new T.MeshBasicMaterial({ map, opacity, transparent: true, depthWrite: false, blending });
      halo.onBeforeCompile = shader => {
        // Same camera-facing quad, size and fog as the individual sprites.
        shader.vertexShader = shader.vertexShader.replace("#include <project_vertex>", `
          vec4 mvPosition = modelViewMatrix * instanceMatrix[3];
          mvPosition.xy += position.xy * vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz));
          gl_Position = projectionMatrix * mvPosition;
        `);
      };
    }
    combine(parent, halos, quad, halo);
  }));
}
export function light(
  x: number,
  y: number,
  z: number,
  color: number,
  power: number,
  side = false,
) {
  pool(x, y - 0.15, z, color, power);
  box(x, y + 0.055, z, side ? 0.25 : 1.43, 0.082, side ? 1.43 : 0.25, 0x283131);
  const bulb = piece(
    scene,
    bright(color),
    x,
    y,
    z,
    side ? 0.09 : 1.26,
    0.052,
    side ? 1.26 : 0.09,
  );
  fixtures.add(bulb);
  fixtures.add(glow(x, y - 0.02, z, color, 1.97, 0.56));
}
export function floor(
  x: number,
  z: number,
  w: number,
  d: number,
  c = 0xa6aaa0,
  mat = 1,
  roof = true,
) {
  const y = ground(z, x);
  box(x, y - 0.09, z, w, 0.18, d, c, mat);
  if (roof) box(x, y + 3.08, z, w, 0.16, d, 0x99968b, 0);
}
