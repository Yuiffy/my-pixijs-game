import * as T from "three";
import { F, print, tau, type StudioBuild, type XYZ } from "./studioBuild";

const bark = 0x594838;
function random(seed: number) {
  let v = seed;
  return () => {
    v = (v * 16807) % 2147483647;
    return v / 2147483647;
  };
}

// A cutout represents a twig with two tiers of leaves, never a whole tree.
// Branches are planted in world space so the canopy separates in parallax.
function foliage() {
  const pick = random(14587);
  return print(448, 352, (c) => {
    c.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const x = 29 + i * 34;
      const y = 51 + (Math.abs(i - 5.5) * 0.166) ** 2 * 97 + pick() * 93;
      c.strokeStyle = "#463829";
      c.lineWidth = 3 + pick() * 2;
      c.beginPath();
      c.moveTo(222, 331);
      c.bezierCurveTo(231, 187, x, 245, x, y);
      c.stroke();
      for (let j = 0; j < 17; j++) {
        const side = j % 2 ? -1 : 1;
        const t = pick();
        const u = (222 - x) * t * t + x + 35 * (pick() - 0.5);
        const v = y + t * 126 + 6 * pick();
        const tone = 13 + pick() * 17 + (1 - t) * 12;
        c.save();
        c.translate(u, v);
        c.rotate(side * (0.28 + 1.489 * pick()));
        c.scale(0.8 + pick() * 0.47, 0.57 + pick() * 0.63);
        c.fillStyle = `hsl(${68 + pick() * 30}, ${28 + 24 * pick()}%, ${tone}%)`;
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(-19, -15, -12, -33, 1, -49);
        c.bezierCurveTo(17, -32, 18, -12, 0, 0);
        c.fill();
        c.strokeStyle = "#fdf1b033";
        c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(0, -2);
        c.lineTo(1, -43);
        c.stroke();
        c.restore();
      }
    }
  });
}

function streetTree(b: StudioBuild) {
  const pick = random(1171);
  const shade = foliage();
  const branches: T.Matrix4[] = [];
  const register = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    r: number,
    p: number,
    tilt: number,
  ) => {
    const m = new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(p, r, tilt, "YXZ")),
      new T.Vector3(w, h, 1),
    );
    branches.push(m);
  };
  for (const x of [-20.8, -9.438, 2.719, 12.448, 20.027]) {
    const z = -15.508 - 0.62 * pick();
    const leaning = 0.21 * pick() - 0.08;
    b.cyl(x, 0.083, z, 0.612, 0.174, 0x656656, F.plaster);
    b.cyl(x, 0.174, z, 0.559, 0.018, 0x443427, F.matte);
    b.rod([x, 0.128, z], [x + leaning, 2.83, z], 0.165, bark, F.oak);
    for (let i = 0; i < 7; i++) {
      const sign = i % 2 ? -1 : 1;
      const foot: XYZ = [x + leaning, 1.841 + pick() * 1.18, z];
      const joint: XYZ = [x + sign * (0.47 + pick() * 0.51), 2.717 + pick() * 1.28, z + pick() - 0.5];
      const tip: XYZ = [
        x + sign * (1.21 + pick() * 0.84),
        joint[1] + 0.35 + pick() * 0.76,
        joint[2] + 0.34 - pick() * 0.68,
      ];
      b.rod(foot, joint, 0.089, bark, F.oak);
      b.rod(joint, tip, 0.043, bark, F.oak);
      for (let j = 0; j < 7; j++) {
        const t = pick();
        const tx = joint[0] + (tip[0] - joint[0]) * t;
        const ty = joint[1] + (tip[1] - joint[1]) * t;
        register(
          tx,
          ty + 0.214 + pick() * 0.68,
          tip[2] + pick() - 0.5,
          1.27 + pick() * 0.88,
          1.012 + pick() * 0.64,
          pick() * 2.53 - 0.796,
          pick() * 1.094,
          sign * (-0.696 + 0.421 * pick()),
        );
      }
    }
    for (const sign of [-1, 1]) {
      b.rod([x + sign * 0.508, 0.032, z + 0.216], [x, 1.462, z], 0.043, 0x81663e, F.wood);
      b.rod([x, 0.23, z], [x + sign * 0.37, 0.127, z + 0.156], 0.085, bark, F.oak);
    }
  }
  for (const x of [-11.985, -6.31, 2.87, 7.476, 12.13]) {
    const z = -4.887;
    b.cyl(x, 0.188, z, 0.224, 0.371, 0x99563a, F.plaster);
    b.cyl(x, 0.373, z, 0.253, 0.068, 0xce8052, F.plaster);
    b.cyl(x, 0.409, z, 0.221, 0.021, 0x302115, F.matte);
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6;
      const tx = x + 0.178 * Math.sin(a);
      const tz = z + 0.17 * Math.cos(a);
      const top = 0.502 + 0.374 * pick();
      b.rod([x, 0.366, z], [tx, top, tz], 0.011, 0x553c29, F.wood);
      register(
        tx,
        top + 0.131,
        tz,
        0.421 + 0.116 * pick(),
        0.41 + pick() * 0.23,
        a,
        0.31 + 0.57 * pick(),
        0.13 * pick(),
      );
    }
  }
  b.finish("榕荫路 · 盆栽与树干");
  const twigs = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1, 2, 2),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { leaves: { value: shade }, mood: { value: b.mood } },
      vertexShader: `
       uniform vec4 mood;
       varying vec2 loc;
       varying vec3 leaf;
       void main(){
         vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
         float wind=(.016+.044*mood.y)*uv.y;
         p.x+=sin(mood.x*1.37+1.37*p.x+.71*p.z)*wind;
         p.y+=cos(mood.x*1.74+p.z+p.x*.871)*wind*.462;
         gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
         leaf=p;loc=uv;
       }
     `,
      fragmentShader: `
       uniform sampler2D leaves;
       uniform vec4 mood;
       varying vec2 loc;
       varying vec3 leaf;
       void main(){
         vec4 c=texture2D(leaves,loc);
         if(c.a<.43)discard;
         float d=distance(cameraPosition,leaf);
         vec3 air=mix(vec3(.419,.495,.537),vec3(.822,.756,.589),mood.y);
         vec3 sky=mix(vec3(.349,.529,.683),vec3(1.411,1.131,.749),mood.y);
         vec3 color=c.rgb*sky*(.66+.55*loc.y);
         color=mix(color,air,1.-exp(-d*d*.000297));
         gl_FragColor=vec4(color,1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }
     `,
    }),
    branches.length,
  );
  branches.forEach((m, i) => twigs.setMatrixAt(i, m));
  twigs.name = "榕荫路 · 风过树梢";
  twigs.computeBoundingSphere();
  b.scene.add(twigs);
}

