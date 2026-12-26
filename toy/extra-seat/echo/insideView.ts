import * as T from "three";
import { box, paint, pool, scene, tube } from "./art";
import { clamp, walls } from "./plan";
import { figuresInGlass, behindGlass } from "./insideFrost";
import type { Play } from "./play";
import { base, panel, tau } from "./insideCraft";

// The skyline is projected behind the glazing. Nothing extends beyond the
// wall into the adjoining sample apartment or the night-shift break room.
function skyline() {
  let seed = 8912471;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const width = 2048;
  const height = 512;
  const city = paint(width, height * 3, (c) => {
    for (let k = 0; k < 3; k++) {
      c.save();
      c.translate(0, k * height);
      c.beginPath();
      c.rect(0, 0, width, height);
      c.clip();
      if (!k) {
        const sky = c.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, "#0c1726");
        sky.addColorStop(0.297, "#243949");
        sky.addColorStop(0.601, "#986256");
        sky.addColorStop(0.827, "#274151");
        sky.addColorStop(1, "#102129");
        c.fillStyle = sky;
        c.fillRect(0, 0, width, height);
        for (let j = 0; j < 218; j++) {
          c.fillStyle = j % 2 ? "#7882860d" : "#161f290b";
          c.fillRect(
            next() * width - 90,
            26 + next() * 254,
            20 + 370 * next(),
            2 + next() * 24,
          );
        }
      }
      const count = [2, 1, 1][k];
      for (let row = 0; row < count; row++) {
        for (let x = -19; x < width;) {
          const w = [23, 59, 132][k] * (0.63 + next() * 1.32);
          const y =
            height *
            [
              0.224 + row * 0.108 + next() * 0.291,
              0.216 + next() * 0.451,
              0.461 + next() * 0.449,
            ][k];
          const m = [3, 6, 13][k];
          const dark = ["#233748", "#142936", "#0b1921"][k];
          const top = ["#40515f", "#344651", "#22333d"][k];
          const fac = c.createLinearGradient(x, y, x, height);
          fac.addColorStop(0, top);
          fac.addColorStop(0.16, dark);
          fac.addColorStop(1, "#091620");
          c.fillStyle = fac;
          c.fillRect(x, y, w, height - y);
          c.fillStyle = dark;
          c.fillRect(x + w * 0.24, y - m * 1.53, w * 0.58, m * 1.54);
          c.fillRect(x + w * 0.57, y - m * 1.99, w * 0.093, m * 1.99);
          c.fillRect(x + w * 0.19, y - m * 4, 1.5, m * 4);
          c.fillStyle = "#ff614d";
          c.fillRect(x + w * 0.19, y - m * 4, 1.8, 1.8);
          c.fillStyle = next() > 0.61 ? "#ffc58c77" : "#a7c8d850";
          c.fillRect(x, y, w, 1.64);
          const spacing = m * 0.94;
          const bays = Math.max(3, Math.floor((w - 4) / (m * 1.28)));
          const cell = (w - 4) / bays;
          const rooms = next();
          for (let yy = y + m; yy < height; yy += spacing * 1.24) {
            const darkRow = next() > 0.883;
            c.fillStyle = "#a8bfd11c";
            c.fillRect(x, yy + spacing * 0.8, w, 0.8);
            for (let j = 0; j < bays; j++) {
              const xx = x + j * cell + 2;
              const lit = !darkRow && next() > 0.62 + rooms * 0.267;
              const warm = next() > 0.47;
              c.fillStyle = lit ? (warm ? "#fdd290" : "#a1d0ce") : "#06111d";
              c.globalAlpha = lit ? 0.47 + next() * 0.48 : 0.51;
              c.fillRect(xx, yy, cell * 0.764, m * 0.716);
              c.globalAlpha = 1;
              if (k === 2) {
                c.fillStyle = lit ? "#5e393c9e" : "#30424b6e";
                c.fillRect(xx + cell * 0.37, yy, 0.91, m * 0.72);
                c.fillRect(xx, yy + m * 0.583, cell * 0.763, 1.5);
                if (next() > 0.733) {
                  c.fillStyle = "#233544";
                  c.fillRect(xx + 0.7, yy + m * 0.583, m * 0.52, m * 0.246);
                }
              }
            }
          }
          if (k > 0 && next() > 0.47) {
            c.fillStyle = "#16232a";
            c.fillRect(x + w * 0.39, y, w * 0.061, height - y);
            c.fillStyle = "#8094a05a";
            c.fillRect(x + w * 0.39, y, 1.24, height - y);
          }
          c.fillStyle = "#07121d6c";
          c.fillRect(x + w * 0.716, y, w * 0.284, height - y);
          if (!k) {
            c.fillStyle = "#3a47564c";
            c.fillRect(x, y, w, height - y);
          }
          x +=
            w +
            (k === 0 ? next() * 8 : k === 1 ? next() * 51 : 72 + next() * 267);
        }
      }
      c.restore();
    }
  });
  city.wrapS = T.RepeatWrapping;
  return city;
}

