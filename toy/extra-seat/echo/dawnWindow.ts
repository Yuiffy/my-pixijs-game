import * as T from "three";
import {
  box,
  line,
  plane,
  tube,
  pool,
  glow,
  half,
  scene,
  bright,
  piece,
  paint,
  pi,
} from "./art";

declare const scans: Record<string, string>;
let panorama: T.Texture;
const y = -7.2;
const frame = 0x454440;
const putty = 0x98826c;
const bronze = 0x776451;
const cord = 0x30343b;

// Three views share one texture. Projecting per eye ray keeps the skyline at
// eye level as the player crosses the room, even on a very wide monitor.
export function dawnWindow(x: number, index: number) {
  if (!panorama) {
    panorama = new T.TextureLoader().load(scans["first-light.webp"]);
    panorama.colorSpace = T.SRGBColorSpace;
    panorama.anisotropy = 4;
  }
  const clearView = new T.ShaderMaterial({
    uniforms: {
      tex: { value: panorama },
      which: { value: index },
      center: { value: x },
    },
    vertexShader: `
      varying vec3 vWorld;
      varying vec2 vPane;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        vWorld=world.xyz;
        vPane=uv;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader: `
      uniform sampler2D tex;
      uniform float which,center;
      varying vec3 vWorld;
      varying vec2 vPane;
      float hash(vec2 p){
        vec3 q=fract(vec3(p.xyx)*.11319);
        q+=dot(q,q.yzx+19.19);
        return fract((q.x+q.y)*q.z);
      }
      void main(){
        vec3 ray=normalize(vWorld-cameraPosition);
        float theta=atan(-ray.x,max(.07,ray.z));
        float elev=atan(ray.y,length(ray.xz)+.0001);
        float street=1.-step(.1,abs(which-1.));
        vec2 p=vec2(.5+theta*.307,.5+elev*.566);
        p.x-=(cameraPosition.x-center)*(.004+street*.012);
        p.y+=(cameraPosition.y+5.62)*(.011+street*.026);
        p=mix(p,vPane,.146);
        p=clamp(p,.017,.983);
        p.y=(p.y+2.-which)/3.;
        vec3 color=texture2D(tex,p).rgb;
        float edge=1.-smoothstep(.0,.107,min(vPane.y,1.-vPane.y));
        float sheen=pow(1.-max(.0,ray.z),2.8);
        vec2 glass=vec2(vPane.x*94.,vPane.y*22.);
        float trace=hash(floor(glass*vec2(5.,.79)));
        float speck=hash(floor(glass*11.));
        float grit=pow(speck,24.)*(.119+edge*.29);
        float reflection=pow(.5+.5*sin(1.9*glass.x-ray.x*4.),33.);
        vec3 mist=vec3(.231,.267,.248);
        color*=1.15;
        color=mix(color,mist,clamp(.037+.41*sheen+.051*trace*edge,0.,.81));
        color+=.021*reflection+grit*vec3(.48,.37,.182);
        color*=1.-edge*.21;
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  });
  plane(clearView, x, y + 1.648, 180.906, 9.837, 2.673, pi);
  box(x, y + 0.198, 180.831, 9.84, 0.39, 0.216, 0xd4c6b5, 0);
  for (const v of [-1, 1]) {
    box(x + v * 4.731, y + 1.67, 180.798, 0.382, 2.67, 0.243, putty, 2);
    for (const row of [0.531, 2.476, 2.607, 2.925]) {
      box(x, y + row, 180.762, 9.32, 0.024, 0.074, bronze);
    }
  }
  for (let i = -3; i <= 3; i++) {
    const u = x + i * 1.47;
    box(u - 0.026, y + 1.67, 180.741, 0.011, 2.594, 0.02, 0x8e846d);
    if (Math.abs(i) === 3) continue;
    box(u + 0.036, y + 1.28, 180.736, 0.031, 0.222, 0.037, frame);
    box(u + 0.036, y + 1.279, 180.695, 0.029, 0.129, 0.089, bronze);
    for (const h of [2.311, 0.701]) tube(u, y + h, 180.73, u, y + h + 0.108, 180.73, 0.019, frame);
  }
  box(x, y + 2.923, 180.638, 9.61, 0.154, 0.425, putty, 2);
  box(x, y + 0.516, 180.328, 9.62, 0.037, 0.103, bronze, 2);
  box(x, y + 0.408, 180.376, 9.61, 0.038, 0.079, putty, 2);
  if (index === 1) {
    for (let i = 0; i < 4; i++) {
      const h = 2.86 - i * 0.136;
      line(
        [
          [x - 5, y + h, 180.889],
          [x - 3, y + h - 0.41, 180.881],
          [x + 0.3, y + h - 0.44 - i * 0.06, 180.875],
          [x + 4.9, y + h + 0.394, 180.883],
        ],
        0.007 + i * 0.001,
        cord,
      );
    }
  }
  if (index === 0) {
    // On handover morning one pane still bears blue protective tape.
    for (const d of [-0.21, 0.21]) box(
        x - 2.11 + d,
        y + 1.638,
        180.872,
        0.045,
        2.051,
        0.004,
        0x447597,
        5,
        0,
        0.3,
      );
  }
  pool(x - 1.161, y + 2.51, 178, 0xffc081, 3.85, 5.72);
  lightBands(x, index);
}

let stripe: T.Texture;
function lightBands(x: number, which: number) {
  if (!stripe) stripe = paint(1024, 512, (c, w, h) => {
      c.fillStyle = "#fff";
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "destination-out";
      c.filter = "blur(4px)";
      for (let i = 0; i < 7; i++) c.fillRect(Math.floor(w / 2 + (i - 3) * 147) - 6, 0, 13, h);
      for (let i = 0; i < 15; i++) c.fillRect(w / 2 + (i - 7) * 66 - 2, 0, 5, h * 0.268);
      c.fillRect(0, h * 0.26, w, 13);
      c.fillRect(0, h * 0.844, w, 7);
      c.fillRect(0, h * 0.927, w, h * 0.08);
      c.filter = "none";
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#000");
      g.addColorStop(0.188, "#0003");
      g.addColorStop(0.31, "#0000");
      g.addColorStop(0.83, "#0004");
      g.addColorStop(1, "#000");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    });
  const mat = new T.MeshBasicMaterial({
    map: stripe,
    color: [0xf0b881, 0xffbb70, 0xffb866][which],
    transparent: true,
    opacity: [0.117, 0.185, 0.206][which],
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  // Keep the projected bands clipped by the inside of the room.
  const light = plane(mat, x, y + 0.009, 175.662, 9.482, 8.75, 0, 0, -half);
  const { position } = light.geometry.attributes;
  const skew = [0.78, 0.39, 0.63][which];
  const { uv } = light.geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    const v = uv.getY(i);
    const side = Math.sign(position.getX(i));
    uv.setX(i, uv.getX(i) - (skew * v) / 10);
    position.setX(i, position.getX(i) - side * skew * 0.065);
  }
  light.geometry.computeBoundingSphere();
  for (const s of [-1, 1]) {
    glow(x + s * 4.12, y + 2.369, 179.72, 0xffe1a9, 2.67, 2.861, 0.107);
    const lamp = piece(
      scene,
      bright(0xffd49b),
      x + s * 4.3,
      y + 2.782,
      177.368,
      0.427,
      0.02,
      0.079,
    );
    lamp.rotation.y = half;
  }
}
