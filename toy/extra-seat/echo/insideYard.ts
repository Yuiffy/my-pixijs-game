import { shafts } from "./insideRays";
import * as T from "three";
import { box, half, paint, pi, pool, scene } from "./art";
import { base, panel } from "./insideCraft";
import type { Play } from "./play";

function oldTown() {
  return paint(2048, 1024, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, 821);
    sky.addColorStop(0, "#152433");
    sky.addColorStop(0.351, "#38505b");
    sky.addColorStop(0.61, "#ad8770");
    sky.addColorStop(0.69, "#c2a077");
    sky.addColorStop(0.812, "#50616a");
    sky.addColorStop(1, "#1a2732");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.moveTo(0, 638);
      for (let x = 0; x <= w; x += 2) {
        const r = x * 0.021 + 0.831 * j;
        const path =
          442 +
          52 * j +
          19 * Math.cos(0.17 * r) +
          23 * Math.cos(0.53 * r) +
          16 * Math.sin(1.94 * r) +
          7 * Math.cos(5.34 * r) +
          3 * Math.cos(27.38 * r);
        c.lineTo(x, path);
      }
      c.lineTo(w, 638);
      c.fillStyle = ["#625f59", "#3d494e", "#293640"][j];
      c.fill();
    }
    const river = c.createLinearGradient(0, 564, 0, 828);
    river.addColorStop(0, "#5f7271");
    river.addColorStop(1, "#192531");
    c.fillStyle = river;
    c.fillRect(0, 564, w, 308);
    for (let i = 0; i < 1930; i++) {
      c.fillStyle = i % 3 ? "#22313c40" : "#9085784f";
      c.fillRect(
        1024 + Math.sin(i * 6.915) * 1024,
        665 + Math.cos(i * 7.813) * 93,
        2 + 26 * Math.abs(Math.cos(i * 2.15)),
        1.28,
      );
    }
    c.strokeStyle = "#24333d";
    c.lineWidth = 4;
    for (let m = 0; m < 2; m++) {
      c.beginPath();
      c.moveTo(2, 491 + m * 26);
      c.lineTo(2048, 491 + m * 26);
      c.stroke();
    }
    for (let k = 0; k < 77; k++) {
      c.beginPath();
      c.moveTo(27 * k, 491);
      c.lineTo(27 * k + 14, 517);
      c.lineTo(27 * k + 27, 491);
      c.stroke();
      if (k % 7 === 0) {
        c.fillStyle = "#29333b";
        c.fillRect(27 * k + 6, 515, 16, 67);
        c.fillStyle = "#f1bd79";
        c.fillRect(27 * k + 6, 487, 7, 4);
        for (let j = 0; j < 18; j++) c.fillRect(
            27 * k + 6 + Math.sin(j * 4.272) * 7,
            571 + 3 * j,
            4 + Math.cos(2.711 * j) * 4,
            1.7,
          );
      }
    }
    for (let j = 0; j < 3; j++) {
      for (let i = -1; i < 25; i++) {
        const x = i * 99 + j * 33;
        const y = 593 + 63 * j + 47 * Math.sin(i * 6.935 + j);
        const slant = 19 + 13 * Math.sin(i * 2.41);
        c.fillStyle = ["#354048", "#26343a", "#18262b"][j];
        c.fillRect(x, y, 106, 211);
        c.fillStyle = ["#1f2933", "#172129", "#111b20"][j];
        c.beginPath();
        c.moveTo(x - 7, y + 4);
        c.lineTo(x + 51, y - slant);
        c.lineTo(x + 113, y + 4);
        c.fill();
        c.fillRect(x + 12, y - 28, 11, 24);
        for (let k = 0; k < 3; k++) {
          const lit = Math.sin(i * 3.62 + k * 4.591 + j) > 0.43;
          c.fillStyle = lit ? "#e5ae6e" : "#151c20";
          c.fillRect(x + 12 + k * 31, y + 13, 17, 22);
          c.fillStyle = "#232e34";
          c.fillRect(x + 19 + k * 31, y + 13, 3, 22);
        }
      }
    }
    c.fillStyle = "#121d21";
    c.fillRect(0, 869, 2048, 155);
    c.strokeStyle = "#121b20";
    for (let j = -1; j < 5; j++) {
      const x = 319 + j * 519;
      const y = 377 + 43 * Math.cos(j * 5.92);
      c.fillRect(x - 7, y - 26, 13, 473);
      c.fillRect(x - 41, y + 5, 82, 9);
      c.fillRect(x - 41, y + 39, 82, 9);
      for (let k = 0; k < 5; k++) {
        const u = x - 36 + k * 14;
        c.lineWidth = k % 2 ? 2 : 3;
        c.beginPath();
        c.moveTo(u, y + k * 8);
        c.bezierCurveTo(
          u + 169,
          y + 126 + k * 6,
          u + 416,
          y + 66 + k * 6,
          u + 519,
          377 + 43 * Math.cos((j + 1) * 5.92) + k * 8,
        );
        c.stroke();
      }
    }
  });
}

