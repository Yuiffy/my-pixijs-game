import * as T from "three";
import { half, print, tau, type StudioBuild } from "./studioBuild";
import { studioWish } from "./studioPlan";

const surface = -0.927;
const flight = 1.13;
const still = -45;

function water(b: StudioBuild, sky: T.Texture, hit: T.Vector3) {
  // All distances below are world metres, including the ripples. Viewing the
  // impact from another angle leaves it at the same point in the river.
  const sheet = new T.Mesh(
    new T.PlaneGeometry(54, 21, 137, 96),
    new T.ShaderMaterial({
      uniforms: { mood: { value: b.mood }, splash: { value: hit }, sunrise: { value: sky } },
      vertexShader: `
      varying vec3 world;
      uniform vec4 mood;
      uniform vec3 splash;
      void main() {
        world=(modelMatrix*vec4(position,1.)).xyz;
        float d=distance(world.xz,splash.xz)-splash.y*1.27;
        float ring=sin(d*13.)*exp(-abs(d)*4.)*(1.-smoothstep(.1,2.3,splash.y))*step(0.,splash.y);
        world.y+=.014*cos(world.z*5.2+mood.x*1.1)+.011*sin(world.x*2.1-world.z*7.+mood.x*1.77)+.046*ring;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
      fragmentShader: `
      varying vec3 world;
      uniform vec4 mood;
      uniform vec3 splash;
      uniform sampler2D sunrise;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 f=smoothstep(vec2(0),vec2(1),fract(p));
        vec2 q=floor(p);
        return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+vec2(1,1)),f.x),f.y);
      }
      void main(){
        vec3 v=normalize(world-cameraPosition);
        float u=atan(-v.x,v.z);
        float pitch=atan(v.y,max(.001,length(v.xz)));
        vec2 uv=vec2(.5+u/2.427,.516+pitch/1.036);
        vec3 distant=texture2D(sunrise,uv).rgb;
        vec2 q=world.xz;
        float t=mood.x*.253;
        float a=noise(q*vec2(2.8,8.31)+vec2(t*.41,t));
        float c=noise(q*vec2(3.689,17.421)+vec2(-t*.811,2.1*t)+2.313*a);
        float h=.66*a+.34*c;
        vec3 near=mix(vec3(.029,.057,.08),vec3(.302,.293,.293),h*h);
        float reflection=exp(-abs(u+.026)*6.);
        near+=vec3(.57,.28,.11)*reflection*smoothstep(.38,.85,c);
        float blend=smoothstep(.243,.496,-pitch);
        vec3 color=mix(distant,near,blend);
        color+=vec3(.403,.176,.068)*reflection*smoothstep(.665,.814,h);
        float age=splash.y;
        float radius=distance(splash.xz,q)+h*.045;
        float front=age*1.27-radius;
        float reach=smoothstep(-.081,0.,front)*(1.-smoothstep(.046,.574,front));
        float foam=.5+.5*cos(front*29.-1.217);
        float s=reach*(1.-smoothstep(.2,2.67,age))*step(0.,age);
        color*=1.-s*.86;
        color+=s*foam*foam*vec3(1.,.854,.644);
        color*=.6+.4*smoothstep(30.4,33.85,world.z);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  sheet.rotation.x = -half;
  sheet.position.set(0, surface, 40.33);
  b.scene.add(sheet);
}

function coin(b: StudioBuild) {
  const face = print(200, 200, (c) => {
    c.fillStyle = "#deb66c";
    c.fillRect(0, 0, 200, 200);
    c.lineWidth = 8;
    c.strokeStyle = "#ffedb1";
    c.beginPath();
    c.arc(100, 100, 86, 0, tau);
    c.stroke();
    c.textAlign = "center";
    c.font = "bold 138px Georgia";
    c.fillStyle = "#795131";
    c.fillText("1", 100, 148);
    c.fillStyle = "#fff3c9";
    c.fillText("1", 97, 144);
  });
  const edge = new T.MeshBasicMaterial({ color: 0xbd7929 });
  const side = new T.MeshBasicMaterial({ map: face });
  const money = new T.Mesh(new T.CylinderGeometry(0.027, 0.027, 0.005, 30), [edge, side, side]);
  b.scene.add(money);
  const shimmer = b.glow(0, 0, 0, 0.33, 0.269, 0xffcc79, 0.647);
  const start = new T.Vector3();
  function launch(x: number, z: number, angle: number, hit: T.Vector3) {
    const u = Math.sin(angle);
    const v = Math.cos(angle);
    start.set(x - 0.123 * v + 0.432 * u, 1.348, z + 0.432 * v + 0.123 * u);
    hit.x = start.x + 7.539 * u;
    hit.z = start.z + 7.539 * v;
    // Never let a throw into the corner leave through the side of the shop.
    const fraction = Math.max(0.01, (studioWish.z + 0.589 - start.z) / Math.max(0.01, hit.z - start.z));
    const passing = start.x + fraction * (hit.x - start.x);
    hit.x += (T.MathUtils.clamp(passing, -2.531, 2.531) - passing) / fraction;
  }
  function update(age: number, hit: T.Vector3) {
    const f = 1 + age / flight;
    money.visible = f >= 0 && f <= 1;
    shimmer.visible = money.visible;
    if (!money.visible) return;
    const y = start.y * (1 - f) + surface * f + 4.905 * flight * flight * f * (1 - f);
    money.position.set(start.x * (1 - f) + hit.x * f, y, start.z * (1 - f) + hit.z * f);
    money.rotation.set(half + 21.33 * f, 0.764 * f, 0.447);
    const light = Math.abs(Math.cos(21.33 * f)) ** 4;
    side.color.setScalar(0.64 + 0.82 * light);
    shimmer.position.copy(money.position);
    shimmer.material.opacity = 0.22 + 0.627 * light;
  }
  return { launch, update };
}