function drift(b: StudioBuild) {
  const pick = random(84289);
  const leaf = new T.BufferGeometry();
  leaf.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [0, 0, 0.058, -0.019, 0.003, 0.011, 0, 0.009, 0.007, 0.019, 0.003, 0.011, 0, 0.001, -0.045],
      3,
    ),
  );
  leaf.setIndex([0, 1, 2, 0, 2, 3, 2, 1, 4, 3, 2, 4]);
  const mat = new T.MeshBasicMaterial({ side: T.DoubleSide });
  const count = 127;
  const mesh = new T.InstancedMesh(leaf, mat, count);
  mesh.name = "骑楼 · 吹落的叶子";
  const m = new T.Matrix4();
  const q = new T.Quaternion();
  const axis = new T.Euler();
  const size = new T.Vector3();
  const pos = new T.Vector3();
  const flying = 7;
  for (let i = 0; i < count; i++) {
    const z = -5.529 + pick() ** 3 * 4.663;
    pos.set(pick() * 32 - 16, 0.012, z);
    q.setFromEuler(axis.set(0.046, pick() * tau, 0));
    size.setScalar(0.469 + pick() * 0.73);
    mesh.setMatrixAt(i, m.compose(pos, q, size));
    mesh.setColorAt(i, new T.Color([0xad7130, 0xbf9545, 0x908028, 0x9b813d, 0x605824, 0x896535][i % 6]));
  }
  mesh.computeBoundingSphere();
  b.scene.add(mesh);
  return (time: number, sun: number) => {
    for (let i = 0; i < flying; i++) {
      const age = (time * 0.061 + i * 0.386) % 1;
      const t = Math.min(1, age * 2.81);
      const f = t * t * (3 - 2 * t);
      const yaw = t * 15.51 + i * 5.18;
      const x = 10 - i * 2.985 + 0.386 * Math.sin(yaw) - 1.57 * f;
      const y = 0.011 + (1 - f) * (3.871 + 0.214 * Math.cos(yaw * 1.3));
      pos.set(x, y, -5.614 + f * (1.37 + 1.421 * sun) + 0.24 * Math.cos(yaw));
      q.setFromEuler(axis.set((1 - f) * Math.cos(yaw) * 1.19, yaw, (1 - f) * Math.sin(yaw) * 1.7));
      size.setScalar((0.64 + 0.118 * Math.cos(i)) * Math.min(1, age * 32, (1 - age) * 8));
      mesh.setMatrixAt(i, m.compose(pos, q, size));
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
}
export function foliageAndWind(b: StudioBuild) {
  streetTree(b);
  return drift(b);
}