function furnishOpening(
  s: number,
  x: number,
  lo: number,
  hi: number,
  office: boolean,
) {
  const w = hi - lo;
  const z = (hi + lo) * 0.5;
  const trim = office ? 0x29393c : 0x3b3229;
  const satin = office ? 0x849795 : 0xae895f;
  const count = Math.max(1, Math.round(w / (office ? 1.49 : 1.27)));
  for (let j = 0; j <= count; j++) {
    const zz = lo + (j * w) / count;
    box(x - 0.053 * s, base + 1.61, zz, 0.089, 2.665, 0.062, trim);
    box(x - 0.106 * s, base + 1.61, zz, 0.009, 2.661, 0.019, satin);
  }
  for (const y of [0.367, 2.456, 2.901]) {
    box(x - 0.057 * s, base + y, z, 0.103, 0.057, w, trim);
    box(x - 0.11 * s, base + y + 0.014, z, 0.009, 0.008, w, satin);
  }
  box(
    x - 0.058 * s,
    base + 0.345,
    z,
    0.096,
    0.218,
    w,
    office ? 0x667879 : 0xa49078,
    1,
  );
  box(
    x - 0.047 * s,
    base + 0.473,
    z,
    0.119,
    0.045,
    w,
    office ? 0x577077 : 0x8b603a,
    2,
  );
  if (office) {
    box(x - 0.119 * s, base + 2.798, z, 0.183, 0.106, w, 0x526467);
    for (let j = 0; j < count; j++) {
      const center = lo + (w * (j + 0.5)) / count;
      const width = w / count - 0.014;
      const drop = 4 + Math.round(4 * (1 + Math.sin(j * 2.61 + s * 1.34)));
      for (let k = 0; k < drop; k++) {
        box(
          x - 0.168 * s,
          base + 2.698 - k * 0.064,
          center,
          0.098,
          0.014,
          width,
          0x8a9994,
          5,
          0,
          s * 0.377,
        );
      }
      for (const edge of [-1, 1]) {
        const u = center + edge * width * 0.364;
        tube(
          x - 0.168 * s,
          base + 2.767,
          u,
          x - 0.168 * s,
          base + 2.753 - drop * 0.064,
          u,
          0.0038,
          0x4c6664,
        );
      }
    }
  } else {
    box(x - 0.176 * s, base + 2.839, z, 0.227, 0.167, w, 0x60503e, 2);
    for (const side of [-1, 1]) {
      const start = side < 0 ? lo : hi;
      const span = Math.min(0.821, w * 0.19);
      panel(0xd0b699, 29, 15, (u, v) => {
        const fold = 0.021 * Math.sin(5 * tau * u + 0.35 * Math.sin(6 * v));
        const pull = 0.342 * Math.exp(-(((v - 0.423) / 0.16) ** 2));
        const edge = side * s > 0 ? 1 - u : u;
        return [
          x - s * (0.142 + fold - 0.018 * pull),
          base + 0.135 + v * 2.66 + 0.031 * Math.sin(19 * u) * (1 - v),
          start - side * span * edge * (1 - pull),
        ];
      });
      box(
        x - s * 0.151,
        base + 1.263,
        start - side * 0.344 * span,
        0.042,
        0.065,
        span * 0.72,
        satin,
      );
    }
  }
  const lights = Math.max(1, Math.floor(w / 4));
  for (let i = 0; i < lights; i++) pool(
      x - 0.387 * s,
      base + 1.763,
      lo + (w * (i + 0.5)) / lights,
      office ? 0x80ccdf : 0x8cafe8,
      3.8,
      3.5,
    );
}