function droplets(b: StudioBuild) {
  const n = 21;
  const mesh = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial({ color: 0xffefd1 }),
    n,
  );
  mesh.frustumCulled = false;
  b.scene.add(mesh);
  const tmp = new T.Object3D();
  return (t: number, hit: T.Vector3) => {
    mesh.visible = t >= 0 && t < 0.758;
    if (!mesh.visible) return;
    let drawn = 0;
    for (let i = 0; i < n; i++) {
      const up = 1.26 + 0.117 * ((i * 17) % n);
      const a = 2.399 * i;
      const r = t * (0.393 + (i % 7) * 0.151);
      const y = surface + (up - 4.905 * t) * t;
      if (y < surface + 0.017) continue;
      tmp.position.set(hit.x + r * Math.cos(a), y, hit.z + r * Math.sin(a));
      tmp.scale.set(0.013, 0.019 + 0.008 * Math.abs(up - 9.81 * t), 0.013);
      tmp.updateMatrix();
      mesh.setMatrixAt(drawn++, tmp.matrix);
    }
    mesh.count = drawn;
    mesh.instanceMatrix.needsUpdate = true;
  };
}

// The gulls lift off in succession. Each wing has a shoulder, wrist and
// tapered hand, driven out of phase on the downstroke and return.
function birds(b: StudioBuild) {
  const n = 5;
  const mesh = new T.BufferGeometry();
  const coords = new T.BufferAttribute(new Float32Array(3 * n * 18), 3).setUsage(T.DynamicDrawUsage);
  const triangles: number[] = [];
  const colors: number[] = [];
  for (let i = 0; i < n; i++) {
    const j = 18 * i;
    triangles.push(j, j + 1, j + 2, j, j + 2, j + 3, j + 1, j + 3, j + 4, j + 1, j + 4, j + 5);
    for (const u of [j + 6, j + 12]) {
      triangles.push(u, u + 1, u + 2, u + 1, u + 2, u + 3, u + 2, u + 3, u + 4, u + 3, u + 4, u + 5);
    }
    for (let k = 0; k < 18; k++) {
      const light = k < 6 ? 0.051 : [0.077, 0.043, 0.183, 0.068, 0.021, 0.049][k % 6];
      colors.push(light, 0.83 * light, 0.86 * light);
    }
  }
  mesh.setAttribute("position", coords);
  mesh.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  mesh.setIndex(triangles);
  const flock = new T.Mesh(
    mesh,
    new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide }),
  );
  flock.frustumCulled = false;
  b.scene.add(flock);
  return (t: number, age: number) => {
    flock.visible = age < 4.62;
    flock.material.opacity = 1 - T.MathUtils.smoothstep(age, 3.32, 4.62);
    if (!flock.visible) return;
    for (let i = 0; i < n; i++) {
      const f = Math.max(0, age - 0.116 * i);
      const run = f * (1 - Math.exp(-3.94 * f));
      const dir = i % 3 ? 1 : -1;
      const x = dir * (1.031 + 0.611 * i + run * (0.703 + 0.282 * i));
      const z = 37.13 + 0.839 * i + run * (3.732 - 0.27 * i);
      const phase = 16.281 * f + i * 0.41;
      const rest = Math.max(0, 1 - 4.37 * f);
      const y =
        surface +
        0.081 +
        f * (2.181 - 0.16 * i) +
        0.018 * Math.cos(1.17 * t + i) -
        (1 - rest) * Math.cos(phase) * 0.059;
      const turn = (0.354 + 0.093 * i) * dir;
      const u = Math.sin(turn);
      const v = Math.cos(turn);
      let index = 18 * i;
      const point = (a: number, h: number, d: number) => {
        coords.setXYZ(index++, x + a * v + d * u, y + h, z - a * u + d * v);
      };
      point(0, 0.073, 0.273);
      point(-0.067, 0.012, 0.114);
      point(0, 0.082, -0.067);
      point(0.067, 0.012, 0.114);
      point(0, -0.05, -0.031);
      point(0, 0.011, -0.236);
      const lift = 0.939 * Math.sin(phase);
      const wrist = lift + 0.551 * Math.sin(phase - 1.43) - 0.264;
      for (const s of [-1, 1]) {
        const dx = s * (1 - rest * 0.783);
        const a = 0.239 * dx * Math.cos(lift);
        const h = 0.227 * Math.sin(lift) * (1 - rest);
        const w = a + dx * 0.316 * Math.cos(wrist);
        const hh = h + 0.317 * Math.sin(wrist) * (1 - rest);
        point(0, 0.047, 0.082);
        point(0, 0.018, -0.091);
        point(a, h + 0.061, 0.124);
        point(a, h, -0.069);
        point(w, hh, -0.069);
        point(w * 0.703, hh * 0.764, -0.147);
      }
    }
    coords.needsUpdate = true;
  };
}

export function makeWish(b: StudioBuild, sky: T.Texture) {
  const hit = new T.Vector3(0, still, 38);
  let impact = Infinity;
  const money = coin(b);
  const splash = droplets(b);
  const gulls = birds(b);
  water(b, sky, hit);
  b.animate((time, stage) => {
    if (stage < 8) return;
    hit.y = Math.max(still, time - impact);
    money.update(hit.y, hit);
    splash(hit.y, hit);
    gulls(time, hit.y);
  });
  return {
    reset() {
      impact = Infinity;
      hit.y = still;
    },
    toss(time: number, x: number, z: number, yaw: number) {
      impact = time + flight;
      money.launch(x, z, yaw, hit);
    },
  };
}