function sill(x: number, z: number, yaw: number) {
  const nx = Math.sin(yaw);
  const nz = Math.cos(yaw);
  const at = (u: number, h: number, d: number): [number, number, number] => [
    x + nz * u + nx * d,
    base + h,
    z - nx * u + nz * d,
  ];
  const wood = 0x764b32;
  for (const s of [-1, 1]) {
    box(...at(0, 1.747 + s * 0.751, 0.049), 3.17, 0.073, 0.111, wood, 2, yaw);
    box(...at(s * 1.508, 1.747, 0.045), 0.104, 1.511, 0.114, wood, 2, yaw);
  }
  box(...at(0, 1.028, 0.048), 3.222, 0.056, 0.118, 0x9a7853, 2, yaw);
  box(...at(0, 2.199, 0.042), 2.99, 0.047, 0.074, wood, 2, yaw);
  for (let k = -2; k <= 2; k++) box(...at(k * 0.503, 1.747, 0.038), 0.041, 1.518, 0.067, wood, 2, yaw);
  box(...at(0, 2.672, 0.153), 3.837, 0.036, 0.061, 0x76422b, 2, yaw);
  for (const t of [-1, 1]) {
    for (let i = -3; i <= 3; i++) box(
        ...at(t * 1.376 + i * 0.113, 2.641, 0.151),
        0.014,
        0.094,
        0.044,
        0x846c47,
        5,
        yaw,
      );
    const shape = (
      u: number,
      v: number,
      d: number,
    ): [number, number, number] => {
      const gathered = Math.sin(v * pi) ** 4;
      const side = 1.376 * t + (u - 0.5) * (0.756 - 0.547 * gathered);
      return at(
        side,
        0.784 + 1.843 * v + 0.026 * Math.cos(39 * u) * (1 - v),
        d + 0.03 * Math.cos(t * 31 * u + 0.237 * v),
      );
    };
    panel(0x8f7f62, 26, 11, (u, v) => shape(u, v, 0.147));
    panel(0x6e5940, 26, 2, (u, v) => shape(u, 0.493 + 0.044 * v, 0.154));
    panel(0xbba87c, 26, 2, (u, v) => shape(u, 0.061 + 0.011 * v, 0.152));
  }
  pool(...at(0, 1.78, 0.479), 0x78aac4, 1.014, 4.186);
}

// The courtyard belongs to a different town. Sample it along the player's
// sightline so the hills, bridge and houses stay distant behind the lattice.
export function courtyard() {
  const rays = shafts(6);
  const time = rays.tick;
  const material = new T.ShaderMaterial({
    uniforms: { time, view: { value: oldTown() } },
    vertexShader: `
      varying vec3 ray;
      varying vec2 st;
      varying float offset;
      void main(){
        vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
        vec3 v=p.xyz-cameraPosition;
        ray=vec3(dot(v,instanceMatrix[0].xyz),v.y,dot(-v,instanceMatrix[2].xyz));
        st=uv;
        offset=(instanceMatrix[3].x+.5*instanceMatrix[3].z)*.013;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader: `
      uniform sampler2D view;
      uniform float time;
      varying vec3 ray;
      varying vec2 st;
      varying float offset;
      void main(){
        vec3 v=normalize(ray);
        vec2 uv=vec2(.5+atan(v.x,max(.01,v.z))*.226+.062*sin(offset*13.),
          .435+v.y*.426);
        vec3 town=texture2D(view,uv).rgb;
        float rail=uv.x-(fract(.028*time+.246)*1.39-.342);
        if(rail>=0. && rail<.279 && uv.y>.516 && uv.y<.533){
          float car=fract(rail*21.5);
          float window=step(.341,fract(rail*146.))*step(.519,uv.y)*step(uv.y,.528);
          town=mix(vec3(.021,.048,.056),vec3(.709,.287,.072),window*step(.061,car));
        }
        float rim=smoothstep(0.,.11,st.y)*smoothstep(0.,.064,1.-st.y);
        float glass=.064+.038*(1.-v.z);
        town=mix(town,vec3(.059,.082,.109),glass)*(rim*.45+.55);
        gl_FragColor=vec4(mix(town,vec3(.007,.017,.021),1.-exp(-dot(ray,ray)*.0019)),1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.InstancedMesh(
    new T.PlaneGeometry(3.064, 1.498),
    material,
    6,
  );
  let index = 0;
  const pane = (x: number, z: number, yaw: number) => {
    sill(x, z, yaw);
    rays.mark(x, z, yaw);
    mesh.setMatrixAt(
      index++,
      new T.Matrix4().makeRotationY(yaw).setPosition(x, base + 1.747, z),
    );
  };
  for (const s of [-1, 1]) {
    pane(6.128 * s, 164.881, pi);
    pane(14.841 * s, 148.992, -s * half);
    pane(14.841 * s, 161.782, -s * half);
  }
  scene.add(mesh);
  rays.finish();
  return (p: Play) => {
    time.value = p.clock;
  };
}
