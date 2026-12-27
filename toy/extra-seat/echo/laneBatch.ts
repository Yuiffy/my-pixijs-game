import { fixedFittings } from "./laneSlices";
import * as T from "three";
import { paint, realtime, scene, vec } from "./art";

// Small repeated fittings are grouped by place and primitive. The existing
// baked walls keep the large light pools, these pieces use a cheap diffuse
// and metal highlight so a whole cabinet costs only a handful of draws.
function brushedMetal() {
  const wear = paint(384, 384, (c, w, h) => {
    let seed = 1921;
    const sample = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    c.fillStyle = "#888";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 32000; i++) {
      c.fillStyle = sample() < 0.52 ? "#20202049" : "#dfdfdf40";
      const grains = i % 91 === 1;
      c.fillRect(
        w * sample(),
        h * sample(),
        grains ? 1.7 : 1 + 1.6 * sample(),
        grains ? 4 + 56 * sample() : 2,
      );
    }
  });
  wear.wrapS = T.RepeatWrapping;
  wear.wrapT = T.RepeatWrapping;
  wear.colorSpace = T.NoColorSpace;
  return wear;
}
const material = new T.ShaderMaterial({
  uniforms: {
    ...T.UniformsUtils.clone(T.UniformsLib.fog),
    grit: { value: null as T.Texture | null },
    sources: { value: realtime },
  },
  fog: true,
  vertexShader: `
    attribute float finish;
    attribute vec3 poolAxis,poolColor;
    uniform vec4 sources[6];
    varying vec3 lighting,axis,gloss;
    varying vec3 vColor, wp, N;
    varying float trim;
    void main(){
      mat3 m=mat3(instanceMatrix);
      vec3 n=normal / vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
      N=normalize(mat3(modelMatrix)*m*n);
      vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
      vColor=instanceColor;
      wp=p.xyz;trim=finish;
      axis=poolAxis;
      lighting=poolColor;
      gloss=vec3(0.);
      vec3 eye=normalize(cameraPosition-wp);
      float diffuse=max(0.,dot(N,axis));
      lighting*=.13+.56*diffuse;
      for(int i=0;i<6;i++){
        if(sources[i].w<=0.) continue;
        vec3 delta=sources[i].xyz-wp;
        float r2=dot(delta,delta);
        if(r2>=49.)continue;
        vec3 dir=delta*inversesqrt(.001+r2);
        float wrap=.19+.81*max(0.,dot(N,dir));
        float power=sources[i].w*(1.-smoothstep(1.,49.,r2))/(1.+r2);
        vec3 tint=i==5?vec3(1.,.053,.018):vec3(.95,.85,.55);
        lighting+=tint*power*wrap*.62;
        vec3 halfway=normalize(eye+dir);
        gloss+=tint*power*pow(max(0.,dot(N,halfway)),26.);
      }
      gl_Position=projectionMatrix*viewMatrix*p;
    }
  `,
  fragmentShader: `
    uniform sampler2D grit;
    uniform vec3 fogColor;
    uniform float fogDensity;
    varying vec3 vColor,wp,N;
    varying vec3 lighting,axis,gloss;
    varying float trim;
    void main(){
      vec3 eye=cameraPosition-wp;
      float d=length(eye);
      eye/=max(.001,d);
      vec3 n=normalize(N);
      float near=1./(1.+.44*d*d);
      float diffuse=.353+.22*n.y+.12*max(dot(eye,n),0.);
      float sky=max(0.,dot(n,normalize(vec3(-.51,.82,-.36))));
      vec3 ambient=vec3(.53,.665,.75);
      if(wp.z>76.8)ambient=vec3(.77,.611,.52);
      else if(wp.z<45.)ambient=mix(ambient,vec3(.83,.66,.51),.46+.34*sin(wp.x*.32+wp.z*.26));
      vec2 local=abs(n.y)>.63?wp.xz:abs(n.x)>.7?wp.zy:wp.xy;
      float grain=texture2D(grit,local*.39).r;
      vec3 light=ambient*(diffuse+.22*sky)+near*vec3(.35,.347,.296)+lighting;
      vec3 color=vColor*light;
      float edge=pow(1.-clamp(dot(n,eye),0.,1.),3.);
      if((trim>.5 && trim<1.5)||(trim>2.5 && trim<3.5)){
        vec3 ray=reflect(-eye,n);
        float stripe=pow(abs(cos(ray.y*6.7+ray.x*1.81+1.77)),9.);
        float source=pow(max(0.,dot(ray,axis)),12.);
        float brushed=texture2D(grit,local*vec2(.3,2.7)).r;
        float spec=(.21+.67*brushed)*(.126+edge*.44);
        color+=(vColor+.029)*spec*stripe+ambient*edge*.061;
        color+=light*(.12+.38*edge)*source+gloss*.112;
      }else color+=gloss*.019;
      color*=.752+.423*grain;
      if(trim>1.5 && trim<2.5)color=vColor;
      if(trim>2.5 && trim<3.5) {
        vec2 p=vec2(wp.x,(wp.y-.439)-wp.z)*45.;
        float pixel=length(fwidth(p));
        p.x+=.5*mod(floor(p.y),2.);
        vec2 disk=fract(p)-.5;
        float radius=length(disk);
        float softness=clamp(pixel*.45,.036,.222);
        float hole=1.-smoothstep(.2-softness,.2+softness,radius);
        hole=mix(hole,.126,smoothstep(.46,.97,pixel));
        color*=1.-.69*hole;
      }
      if(trim>3.5) {
        float fiber=texture2D(grit,local*3.3).r;
        color*=.83+.32*fiber;
        color+=vec3(.019,.014,.009)*edge;
      }
      float fog=1.-exp(-fogDensity*fogDensity*d*d);
      gl_FragColor=vec4(mix(color,fogColor,fog),1.);
      #include <colorspace_fragment>
    }
  `,
});

