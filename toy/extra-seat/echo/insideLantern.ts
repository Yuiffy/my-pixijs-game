import * as T from "three";
import { half, paint, pi, pool, scene, tube } from "./art";
import { base, lathe, oval, ring, tau } from "./insideCraft";
import type { Play } from "./play";

const brass = 0xd69942;
const cord = 0x9e321e;
const height = base + 2.46;

function paperSkin() {
  const g = new T.PlaneGeometry(1, 1, 64, 12);
  const pos = g.getAttribute("position");
  const uv = g.getAttribute("uv");
  for (let i = 0; i < pos.count; i++) {
    const a = uv.getX(i) * tau;
    const v = uv.getY(i);
    const curve = Math.sin(pi * v);
    const radius =
      (0.149 + 0.241 * curve ** 0.721) * (0.982 + 0.024 * Math.cos(16 * a));
    pos.setXYZ(
      i,
      radius * Math.sin(a),
      0.598 * (v - 0.5),
      radius * Math.cos(a),
    );
  }
  g.computeVertexNormals();
  return g;
}
function lanternPaper() {
  return paint(1024, 512, (c, w, h) => {
    c.fillStyle = "black";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "white";
    c.strokeStyle = "white";
    c.textAlign = "center";
    c.font = "bold 103px KaiTi,serif";
    for (let j = 0; j < 2; j++) {
      c.save();
      c.translate(0, j * 256);
      for (let i = 0; i < 4; i++) {
        const x = 128 + 256 * i;
        c.fillText(j === 0 ? "福" : "囍", x, 164);
        c.beginPath();
        c.lineWidth = 3;
        c.arc(x, 127, 69, 0, tau);
        c.stroke();
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(x, 127, 74, 0, tau);
        c.stroke();
        for (let k = 0; k < 6; k++) {
          c.save();
          c.translate(x, 127);
          c.rotate((k * tau) / 6);
          c.beginPath();
          c.ellipse(0, 83, 13, 5, 0, 0, tau);
          c.stroke();
          c.restore();
        }
      }
      for (const t of [14, 239]) {
        c.fillRect(0, t, 1024, 3);
        for (let i = 0; i < 32; i++) c.strokeRect(i * 32 + 3, t + (t < 50 ? 6 : -14), 26, 11);
      }
      c.restore();
    }
  });
}

function fittings(x: number, z: number, home: boolean) {
  tube(x, height + 0.318, z, x, base + 3, z, 0.011, cord);
  for (const s of [-1, 1]) {
    const h = height + 0.318 * s;
    lathe(
      x,
      h,
      z,
      [
        [0.002, -0.023],
        [0.146, -0.024],
        [0.165, -0.019],
        [0.163, 0.019],
        [0.145, 0.024],
        [0, 0.023],
      ],
      brass,
      16,
    );
    ring(x, h, z, 0.164, 0.004, cord, 14);
  }
  lathe(
    x,
    height,
    z,
    [
      [0.048, -0.517],
      [0.021, -0.411],
      [0.013, -0.371],
      [0.026, -0.339],
    ],
    0xcd4b21,
    11,
  );
  oval(x, height - 0.378, z, 0.064, 0.071, 0.064, brass, 0, 0, 8);
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5;
    const dx = 0.044 * Math.cos(a);
    const dz = 0.044 * Math.sin(a);
    tube(
      x + 0.54 * dx,
      height - 0.409,
      z + 0.54 * dz,
      x + dx,
      height - 0.528 + 0.009 * Math.sin(4 * a),
      z + dz,
      0.005,
      0xeca344,
    );
  }
  pool(x, height - 0.078, z, home ? 0xffba73 : 0xff6826, 3.77, 4.51);
  pool(x, height - 0.422, z, home ? 0xffd4a3 : 0xffbc68, 1.736, 2.833);
}

