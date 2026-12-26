import * as T from "three";
import { paint, scene } from "./art";
import { base } from "./insideCraft";
import type { Play } from "./play";

type Pair = [number, number];

// The child from the drawing has crossed this room first. The marks have a
// left and a right tread, a dark damp centre and a shallow wet highlight.
function tread() {
  return paint(116, 174, (c) => {
    c.translate(57, 84);
    c.rotate(-0.073);
    c.fillStyle = "#927159";
    c.beginPath();
    c.moveTo(-30, -22);
    c.bezierCurveTo(-34, -81, 22, -86, 32, -35);
    c.bezierCurveTo(38, -5, 16, 7, 23, 31);
    c.bezierCurveTo(35, 75, -28, 87, -27, 44);
    c.quadraticCurveTo(-30, 24, -30, -22);
    c.fill();
    c.clip();
    c.lineWidth = 8;
    for (let j = -4; j <= 4; j++) {
      const k = j * 15;
      c.strokeStyle = "#f3dca6";
      c.beginPath();
      c.moveTo(-34, k - 6);
      c.lineTo(-2, k + 3);
      c.lineTo(36, k - 9);
      c.stroke();
    }
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = "#ffffff";
    c.fillRect(-4, -76, 6, 153);
    c.fillRect(-32, 12, 66, 8);
    for (let j = 0; j < 142; j++) {
      c.fillRect(-28 + ((j * 5) % 56), -63 + ((j * 23) % 128), 2, 1 + (j % 5));
    }
  });
}

const trails: Pair[][] = [];
for (const side of [-1, 1]) {
  trails.push([
    [side * 14.29, 93.96],
    [side * 12.49, 93.28],
    [side * 12.03, 94.89],
    [side * 11.91, 97.69],
    [side * 12.67, 98.97],
    [side * 15.3, 99.8],
    [side * 16.84, 99.94],
  ]);
  trails.push([
    [side * 16.71, 100.32],
    [side * 13.36, 100.62],
    [side * 7.13, 100.08],
    [side * 2.68, 100.43],
    [0, 101.21],
    [1.8, 102.7],
    [2.27, 103.86],
  ]);
}
trails.push([
  [2.18, 103.81],
  [0.31, 104.25],
  [0.05, 107.6],
  [-0.41, 109.17],
]);

function marks(points: Pair[]) {
  const curve = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, base + 0.019, z)));
  const n = Math.floor(curve.getLength() / 0.411);
  return Array.from({ length: n }, (_, i) => {
    const k = (i + 0.5) / n;
    const p = curve.getPointAt(k);
    const d = curve.getTangentAt(k);
    const sign = i % 2 ? 1 : -1;
    const x = p.x + sign * 0.116 * d.z;
    const z = p.z - sign * 0.116 * d.x;
    const a = Math.atan2(d.x, d.z) + Math.PI + 0.104 * sign;
    const m = new T.Matrix4().makeRotationY(a).setPosition(x, p.y, z);
    return { x, z, m };
  });
}

export function redBoots() {
  const routes = trails.map(marks);
  const count = Math.max(...routes.map((route) => route.length));
  const next = new T.Vector2();
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { boot: { value: tread() }, lead: { value: next } },
    vertexShader: `
      varying vec2 v;
      varying float index;
      void main(){
        index = float(gl_InstanceID);
        v=uv;
        v.x=mix(v.x,1.-v.x,mod(index,2.));
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 v;
      varying float index;
      uniform sampler2D boot;
      uniform vec2 lead;
      void main(){
        vec4 sole=texture2D(boot,v);
        float stepAge=lead.x-index;
        float pressure=smoothstep(0.,.84,stepAge)*(1.-smoothstep(8.,21.,stepAge));
        float water=exp(-abs(stepAge-1.48)*.69);
        float glint=.5+.5*sin(lead.y*1.86-index*.52);
        vec3 tint=mix(vec3(.056,.017,.009),vec3(.308,.066,.028),sole.g);
        tint+=vec3(.553,.393,.163)*water*sole.r;
        gl_FragColor=vec4(tint,sole.a*pressure*(.655+water*.28+.13*glint));
        #include <colorspace_fragment>
      }
    `,
  });
  const group = new T.InstancedMesh(
    new T.PlaneGeometry(0.237, 0.363).rotateX(-Math.PI / 2),
    material,
    count,
  );
  group.frustumCulled = false;
  group.visible = false;
  scene.add(group);
  let active = -1;
  let time = 0;
  let front = 0;
  return (g: Play) => {
    const { x, z, region, echoes } = g;
    const east = x > 6;
    const inner = Math.abs(x) <= 6;
    group.visible =
      region === 4 &&
      z < 111 &&
      !g.side.measuring &&
      (z >= 95 || (!inner && (east ? echoes.phase === 1 : echoes.phase === 0)));
    if (!group.visible) {
      active = -1;
      return;
    }
    let id = east ? 2 : 0;
    if (echoes.phase === 2) id = 4;
    else if (inner) id = echoes.phase === 1 ? 1 : 3;
    else if (east ? echoes.phase === 0 : echoes.phase === 1) id++;
    const route = routes[id];
    let nearest = 0;
    let closest = Infinity;
    route.forEach((v, i) => {
      const d = (x - v.x) ** 2 + (z - v.z) ** 2;
      if (d < closest) {
        nearest = i;
        closest = d;
      }
    });
    if (active !== id) {
      active = id;
      time = g.clock;
      front = nearest + 5.5;
      group.count = route.length;
      route.forEach((v, i) => group.setMatrixAt(i, v.m));
      group.instanceMatrix.needsUpdate = true;
    }
    const limit = nearest + 10;
    front = Math.max(nearest + 3, Math.min(limit, front + (g.clock - time) * 9.61));
    time = g.clock;
    next.set(Math.min(route.length + 0.496, front), g.clock);
  };
}
