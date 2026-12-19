import * as T from "three";
import { pi } from "./art";
import type { LaneBatch } from "./laneBatch";

const steel = 0x525a57;
const glow = 0xcc9a5e;
const textiles = [0x9c3833, 0xbeb89c, 0x686e79, 0x326272, 0x517c70, 0xad7542, 0xddcda8, 0x51444a];

// Pegged towels and shirts share one folded cloth mesh. The top edge stays
// still at the line, while the hems respond to the gusts between buildings.
export function washingLines(batch: LaneBatch) {
  const positions: number[] = [];
  const faces: number[] = [];
  const tints: number[] = [];
  const st: number[] = [];
  let seed = 17;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const peg = (x: number, y: number, z: number) => {
    batch.box(x, y - 0.019, z, 0.028, 0.09, 0.035, glow);
  };
  function hang(x: number, z: number, endX: number, endZ: number, y: number, count: number) {
    const dx = endX - x;
    const dz = endZ - z;
    const length = Math.hypot(dx, dz);
    const forwardX = dx / length;
    const forwardZ = dz / length;
    const rightX = forwardZ;
    const rightZ = -forwardX;
    const dip = length * 0.026;
    const at = (u: number) => y - dip * Math.sin(u * pi);
    for (let j = 0; j < 9; j++) {
      const a = j / 9;
      const b = (j + 1) / 9;
      batch.rod(x + a * dx, at(a), z + a * dz, x + b * dx, at(b), z + b * dz, 0.012, steel);
    }
    for (let i = 0; i < count; i++) {
      if (rnd() < 0.12) continue;
      const slot = (i + 0.43 + rnd() * 0.12) / count;
      const h = at(slot);
      const cx = x + slot * dx;
      const cz = z + slot * dz;
      const shirt = rnd() < 0.56;
      const width = Math.min(0.871, length / count) * (0.62 + 0.29 * rnd());
      const lengthY = shirt ? 0.659 + rnd() * 0.174 : 0.524 + rnd() * 0.517;
      const color = new T.Color(textiles[Math.floor(rnd() * textiles.length)]);
      if (shirt) {
        batch.rod(cx, h, cz, cx, h - 0.078, cz, 0.008, steel);
        for (const side of [-1, 1]) {
          batch.rod(
            cx,
            h - 0.064,
            cz,
            cx + side * width * 0.259 * forwardX,
            h - 0.168,
            cz + side * width * 0.259 * forwardZ,
            0.012,
            steel,
          );
        }
      } else {
        for (const side of [-1, 1]) peg(cx + side * width * 0.38 * forwardX, h, cz + side * width * 0.38 * forwardZ);
      }
      const first = positions.length / 3;
      const tilt = rnd() - 0.5;
      const step = 12;
      const rows = 10;
      const shoulder = [0.244, 0.665, 0.984, 1, 0.624, 0.65, 0.652, 0.66, 0.67, 0.682, 0.695];
      for (let row = 0; row <= rows; row++) {
        const v = row / rows;
        const w = width * (shirt ? shoulder[row] : 1);
        const height = shirt ? h - 0.088 : h;
        for (let col = 0; col <= step; col++) {
          const u = col / step;
          const offset = (u - 0.5) * w;
          const fold =
            0.023 * Math.sin(u * 19 + v * tilt) +
            0.019 * Math.cos(u * 16 + tilt) +
            v * v * tilt * 0.227;
          const collar = shirt && row === 0 ? 0.04 * Math.sin(pi * u) : 0;
          positions.push(
            cx + offset * forwardX + fold * rightX,
            height - v * lengthY - collar + v * v * 0.022 * Math.cos(u * 13 + tilt),
            cz + offset * forwardZ + fold * rightZ,
          );
          st.push(u, v);
          const stripe = !shirt && (row === 1 || row === 9) ? 1.31 : 1;
          tints.push(color.r * stripe, color.g * stripe, color.b * stripe);
          if (row > 0 && col > 0) {
            const index = first + col + row * (step + 1);
            faces.push(index - step - 2, index - step - 1, index, index - step - 2, index, index - 1);
          }
        }
      }
    }
  }
  function finish() {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("color", new T.Float32BufferAttribute(tints, 3));
    geometry.setAttribute("uv", new T.Float32BufferAttribute(st, 2));
    geometry.setIndex(faces);
    const clock = { value: 0 };
    const mat = new T.ShaderMaterial({
      uniforms: { clock },
      side: T.DoubleSide,
      vertexColors: true,
      vertexShader: `
        uniform float clock;
        varying vec3 wp,tint;
        varying vec2 st;
        void main(){
          st=uv;
          vec3 p=position;
          p.xz+=uv.y*uv.y*vec2(.081,.124)*sin(p.z+p.x*1.19+clock*1.49+uv.y*.71);
          wp=(modelMatrix*vec4(p,1.)).xyz;
          tint=color;
          gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
        }
      `,
      fragmentShader: `
        varying vec3 wp,tint;
        varying vec2 st;
        void main(){
          vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
          vec3 eye=cameraPosition-wp;
          float d=length(eye);
          float fold=.28+.51*abs(dot(n,normalize(vec3(-.72,.42,.84))));
          float edge=smoothstep(.49,.499,max(abs(st.x-.5),abs(st.y-.5)));
          vec3 c=tint*fold*(1.-edge*.36);
          c*=mix(vec3(.57,.69,.79),vec3(1.,.81,.65),.5+.5*cos(wp.x+.37*wp.z));
          gl_FragColor=vec4(mix(c,vec3(.008,.024,.035),1.-exp(-.0021*d*d)),1.);
          #include <colorspace_fragment>
        }
      `,
    });
    batch.root.add(new T.Mesh(geometry, mat));
    return (time: number) => {
      clock.value = time;
    };
  }
  return { hang, finish };
}
