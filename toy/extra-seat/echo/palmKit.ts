import * as T from "three";
// eslint-disable-next-line import/extensions
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const skin = 0xe1a98f;
export const joint = 0xce9278;
export const rosy = 0xe29d86;
export const nail = 0xf2c4a9;
type XYZ = [number, number, number];
export type Knot = [number, number, number, number, number];

// The arm travels with the eye. Light it in camera space so it can turn
// over as the wrist rolls, without baking a second light into the palm.
const finish = new T.ShaderMaterial({
  vertexColors: true,
  vertexShader: `
    varying vec3 base,viewN,eye,local;
    void main() {
      base=color;
      local=position;
      viewN=normalMatrix*normal;
      vec4 v=modelViewMatrix*vec4(position,1.);
      eye=-v.xyz;
      gl_Position=projectionMatrix*v;
    }`,
  fragmentShader: `
    varying vec3 base,viewN,eye,local;
    void main() {
      vec3 N=normalize(viewN), V=normalize(eye);
      vec3 L=normalize(vec3(-.36,.857,.489));
      float f=clamp(dot(N,L)*.61+.39,0.,1.);
      float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
      float sheen=pow(clamp(dot(N,normalize(V+L)),0.,1.),25.);
      float grain=fract(52.982*fract(dot(floor(local*660.),vec3(.06711,.00583,.02831))))-.5;
      float edge=length(fwidth(local));
      float fine=1.-smoothstep(.00084,.00319,edge);
      vec3 shade=base*(vec3(.385,.349,.347)+f*vec3(.708,.67,.6));
      if(base.r>base.g*1.38) {
        shade*=1.+fine*grain*.061;
        shade+=vec3(.051,.034,.023)*sheen+vec3(.057,.036,.027)*rim;
      }else{
        float weave=.9*sin(dot(local,vec3(1307.,499.,112.)))+cos(dot(local,vec3(681.,-472.,1137.)));
        shade*=1.+fine*(grain*.24+.094*weave);
        shade+=vec3(.019,.023,.026)*rim;
      }
      gl_FragColor=vec4(shade,1.);
      #include <colorspace_fragment>
    }`,
});
export function palmKit() {
  const parts: T.BufferGeometry[] = [];
  function add(g: T.BufferGeometry, c: number) {
    const color = new T.Color(c);
    const rgb = new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3);
    for (let i = 0; i < rgb.count; i++) rgb.setXYZ(i, color.r, color.g, color.b);
    g.setAttribute("color", rgb);
    parts.push(g);
  }
  function shape(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    ry = 0,
    rx = 0,
    rz = 0,
    count = 16,
  ) {
    const g = new T.SphereGeometry(0.5, count, Math.max(6, Math.round(count * 0.63)));
    g.scale(w, h, d).rotateZ(rz).rotateX(rx).rotateY(ry)
.translate(x, y, z);
    add(g, c);
  }
  function oval([x, y, z]: XYZ, [a, b, c]: XYZ, color = skin, rx = 0, ry = 0, rz = 0) {
    shape(x * 0.001, y * 0.001, z * 0.001, a * 0.002, b * 0.002, c * 0.002, color, ry, rx, rz);
  }
  function filament(points: number[][], r: number, c: number, steps = 9) {
    add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z))),
        steps,
        r,
        6,
      ),
      c,
    );
  }
  // An elliptical cross-section follows each digit. Transport the transverse
  // axis between rings to avoid the sudden twists of a fixed world-up axis.
  function tube(knots: Knot[], color = skin, sides = 18, up = new T.Vector3(1, 0, 0)) {
    const path = new T.CatmullRomCurve3(
      knots.map(([x, y, z]) => new T.Vector3(x, y, z)),
      false,
      "catmullrom",
      0.38,
    );
    const sizes = new T.CatmullRomCurve3(
      knots.map(([, , , a, b], i) => new T.Vector3(a, b, i)),
      false,
      "catmullrom",
      0.32,
    );
    const steps = (knots.length - 1) * 4;
    const positions: number[] = [];
    const indices: number[] = [];
    const tex: number[] = [];
    const cross = up.clone().normalize();
    const second = new T.Vector3();
    const rotate = new T.Quaternion();
    const previous = path.getTangent(0);
    if (Math.abs(cross.dot(previous)) > 0.978) cross.set(0, Math.abs(previous.y) < 0.9 ? 1 : 0, Math.abs(previous.y) < 0.9 ? 0 : 1);
    cross.addScaledVector(previous, -cross.dot(previous)).normalize();
    const q = new T.Vector3();
    for (let j = 0; j <= steps; j++) {
      const f = j / steps;
      const t = path.getTangent(f);
      const v = path.getPoint(f);
      const radii = sizes.getPoint(f);
      cross.applyQuaternion(rotate.setFromUnitVectors(previous, t));
      previous.copy(t);
      second.crossVectors(t, cross);
      for (let i = 0; i < sides; i++) {
        const angle = (2 * Math.PI * i) / sides;
        q.copy(v)
          .addScaledVector(cross, Math.max(0.012, radii.x) * Math.cos(angle))
          .addScaledVector(second, Math.max(0.012, radii.y) * Math.sin(angle));
        positions.push(q.x * 0.001, q.y * 0.001, q.z * 0.001);
        tex.push(i / sides, f);
        if (j === steps) continue;
        const a = j * sides + i;
        const b = j * sides + ((i + 1) % sides);
        indices.push(a, b, a + sides, b, b + sides, a + sides);
      }
    }
    const g = new T.BufferGeometry();
    g.setIndex(indices);
    g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(tex, 2));
    g.computeVertexNormals();
    add(g, color);
    return g;
  }
  function bake() {
    const merged = mergeGeometries(parts, false);
    for (const part of parts) part.dispose();
    return new T.Mesh(merged, finish);
  }
  return { tube, shape, oval, filament, bake };
}
export type PalmKit = ReturnType<typeof palmKit>;
