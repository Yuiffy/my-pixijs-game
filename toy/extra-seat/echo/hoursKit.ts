import * as T from "three";
import { deferredPaint, paint, pi } from "./art";
import { sliceInstances } from "./laneCells";
import { hallX, sweep, type AfterHours } from "./afterHours";

declare const scans: Record<string, string>;
export const flat = 0;
export const oak = 1;
export const steel = 2;
export const on = 3;
export const cloth = 4;
export const floor = 5;
export const plaster = 6;
export const shell = 7;
export const velvet = 8;
export const ceiling = 9;
export const shadow = 10;
export const half = pi / 2;
export type Brush = (c: CanvasRenderingContext2D, w: number, h: number) => void;
const maps = new Map<string, T.Texture>();
const box = new T.BoxGeometry();
const drum = new T.CylinderGeometry(0.5, 0.5, 1, 22);
const round = new T.SphereGeometry(0.5, 16, 9);
const lowSphere = new T.SphereGeometry(0.5, 7, 5);
const tip = new T.CylinderGeometry(0.5, 0.36, 1, 17);
const wire = new T.CylinderGeometry(0.5, 0.5, 1, 7);
const axis = new T.Vector3(0, 1, 0);
const sheet = new T.PlaneGeometry(1, 1);
const turns = (yaw = 0, tilt = 0, lean = 0) => new T.Quaternion().setFromEuler(new T.Euler(tilt, yaw, lean, "YXZ"));
// The terrace and its connecting floors share linear, repeating scans.
// Their materials all leave together, so releaseRoom can retire each map once.
export function terraceScan(key: string) {
  const cached = maps.get(key);
  if (cached) return cached;
  const map = new T.Texture();
  map.wrapS = T.RepeatWrapping;
  map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  map.colorSpace = T.NoColorSpace;
  maps.set(key, map);
  function ready(image: HTMLImageElement | HTMLCanvasElement) {
    map.image = image;
    map.needsUpdate = true;
  }
  function fallback() {
    const pixel = document.createElement("canvas");
    pixel.width = 1;
    pixel.height = 1;
    const ctx = pixel.getContext("2d")!;
    ctx.fillStyle = key.includes("_nor_") ? "#8080ff" : "#808080";
    ctx.fillRect(0, 0, 1, 1);
    ready(pixel);
  }
  if (scans[key]) new T.ImageLoader().load(scans[key], ready, undefined, fallback);
  else fallback();
  return map;
}
type Press = { mesh: T.BufferGeometry; attr: number[]; tint: T.Color[]; matrices: T.Matrix4[] };
type Spot = { x: number; z: number; r: number; color: number; strength: number };
type Contact = { x: number; z: number; w: number; d: number; alpha: number };
const sources = `
  varying vec3 P,N,base;
  varying float material;
  uniform float t, shade, room, scanX, origin, startZ, clinic;
  uniform sampler2D luma,glints,grain,stone,wall,night,contacts;
  vec2 uvLamp(vec2 p){return vec2(p.x/16.+.5,(p.y+1.)/30.);}
  float sat(float k){return clamp(k,0.,1.);}
  void main(){
    vec3 p=P-vec3(origin,0.,startZ), n=normalize(N);
    vec3 eye=normalize(cameraPosition-P);
    float normalEye=max(dot(n,eye),.001);
    float dist=length(cameraPosition-P);
    vec2 uv=abs(n.y)>.55?p.xz:(abs(n.x)>.48?p.zy:p.xy);
    vec2 loc=uvLamp(p.xz);
    vec3 light=texture2D(luma,loc).rgb;
    float touch=texture2D(contacts,loc).r;
    vec3 surf=base;
    vec3 env=vec3(.023,.04,.056);
    vec3 castLight=mix(env,vec3(.08,.047,.028),min(room*.51,1.));
    float vf=smoothstep(.34,2.89,p.y);
    float refl=0.;
    float m=floor(material+.5);
    bool pavement=m==5.;
    if(m==1.) {
      vec3 timber=texture2D(grain,uv*vec2(.41,.98)).rgb;
      surf*=mix(vec3(.55),timber*2.46,.74);
      refl=.14;
    }else if(m==2.){
      float stripe=texture2D(stone,uv*vec2(.2,1.83)).g;
      surf*=.73+stripe*.6;
      refl=.67;
    }else if(m==4.||m==8.){
      float weave=.93+.042*sin(730.*uv.x)*sin(350.*uv.y);
      if(m==8.)weave*=.8+.12*sin(uv.x*16.)+.083*cos(uv.y*9.);
      surf*=weave*(.55+.98*texture2D(wall,uv*.42).g);
    }else if(pavement){
      vec3 grit=texture2D(stone,p.xz*.54).rgb;
      surf*=.57+grit*.86;
      vec2 tile=abs(fract(p.xz/(room<.5?.56:1.17))-.5);
      float joint=.5-max(tile.x,tile.y);
      surf*=.7+.3*smoothstep(.001,.006,joint);
      refl=room<.5?.056:.275;
      if(room>1.5&&abs(p.x)<1.75) {
        float trim=1.-smoothstep(.003,.024,abs(abs(p.x)-1.56));
        float motifs=.35+.42*pow(abs(cos(p.z*6.25+1.72*cos(p.x*3.14))),11.);
        surf=mix(vec3(.37,.027,.018)*(.59+motifs)*(.5+grit.g),vec3(.65,.38,.14),trim);
        refl=.02;
      }
    }else if(m==6.||m==9.){
      vec3 fleck=texture2D(wall,uv*.27).rgb;
      surf*=.59+fleck*.71;
      surf*=.94+.06*sin(uv.x*1.33+fleck.r*2.35);
      surf*=.65+.35*smoothstep(.03,.82,p.y);
    }else if(m==7.){
      surf*=.82+.18*n.y;
      refl=.26;
    }
    vec3 key=normalize(vec3(-.32,.89,.19));
    float side=max(dot(n,key),0.);
    float facing=.79+.25*side-.19*n.x+.064*n.z;
    float nearWall=1.-.39*smoothstep(5.74,6.86,abs(p.x));
    float occlusion=max(.13,mix(touch,1.,smoothstep(.04,.91,p.y)))*nearWall;
    float heat=room<.5?(.984+.016*cos(33.*t)):.99;
    vec3 bounce=castLight+light*(.53+.52*side+.14*vf);
    bounce*=mix(vec3(1.),vec3(1.12,.64,.69),shade*.54);
    vec3 col=surf*(facing*bounce*occlusion*heat);
    vec3 ray=reflect(-eye,n);
    float fres=pow(1.-normalEye,3.);
    if(refl>.001){
      float edge=sat(ray.y*1.9);
      vec3 envLight=texture2D(glints,uvLamp(p.xz+ray.xz*(3.36-p.y)/max(.04,ray.y))).rgb;
      col+=refl*(.103+.22*fres)*light*pow(sat(normalEye),.34);
      col+=envLight*edge*refl*(.6+fres*2.)*occlusion;
      col+=refl*vec3(.11,.141,.126)*fres;
    }
    if(m==3.)col=base*1.2;
    if(m==10.)col=base*.055;
    if(clinic>.001){
      // The brochure turns the colour of a waiting room, from the carpet up.
      float cool=smoothstep(.04,.94,clinic*1.2-.13*p.y);
      float luma=dot(col,vec3(.299,.587,.114));
      vec3 hospital=mix(col,vec3(luma),.56)*vec3(.6,1.14,1.26)+vec3(.014,.044,.037);
      col=mix(col,hospital,cool);
    }
    if(room>1.5&&scanX<9.){
      vec2 xy=(p.xz-vec2(scanX,${sweep.z}))/vec2(${sweep.rx},${sweep.rz});
      float spot=(1.-smoothstep(.9,1.055,length(xy)))*(.64+.36*exp(-2.*dot(xy,xy)));
      col+=spot*vec3(.8,.035,.006)*sat(2.-p.y);
    }
    float haze=1.-exp(-.00098*dist*dist);
    col=mix(col,mix(vec3(.019,.039,.049),vec3(.056,.029,.024),min(1.,room)),haze);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`;
