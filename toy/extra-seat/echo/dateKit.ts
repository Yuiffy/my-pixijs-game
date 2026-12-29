import { plazaCells } from "./dateVisibility";
import * as T from "three";
import { paint, pi, scene } from "./art";
import { dateFog, dateLighting, dateSurface, makeMood } from "./dateLight";
import { bakeOcclusion } from "./dateOcclusion";
import { riverX } from "./datePlan";

export const floorY = 0.01;
export const palette = {
  iron: 0x253b4a,
  teal: 0x1d4948,
  charcoal: 0x16262b,
  zinc: 0x97a9a8,
  brass: 0xc5965c,
  copper: 0x955d49,
  linen: 0xc6bcaa,
  wood: 0xac7c57,
  rosewood: 0x704633,
  clay: 0xbe7d58,
  ivory: 0xffebd0,
  cream: 0xffd4a2,
  lantern: 0xffad5b,
  coral: 0xeb6752,
  pink: 0xff9683,
  green: 0x64efbd,
  glacial: 0x92edff,
  jade: 0x489b81,
};
export const plaster = 0;
export const wood = 1;
export const metal = 2;
export const ceramic = 3;
export const lamp = 4;
export const cloth = 5;
export const leaf = 6;
export const paving = 7;
export const tiles = 8;
export const safety = 9;
export const matte = 10;
export const galleryWall = 11;
export const carpet = 12;

type Stamp = { shape: T.BufferGeometry; transforms: T.Matrix4[]; tints: T.Color[]; kinds: number[] };
type Update = (
  t: number,
  dt: number,
  round: number,
  chase: boolean,
  kind: boolean,
  open: boolean,
  canLeave?: boolean,
  echoDoor?: boolean,
) => void;
const axis = new T.Vector3(0, 1, 0);
const half = pi / 2;