function cutwork() {
  return paint(512, 512, (c) => {
    c.translate(256, 256);
    const blur = c.createRadialGradient(0, 0, 6, 0, 0, 256);
    blur.addColorStop(0, "#ff9739b6");
    blur.addColorStop(0.603, "#ed42135e");
    blur.addColorStop(1, "#ec2b1900");
    c.fillStyle = blur;
    c.fillRect(-256, -256, 512, 512);
    c.strokeStyle = "#f8973877";
    c.lineWidth = 4;
    c.shadowColor = "#fc5a28";
    c.shadowBlur = 8;
    for (let j = 0; j < 16; j++) {
      c.rotate(tau / 16);
      c.beginPath();
      c.moveTo(0, -44);
      c.bezierCurveTo(-57, -107, -17, -136, 0, -181);
      c.bezierCurveTo(17, -136, 57, -107, 0, -44);
      c.stroke();
      c.beginPath();
      c.ellipse(0, -198, 13, 5, 0, 0, tau);
      c.stroke();
    }
    for (const r of [63, 172, 178, 217]) {
      c.beginPath();
      c.arc(0, 0, r, 0, tau);
      c.stroke();
    }
  });
}

// The paper shell, filaments and motifs are instanced together, with one
// separate additive pass for the pattern that falls on the carpet.
export function lanterns() {
  const clock = { value: 0 };
  const guests = { value: new T.Vector3() };
  const paper = new T.ShaderMaterial({
    uniforms: { clock, guests, gilding: { value: lanternPaper() } },
    vertexShader: `
      uniform float clock;
      uniform vec3 guests;
      varying vec2 coords;
      varying float strength;
      varying float fog;
      varying float house;
      void main(){
        vec3 centre=instanceMatrix[3].xyz;
        vec4 eye=modelViewMatrix*instanceMatrix*vec4(position,1.);
        house=step(150.,centre.z);
        float seed=centre.x*.541+centre.z*.785;
        float glint=.034*sin(3.*clock+seed)+.012*sin(clock*9.9+seed);
        float guest=centre.x>3.?guests.x:centre.x< -3.?guests.y:guests.z;
        strength=.815+glint+guest*.213;
        fog=1.-exp(-.00196*dot(eye.xyz,eye.xyz));
        coords=uv;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      uniform sampler2D gilding;
      varying vec2 coords;
      varying float strength;
      varying float fog;
      varying float house;
      void main(){
        float art=texture2D(gilding,vec2(coords.x,(coords.y+house)*.5)).r;
        float rim=sin(coords.y*3.1415926);
        float thread=abs(cos(50.26548*coords.x));
        float wire=abs(cos(65.9734*coords.y));
        float weave=(.62+.38*smoothstep(.03,.23,thread))*(.72+.28*smoothstep(.018,.22,wire));
        weave=mix(weave,.94,smoothstep(.002,.043,fwidth(coords.x)));
        vec3 silk=mix(vec3(.171,.008,.003),vec3(.946,.063,.016),pow(max(0.,rim),.748));
        silk=mix(silk,vec3(.969,.513,.121),art*.885);
        silk*=strength*weave;
        gl_FragColor=vec4(mix(silk,vec3(.007,.016,.023),fog),1.);
        #include <colorspace_fragment>
      }`,
  });
  const sites = [-12, -6, 6, 12].flatMap((x) => [131.3, 139.11, 144.54].map((z) => ({ x, z })));
  // Keep a clear sight line down the centre aisle to the small child's place.
  sites.push({ x: 0, z: 133.681 });
  for (const x of [-1.96, 1.96]) sites.push({ x, z: 139.11 }, { x, z: 144.54 });
  sites.push({ x: 0, z: 155.4 });
  const bulbs = new T.InstancedMesh(paperSkin(), paper, sites.length);
  const shadows = new T.InstancedMesh(
    new T.PlaneGeometry(3.619, 3.619).rotateX(-half),
    new T.MeshBasicMaterial({
      map: cutwork(),
      transparent: true,
      opacity: 0.238,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
    sites.length,
  );
  const matrix = new T.Matrix4();
  sites.forEach(({ x, z }, i) => {
    fittings(x, z, z > 149);
    bulbs.setMatrixAt(
      i,
      matrix
        .makeRotationY(pi * 0.25 + 0.079 * Math.sin(x + z))
        .setPosition(x, height, z),
    );
    shadows.setMatrixAt(
      i,
      matrix.makeRotationY(i * 0.561).setPosition(x, base + 0.018, z),
    );
  });
  scene.add(bulbs, shadows);
  return (p: Play) => {
    clock.value = p.clock;
    const people = p.echoes.invited;
    guests.value.set(Number(people[0]), Number(people[1]), Number(people[2]));
  };
}