const positions = `
  attribute float kind;
  varying vec3 P,N,base;
  varying float material;
  uniform float drop;
  void main(){
    mat3 matrix=mat3(instanceMatrix);
    vec3 sn=normal/vec3(dot(matrix[0],matrix[0]),dot(matrix[1],matrix[1]),dot(matrix[2],matrix[2]));
    N=normalize(mat3(modelMatrix)*matrix*sn);
    P=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    if(P.y>3.04&&P.z>1.62&&P.z<18.8)P.y-=drop;
    material=kind;
    base=instanceColor;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }
`;
const halo = deferredPaint(120, 120, (c) => {
  const g = c.createRadialGradient(60, 60, 0, 60, 60, 60);
  g.addColorStop(0, "white");
  g.addColorStop(0.2, "#ffffff8a");
  g.addColorStop(0.51, "#ffffff30");
  g.addColorStop(1, "#fff0");
  c.fillStyle = g;
  c.fillRect(0, 0, 120, 120);
});
export class Room {
  root = new T.Group();
  batch = new Map<number, Press>();
  lamps: Spot[] = [];
  contacts: Contact[] = [];
  steps: ((h: AfterHours, t: number) => void)[] = [];
  private seed = 36881;
  private mood = {
    t: { value: 0 },
    shade: { value: 0 },
    room: { value: 0 },
    scanX: { value: 20 },
    clinic: { value: 0 },
    drop: { value: 0 },
  };
  constructor(
    public id: number,
    readonly origin = hallX,
    readonly startZ = 0,
  ) {
    this.root.position.set(origin, 0, startZ);
    this.mood.room.value = id;
    this.seed += id * 17;
  }
  rnd() {
    this.seed = (1664525 * this.seed + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }
  pick<T>(list: T[]) {
    return list[Math.floor(this.rnd() * list.length)];
  }
  private shape(
    mesh: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    mat: number,
    q: T.Quaternion,
  ) {
    let pack = this.batch.get(mesh.id);
    if (!pack) {
      pack = { mesh, attr: [], matrices: [], tint: [] };
      this.batch.set(mesh.id, pack);
    }
    const m = new T.Matrix4()
      .makeRotationFromQuaternion(q)
      .scale(new T.Vector3(w, h, d))
      .setPosition(x, y, z);
    pack.matrices.push(m);
    pack.attr.push(mat);
    pack.tint.push(new T.Color(color));
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    m = flat,
    yaw = 0,
    tilt = 0,
    lean = 0,
  ) {
    this.shape(box, x, y, z, w, h, d, c, m, turns(yaw, tilt, lean));
  }
  cyl(x: number, y: number, z: number, r: number, h: number, c: number, m = flat, tilt = 0, lean = 0) {
    this.shape(drum, x, y, z, 2 * r, h, r * 2, c, m, turns(0, tilt, lean));
  }
  vase(x: number, y: number, z: number, r: number, h: number, c: number, m = shell) {
    this.shape(tip, x, y, z, 2 * r, h, r * 2, c, m, turns());
  }
  orb(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    m = flat,
    yaw = 0,
    tilt = 0,
    lean = 0,
  ) {
    this.shape(w < 0.055 ? lowSphere : round, x, y, z, w, h, d, c, m, turns(yaw, tilt, lean));
  }
  line(x: number, y: number, z: number, a: number, b: number, e: number, r: number, c: number, m = steel) {
    const d = new T.Vector3(a - x, b - y, e - z);
    const length = d.length();
    if (length < 0.0001) return;
    const q = new T.Quaternion().setFromUnitVectors(axis, d.normalize());
    this.shape(wire, (x + a) / 2, (y + b) / 2, (z + e) / 2, r * 2, length, r * 2, c, m, q);
  }
  light(x: number, z: number, color: number, r = 3, strength = 0.98) {
    this.lamps.push({ x, z, color, r, strength });
  }
  shade(x: number, z: number, w: number, d: number, alpha = 0.85) {
    this.contacts.push({ x, z, w, d, alpha });
  }
  glow(x: number, y: number, z: number, w: number, h: number, color: number, opacity = 0.29) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: halo(),
        color,
        opacity,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    s.position.set(x, y, z);
    s.scale.set(w, h, 1);
    this.root.add(s);
    return s;
  }
  sheet(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    map: T.Texture,
    angle = pi,
    tilt = 0,
    alpha = false,
  ) {
    const m = new T.Mesh(sheet, new T.MeshBasicMaterial({ map, transparent: alpha, depthWrite: !alpha }));
    m.position.set(x, y, z);
    m.scale.set(w, h, 1);
    m.rotation.set(tilt, angle, 0, "YXZ");
    this.root.add(m);
    return m;
  }
  sign(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    title: string,
    small: string,
    bg = "#1d3437",
    ink = "#ebd5ac",
    angle = pi,
  ) {
    const map = paint(640, Math.round((640 * h) / w), (c, u, v) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, u, v);
      c.fillStyle = ink;
      c.strokeStyle = ink;
      c.globalAlpha = 0.64;
      c.lineWidth = 1.5;
      c.strokeRect(8, 8, u - 16, v - 16);
      c.globalAlpha = 1;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = `600 ${Math.min(
        Math.floor(v * (small ? 0.37 : 0.53)),
        Math.floor(525 / title.length),
      )}px SimSun,serif`;
      c.fillText(title, u / 2, v * (small ? 0.374 : 0.528));
      if (small) {
        c.font = `${Math.min(Math.floor(v * 0.18), Math.floor(550 / small.length))}px Microsoft YaHei`;
        c.fillText(small, u / 2, v * 0.754);
      }
    });
    return this.sheet(x, y, z, w, h, map, angle);
  }
  picture(file: string) {
    const key = `img:${file}`;
    if (!maps.has(key)) {
      const im = new T.TextureLoader().load(scans[file]);
      im.colorSpace = T.SRGBColorSpace;
      im.anisotropy = 4;
      maps.set(key, im);
    }
    return maps.get(key)!;
  }
  bake() {
    const layer = (spec: boolean, contact = false) => paint(448, 840, (c, w, h) => {
        c.fillStyle = contact ? "white" : spec ? "#050606" : "#25323c";
        c.fillRect(0, 0, w, h);
        const sx = (x: number) => (w * (x + 8)) / 16;
        const sz = (z: number) => h * (1 - (z + 1) / 30);
        if (contact) {
          for (const q of this.contacts) {
            c.save();
            c.translate(sx(q.x), sz(q.z));
            c.scale(q.w * 14, q.d * 14);
            const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
            grad.addColorStop(0, "black");
            grad.addColorStop(0.5, "#000c");
            grad.addColorStop(1, "#0000");
            c.fillStyle = grad;
            c.globalAlpha = q.alpha;
            c.fillRect(-1, -1, 2, 2);
            c.restore();
          }
        } else {
          c.globalCompositeOperation = "lighter";
          for (const l of this.lamps) {
            const x = sx(l.x);
            const z = sz(l.z);
            const r = l.r * (spec ? 6 : 28);
            const g = c.createRadialGradient(x, z, 0, x, z, r);
            const hex = `#${new T.Color(l.color).getHexString()}`;
            g.addColorStop(0, hex);
            g.addColorStop(0.2, hex + (spec ? "8f" : "d9"));
            g.addColorStop(0.55, `${hex}61`);
            g.addColorStop(1, `${hex}00`);
            c.globalAlpha = Math.min(1, l.strength * (spec ? 0.93 : 0.73));
            c.fillStyle = g;
            c.fillRect(x - r, z - r, 2 * r, 2 * r);
          }
        }
      });
    const mat = new T.ShaderMaterial({
      vertexShader: positions,
      fragmentShader: sources,
      uniforms: {
        ...this.mood,
        origin: { value: this.origin },
        startZ: { value: this.startZ },
        luma: { value: layer(false) },
        contacts: { value: layer(false, true) },
        glints: { value: layer(true) },
        grain: { value: terraceScan("wood_table_001_diff_1k.jpg") },
        stone: { value: terraceScan("concrete_floor_02_diff_1k.jpg") },
        wall: { value: terraceScan("rough_plaster_03_diff_1k.jpg") },
      },
    });
    for (const { mesh, attr, matrices, tint } of this.batch.values()) {
      const geom = mesh.clone();
      geom.setAttribute("kind", new T.InstancedBufferAttribute(new Float32Array(attr), 1));
      const m = new T.InstancedMesh(geom, mat, matrices.length);
      matrices.forEach((q, i) => {
        m.setMatrixAt(i, q);
        m.setColorAt(i, tint[i]);
      });
      this.root.add(m);
    }
    this.batch.clear();
    this.lamps.length = 0;
    this.contacts.length = 0;
    return this;
  }
  // The banquet shares its plates and chair trim across six tables. Cull
  // cells of the large static batches without splitting them into more draws.
  detailView() {
    const slices: ReturnType<typeof sliceInstances>[] = [];
    this.root.updateWorldMatrix(true, true);
    for (const mesh of this.root.children) {
      if (!(mesh instanceof T.InstancedMesh) || !mesh.geometry.hasAttribute("kind")) continue;
      const triangles = (mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count) / 3;
      if (triangles * mesh.count > 40000) slices.push(sliceInstances(mesh, ["kind"], 2.36));
    }
    const clip = new T.Matrix4();
    const view = new T.Frustum();
    return (camera?: T.Camera) => {
      if (camera) {
        view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
        // The vertex shader lowers the ceiling. Include the entire sweep
        // between the baked position and the current displaced position.
        for (const plane of view.planes) plane.constant += Math.max(0, -plane.normal.y * this.mood.drop.value);
      }
      for (const update of slices) update(camera ? view : null);
    };
  }
  draw(h: AfterHours, t: number) {
    const shift = h.inside && !h.end && this.origin === hallX;
    const pressure = shift ? h.spill : 0;
    this.mood.shade.value = pressure;
    this.mood.t.value = t;
    this.mood.drop.value = shift ? 0.69 * pressure + 0.08 * h.pressure : 0;
    this.mood.scanX.value = h.carried ? h.scan : 20;
    this.mood.clinic.value = shift && this.id === 1 ? h.clinic.light : 0;
    for (const step of this.steps) step(h, t);
  }
}
