import * as T from "three";
import { half, paint, plane } from "./art";

let contact: T.CanvasTexture;
export function penumbra(parent: T.Group, w: number, d: number, strength = 0.38) {
  contact ??= paint(192, 192, (ctx) => {
    const halo = ctx.createRadialGradient(96, 96, 6, 96, 96, 96);
    halo.addColorStop(0, "#160e08ff");
    halo.addColorStop(0.27, "#140d0ae8");
    halo.addColorStop(0.52, "#130c0aa1");
    halo.addColorStop(0.89, "#120a080a");
    halo.addColorStop(1, "#110a0800");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 192, 192);
  });
  const shade = new T.MeshBasicMaterial({
    transparent: true,
    opacity: strength,
    map: contact,
    depthWrite: false,
  });
  const ground = plane(shade, 0, 0.002, 0, w, d, 0, 0, -half, parent);
  ground.renderOrder = 1;
  return { shade, ground };
}

// Sunlit dust only occupies a thin strip next to the opening. Keep it in
// world space and attenuate it against the lens so it cannot read as snow.
export function morningDust(root: T.Group) {
  const count = 370;
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    points[3 * i] = Math.sin(i * 753.33653) * 4.44;
    points[3 * i + 1] = 0.42 + 2.37 * ((i * 1.30974) % 1);
    points[3 * i + 2] = 179.35 + 0.906 * Math.cos(i * 7.443);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(points, 3));
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { time: { value: 0 } },
    vertexShader: `
      varying float opacity;
      uniform float time;
      void main() {
        vec3 p=position;
        float seed=p.z*2.184+p.x*7.37;
        p.x+=.091*sin(time*.647+seed)+.051*sin(.75*time+seed*13.);
        p.y+=.087*sin(.489*time+seed*5.7);
        p.z+=.136*cos(.41*time+seed*2.3);
        vec4 view=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*view;
        gl_PointSize=clamp((3.+1.8*sin(seed*6.))/max(.21,-view.z),1.,8.);
        opacity=(.21+.19*sin(time*1.68+seed*2.73))*smoothstep(.07,.64,-view.z);
      }
    `,
    fragmentShader: `
      varying float opacity;
      void main() {
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(1.,.72,.42,opacity*(1.-smoothstep(.0,1.,r)));
        #include <colorspace_fragment>
      }
    `,
  });
  root.add(new T.Points(geo, mat));
  return (clock: number) => {
    mat.uniforms.time.value = clock;
  };
}