const solid = new T.BoxGeometry();
const round = new T.CylinderGeometry(0.5, 0.5, 1, 18);
const spindle = new T.CylinderGeometry(0.5, 0.5, 1, 7);
const tapered = new T.CylinderGeometry(0.5, 0.36, 1, 12);
const oval = new T.SphereGeometry(0.5, 12, 8);
const bud = new T.SphereGeometry(0.5, 7, 5);
const hoop = new T.TorusGeometry(0.5, 0.039, 6, 24);
const axis = vec(0, 1, 0);
type Stamp = { m: T.Matrix4; tint: number; kind: number };

export class LaneBatch {
  private shapes = new Map<T.BufferGeometry, Stamp[]>();
  root = new T.Group();
  constructor(y: number, name: string) {
    material.uniforms.grit.value ??= brushedMetal();
    this.root.name = name;
    this.root.position.y = y;
    scene.add(this.root);
  }
  turn(y = 0, x = 0, z = 0) {
    return new T.Quaternion().setFromEuler(new T.Euler(x, y, z, "YXZ"));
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
    kind = 0,
    q?: T.Quaternion,
  ) {
    if (!this.shapes.has(g)) this.shapes.set(g, []);
    const m = new T.Matrix4();
    if (q) m.makeRotationFromQuaternion(q);
    m.scale(vec(w, h, d));
    m.setPosition(x, y, z);
    this.shapes.get(g)!.push({ m, tint, kind });
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    kind = 0,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    this.shape(solid, x, y, z, w, h, d, c, kind, this.turn(ry, rx, rz));
  }
  ring(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    c: number,
    ry = 0,
    rx = 0,
    thickness = 1,
  ) {
    this.shape(hoop, x, y, z, w, h, thickness, c, 1, this.turn(ry, rx));
  }
  cyl(x: number, y: number, z: number, r: number, h: number, c: number, kind = 0, ry = 0, rx = 0) {
    this.shape(r < 0.052 ? spindle : round, x, y, z, r * 2, h, r * 2, c, kind, this.turn(ry, rx));
  }
  pot(x: number, y: number, z: number, r: number, h: number, c: number, kind = 0) {
    this.shape(tapered, x, y, z, r * 2, h, r * 2, c, kind);
  }
  ball(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    kind = 0,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    this.shape(w + h + d < 0.38 ? bud : oval, x, y, z, w, h, d, c, kind, this.turn(ry, rx, rz));
  }
  rod(
    x: number,
    y: number,
    z: number,
    X: number,
    Y: number,
    Z: number,
    r: number,
    c: number,
    kind = 1,
  ) {
    const gap = vec(X - x, Y - y, Z - z);
    const h = gap.length();
    if (h < 0.0001) return;
    const q = new T.Quaternion().setFromUnitVectors(axis, gap.normalize());
    this.shape(spindle, (x + X) * 0.5, (y + Y) * 0.5, (z + Z) * 0.5, r * 2, h, 2 * r, c, kind, q);
  }
  frame(x: number, z: number, yaw: number) {
    const s = Math.sin(yaw);
    const c = Math.cos(yaw);
    const point = (u: number, v: number) => [x + u * c + v * s, z - u * s + v * c] as const;
    return {
      point,
      box: (
        u: number,
        y: number,
        v: number,
        w: number,
        h: number,
        d: number,
        tint: number,
        kind = 0,
        rx = 0,
        rz = 0,
      ) => {
        const [xx, zz] = point(u, v);
        this.box(xx, y, zz, w, h, d, tint, kind, yaw, rx, rz);
      },
      rod: (
        u: number,
        y: number,
        v: number,
        U: number,
        Y: number,
        V: number,
        r: number,
        tint: number,
        kind = 1,
      ) => {
        const [xx, zz] = point(u, v);
        const [a, b] = point(U, V);
        this.rod(xx, y, zz, a, Y, b, r, tint, kind);
      },
    };
  }
  bake() {
    this.shapes.forEach((stamps, geometry) => {
      const shape = geometry.clone();
      shape.setAttribute(
        "finish",
        new T.InstancedBufferAttribute(new Float32Array(stamps.map((q) => q.kind)), 1),
      );
      const mesh = new T.InstancedMesh(shape, material, stamps.length);
      stamps.forEach((s, i) => {
        mesh.setMatrixAt(i, s.m);
        mesh.setColorAt(i, new T.Color(s.tint));
      });
      fixedFittings(mesh);
      this.root.add(mesh);
    });
    this.shapes.clear();
  }
}