export function cityWindows() {
  const points: number[] = [];
  const faces: number[] = [];
  for (const wall of walls) {
    if (wall.kind !== "sales" && wall.kind !== "work") continue;
    const office = wall.kind === "work";
    const edge = office ? 15 : 18;
    const center = (wall.l + wall.r) * 0.5;
    if (Math.abs(Math.abs(center) - edge) > 0.078 || wall.r - wall.l > 0.29) continue;
    const s = Math.sign(center);
    const x = s * (edge - 0.145);
    const lo = Math.max(wall.n + 0.207, office ? 112.51 : 95.23);
    const hi = Math.min(wall.s - 0.207, office ? 127.48 : 104.77);
    if (hi - lo < 0.76) continue;
    furnishOpening(s, x, lo, hi, office);
    const a = points.length / 3;
    for (const y of [0.34, 2.926]) for (const z of [lo, hi]) points.push(x, base + y, z);
    faces.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setIndex(faces);
  const weather = new T.Vector2();
  const impression = new T.Vector2();
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      sky: { value: skyline() },
      weather: { value: weather },
      figures: { value: figuresInGlass() },
      impression: { value: impression },
    },
    vertexShader: `
      varying vec3 point;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        point=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader: `
      varying vec3 point;
      uniform sampler2D sky;
      uniform vec2 weather;
      uniform vec2 impression;
      uniform sampler2D figures;
      float hash(float n){return fract(sin(n*127.1)*43758.5453);}
      vec4 band(vec2 p,float layer){
        return texture2D(sky,vec2(p.x,(2.-layer+clamp(p.y,.011,.988))/3.));
      }
      void main(){
        vec3 q=point-cameraPosition;
        float dist=length(q);
        vec3 ray=q/dist;
        vec2 view=ray.zy/(.29+abs(ray.x));
        float side=sign(point.x);
        float zone=step(110.,point.z);
        vec2 offset=vec2(point.z*side,point.y+5.57);
        vec2 angle=vec2(view.x*side*.317,view.y*.765);
        vec2 farP=vec2(.273,.484)+angle+offset*vec2(.005,.018);
        vec3 c=band(farP,0.).rgb;
        vec4 blocks=band(farP+vec2(.321,-.036)+offset*vec2(.006,.039),1.);
        vec4 terrace=band(farP+vec2(.478,.057)+offset*vec2(.018,.108),2.);
        c=mix(c,blocks.rgb,blocks.a*.81);
        c=mix(c,terrace.rgb,terrace.a*.923);
        c*=mix(vec3(.76,.914,1.02),vec3(.403,.72,.915),zone);
        ${behindGlass}
        float drip=point.z*117.+point.y*.87;
        float id=floor(drip);
        float speed=.256+.372*hash(id+71.);
        float t=fract(point.y*.674+weather.x*speed+hash(id));
        float wet=smoothstep(.711,.961,hash(id+51.));
        float near=1.-smoothstep(2.,8.,dist);
        float lines=pow(.5+.5*cos(6.283*(drip-.5)),8.)*wet;
        float rivulet=lines*(exp(-83.*abs(t-.11))+.16*exp(-12.*abs(t-.207)));
        c+=vec3(.167,.219,.239)*rivulet*near;
        float reflected=exp(-32.*abs(view.y-.188))*smoothstep(.315,.88,cos(view.x*7.43+point.z*.65));
        vec3 light=mix(vec3(.255,.158,.081),vec3(.098,.18,.207),zone);
        float interior=pow(1.-abs(ray.x),3.);
        c+=light*(reflected*.32+.21*interior);
        c+=vec3(.034,.012,.003)*weather.y*(1.-zone);
        c=mix(c,vec3(.00699,.0168,.0222),1.-exp(-dist*dist*.00193));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  scene.add(new T.Mesh(g, material));
  return (p: Play) => {
    const { flash, phase } = p.echoes;
    weather.set(p.clock, Math.max(0, flash));
    const up = clamp((1.19 - flash) * 2.32);
    impression.set(phase ? up : 0, phase === 2 ? up : 0);
  };
}