// One instanced batch per shape and plaza section. Each little chair, blossom
// and skylight fitting shares the same lit material.
export class Kit {
  root = new T.Group();
  mood = makeMood();
  lights = dateLighting(this.mood);
  material = dateSurface(this.lights);
  actions: Update[] = [];
  private state = 49731;
  private batches = new Map<string, Stamp>();
  private cube = new T.BoxGeometry();
  private wire = new T.CylinderGeometry(0.5, 0.5, 1, 4, 1, true);
  private tube = new T.CylinderGeometry(0.5, 0.5, 1, 8);
  private small = new T.CylinderGeometry(0.5, 0.5, 1, 14);
  private round = new T.CylinderGeometry(0.5, 0.5, 1, 32);
  private sphere = new T.SphereGeometry(0.5, 14, 9);
  private pollen = new T.SphereGeometry(0.5, 5, 3);
  private taper = new T.CylinderGeometry(0.5, 0.365, 1, 18);
  private flares: { x: number; y: number; z: number; w: number; h: number; c: number; a: number }[] =
    [];
  constructor() {
    this.root.name = "汀岸里";
    scene.add(this.root);
  }
  random() {
    this.state = (1664525 * this.state + 1013904223) % 4294967296;
    return this.state / 4294967296;
  }
  pick(arr: number[]) {
    return arr[Math.floor(this.random() * arr.length)];
  }
  shape(
    g: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: number,
    material: number,
    rotation?: T.Quaternion,
  ) {
    const section = Math.floor((z + 3) / 18);
    const lateral = z >= 15 && z < 33 ? (x > riverX + 7 ? 1 : x < riverX - 7 ? -1 : 0) : 0;
    const id = `${g.id}-${section}-${lateral}`;
    let data = this.batches.get(id);
    if (!data) {
      data = { shape: g, transforms: [], tints: [], kinds: [] };
      this.batches.set(id, data);
    }
    const matrix = new T.Matrix4();
    if (rotation) matrix.makeRotationFromQuaternion(rotation);
    matrix.scale(new T.Vector3(w, h, d));
    matrix.setPosition(x, y, z);
    data.transforms.push(matrix);
    data.tints.push(new T.Color(tint));
    data.kinds.push(material);
  }
  rot(ry = 0, rx = 0, rz = 0) {
    return new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ"));
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    m = matte,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    this.shape(this.cube, x, y, z, w, h, d, c, m, this.rot(ry, rx, rz));
  }
  oval(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    m = matte,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    this.shape(this.sphere, x, y, z, w, h, d, c, m, this.rot(ry, rx, rz));
  }
  bud(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    m = matte,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    this.shape(this.pollen, x, y, z, w, h, d, c, m, this.rot(ry, rx, rz));
  }
  pipe(
    x: number,
    y: number,
    z: number,
    xx: number,
    yy: number,
    zz: number,
    r: number,
    c: number,
    m = metal,
  ) {
    const v = new T.Vector3(xx - x, yy - y, zz - z);
    const length = v.length();
    if (length < 0.00001) return;
    const q = new T.Quaternion().setFromUnitVectors(axis, v.normalize());
    this.shape(
      r < 0.0115 ? this.wire : this.tube,
      (x + xx) * 0.5,
      (y + yy) * 0.5,
      (z + zz) * 0.5,
      2 * r,
      length,
      2 * r,
      c,
      m,
      q,
    );
  }
  cyl(x: number, y: number, z: number, r: number, h: number, c: number, m = matte, ry = 0, rx = 0) {
    this.shape(r < 0.047 ? this.tube : r < 0.146 ? this.small : this.round, x, y, z, r * 2, h, r * 2, c, m, this.rot(ry, rx));
  }
  pot(x: number, y: number, z: number, r: number, h: number, c: number, m = ceramic) {
    this.shape(this.taper, x, y, z, r * 2, h, r * 2, c, m);
  }
  light(x: number, z: number, color: number, r: number, power = 1) {
    this.lights.lamp(x, z, color, r, power);
  }
  glow(x: number, y: number, z: number, c: number, w: number, h: number, a = 0.29) {
    this.flares.push({ x, y, z, w, h, a, c });
  }
  shadow(x: number, z: number, w: number, d: number, opacity = 0.72, tilt = 0) {
    this.lights.contact(x, z, w, d, opacity, tilt);
  }
  frame(x: number, z: number, angle: number) {
    const u = Math.sin(angle);
    const v = Math.cos(angle);
    const point = (xx: number, zz: number) => [x + v * xx + u * zz, z - u * xx + v * zz] as const;
    return {
      point,
      box: (
        xx: number,
        y: number,
        zz: number,
        w: number,
        h: number,
        d: number,
        c: number,
        m = matte,
        ry = 0,
        rx = 0,
        rz = 0,
      ) => {
        const [a, b] = point(xx, zz);
        this.box(a, y, b, w, h, d, c, m, angle + ry, rx, rz);
      },
      rod: (
        xx: number,
        y: number,
        zz: number,
        X: number,
        Y: number,
        Z: number,
        r: number,
        c: number,
        m = metal,
      ) => {
        const [a, b] = point(xx, zz);
        const [p, q] = point(X, Z);
        this.pipe(a, y, b, p, Y, q, r, c, m);
      },
    };
  }
  board(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle: number,
    map: T.Texture,
    transparent = false,
    emergency = false,
  ) {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.ShaderMaterial({
        uniforms: { ...this.mood, drawing: { value: map }, retain: { value: emergency ? 0.79 : 0 } },
        transparent,
        depthWrite: !transparent,
        vertexShader: `
        varying vec3 wp;varying vec2 st;
        void main(){wp=(modelMatrix*vec4(position,1.)).xyz; st=uv;
          gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}
      `,
        fragmentShader: `${dateFog}
        uniform sampler2D drawing;
        uniform float retain;
        varying vec2 st;
        void main(){
          vec4 sampleColor=texture2D(drawing,st);
          vec3 color=mix(sampleColor.rgb,lamps(sampleColor.rgb),.72);
          gl_FragColor=vec4(air(mix(caustic(color),sampleColor.rgb,retain)),sampleColor.a);
          #include <colorspace_fragment>
        }
      `,
      }),
    );
    mesh.rotation.y = angle;
    mesh.position.set(x, y, z);
    this.root.add(mesh);
    return mesh;
  }
  private labels = new Map<string, T.Texture>();
  sign(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle: number,
    name: string,
    sub = "",
    bg = "#142632",
    ink = "#fff3c5",
    serif = false,
    emergency = false,
  ) {
    const key = [name, sub, bg, ink, serif, Math.round((w / h) * 100)].join("_");
    let map = this.labels.get(key);
    if (!map) {
      map = paint(560, Math.max(74, Math.min(720, Math.floor((560 * h) / w))), (c, width, height) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, width, height);
        c.lineWidth = 1.6;
        c.strokeStyle = ink;
        c.globalAlpha = 0.6;
        c.strokeRect(8, 8, width - 16, height - 16);
        c.globalAlpha = 1;
        c.fillStyle = ink;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = `${(serif ? "" : "bold ") + Math.floor(height * (sub ? 0.45 : 0.54))}px ${serif ? "SimSun" : "Microsoft YaHei"}`;
        c.fillText(name, width * 0.5, height * (sub ? 0.402 : 0.527), width * 0.89);
        if (sub) {
          c.globalAlpha = 0.92;
          c.font = `bold ${Math.floor(height * 0.132)}px Microsoft YaHei`;
          c.fillText(sub, width * 0.5, height * 0.785, width * 0.875);
        }
        for (let i = 0; i < 6400; i++) {
          c.fillStyle = this.random() > 0.5 ? "#0001" : "#fff1";
          c.fillRect(width * this.random(), height * this.random(), 1.6, 1.6);
        }
      });
      this.labels.set(key, map);
    }
    return this.board(x, y, z, w, h, angle, map, false, emergency);
  }
  private buildFlares() {
    const geo = new T.PlaneGeometry(1, 1);
    const mat = new T.ShaderMaterial({
      uniforms: this.mood,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `
        varying vec3 tint, wp;
        varying vec2 v;
        void main(){
          tint=instanceColor;
          vec4 p=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
          wp=p.xyz; v=uv*2.-1.;
          vec4 pos=viewMatrix*p;
          pos.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
          gl_Position=projectionMatrix*pos;
        }
      `,
      fragmentShader: `${dateFog}
        varying vec3 tint;
        varying vec2 v;
        void main(){
          float d=length(v);
          float intensity=(exp(-4.9*d*d)*.47+exp(-10.*d)*.53)*(1.-smoothstep(.7,1.,d));
          float fade=1.-smoothstep(14.,30.,length(wp-cameraPosition));
          gl_FragColor=vec4(lamps(tint),intensity*fade);
          #include <colorspace_fragment>
        }
      `,
    });
    const lights = new T.InstancedMesh(geo, mat, this.flares.length);
    this.flares.forEach(({ x, y, z, w, h, c, a }, i) => {
      lights.setMatrixAt(i, new T.Matrix4().makeScale(w, h, 1).setPosition(x, y, z));
      lights.setColorAt(i, new T.Color(c).multiplyScalar(a * a));
    });
    lights.renderOrder = 4;
    this.root.add(lights);
  }
  // The gallery door latches behind the player. Avoid rendering the shops
  // and hundreds of bouquets through its opaque back when they turn around.
  visibility(camera?:T.Camera) {
    const terrace = new T.Group();
    const interiors = new T.Group();
    const size = new T.Box3();
    for (const child of this.root.children.slice()) {
      if (child instanceof T.LineSegments) {
        terrace.add(child);
      } else if (child instanceof T.Mesh && child.frustumCulled) {
        size.setFromObject(child);
        if (size.max.z < 48.54) terrace.add(child);
        else if (size.min.z > 49.45) interiors.add(child);
      }
    }
    this.root.add(terrace, interiors);
    const refresh = camera ? plazaCells(this.root, camera) : undefined;
    return (z: number, open: boolean) => {
      if (camera)z = camera.position.z;
      terrace.visible = open || z < 49.33;
      interiors.visible = z > 18.54 || open;
      refresh?.(open);
    };
  }
  bakeStructure() {
    this.lights.uniforms.structure.value = bakeOcclusion(this.batches);
  }
  bake() {
    const foliage = dateSurface(this.lights);
    foliage.side = T.DoubleSide;
    this.batches.forEach((group) => {
      const geometry = group.shape.clone();
      geometry.setAttribute("iKind", new T.InstancedBufferAttribute(new Float32Array(group.kinds), 1));
      const mesh = new T.InstancedMesh(geometry, group.shape.userData.foliage ? foliage : this.material, group.transforms.length);
      group.transforms.forEach((m, i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, group.tints[i]);
      });
      this.root.add(mesh);
    });
    this.buildFlares();
    this.batches.clear();
    this.labels.clear();
    this.flares.length = 0;
  }
}
export const quarterTurn = half;
