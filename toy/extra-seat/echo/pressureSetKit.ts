import * as T from "three";
import { half, paint, pi, plane } from "./art";
import { ownResources } from "./firstFrame";
import { furnishing, type Furnishing } from "./reunionFurniture";
import type { PressureFrame } from "./pressureFrame";
import { patina } from "./pressurePatina";

import { skylineTexture } from "./streamedPicture";

export type SetTick = (s: PressureFrame) => void;
export const ease = (n: number) => {
  const v = Math.min(1, Math.max(0, n));
  return v * v * (3 - 2 * v);
};

let noiseMap: T.CanvasTexture;
let haloMap: T.CanvasTexture;
let rainMap: T.Texture;

// The tint and projected key light are local to one set. They never enter the
// city's baked light pool, and the hand-held objects can move through them.
function surface(key: T.Vector3, tint: T.Color, fill: T.Color, timber: boolean, room = false) {
  noiseMap ??= paint(256, 256, (c, w, h) => {
    const img = c.createImageData(w, h);
    let n = 531;
    for (let i = 0; i < img.data.length; i += 4) {
      n = (n * 1664525 + 1013904223) % 4294967296;
      img.data[i] = Math.floor(n / 16777216);
      img.data[i + 1] = Math.floor(n / 65536) % 256;
      img.data[i + 2] = Math.floor(n / 256) % 256;
      img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  });
  noiseMap.wrapS = T.RepeatWrapping;
  noiseMap.wrapT = T.RepeatWrapping;
  noiseMap.colorSpace = T.NoColorSpace;
  const material = new T.MeshBasicMaterial({ vertexColors: true });
  material.onBeforeCompile = shader => {
    shader.uniforms.houseKey = { value: key };
    shader.uniforms.houseTint = { value: tint };
    shader.uniforms.houseFill = { value: fill };
    shader.uniforms.grain = { value: noiseMap };
    const varying = "varying vec3 wallP, wallN;\n";
    shader.vertexShader = varying + shader.vertexShader.replace("#include <begin_vertex>", `
      #include <begin_vertex>
      wallP=(modelMatrix*vec4(position,1.)).xyz;
      wallN=mat3(modelMatrix)*normal;
    `);
    const surfaceTint = shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      vec3 n=normalize(wallN);
      vec3 dl=houseKey-wallP;
      float d2=dot(dl,dl);
      vec3 l=dl*inversesqrt(max(.00001,d2));
      vec2 uv=vec2(abs(n.x)>.62 ? wallP.z : wallP.x,abs(n.y)>.62 ? -wallP.z : wallP.y);
      float dust=texture2D(grain,uv*1.79).r;
      float smudge=texture2D(grain,uv*.047).g;
      float mottling=texture2D(grain,uv*.0074).b;
      float pool=(.46+.88*max(0.,dot(n,l)))/(1.+d2*.56);
      vec3 irradiance=houseFill+houseTint*pool;
      irradiance*=.47+.53*smoothstep(.015,.61,wallP.y+abs(n.y)*.34);
      irradiance*=.78+dust*.19+smudge*.12+mottling*.11;
      float wall=min(1.,smoothstep(.48,.97,abs(n.y)));
      float age=(1.-wall)*(1.-smoothstep(.085,.26,abs(wallP.y-1.16)))+.5*smudge;
      irradiance*=1.-.21*age*smoothstep(.43,.94,mottling+dust*.31);
      ${timber ? `
        float warp=texture2D(grain,uv*vec2(.024,.105)).b;
        float stripe=texture2D(grain,uv*vec2(.006,1.4)+vec2(0.,.006*warp)).r;
        float vein=texture2D(grain,uv*vec2(.003,.268)+vec2(0.,.003*warp)).b;
        irradiance*=.61+.42*stripe+.24*vein+.09*warp;
        vec3 viewer=normalize(cameraPosition-wallP);
        float spot=pow(max(0.,dot(n,normalize(viewer+l))),38.);
        diffuseColor.rgb+=vec3(.125,.085,.056)*spot*(.3+stripe);
      ` : ""}
      ${room ? patina : ""}
      diffuseColor.rgb*=irradiance;
    `);
    shader.fragmentShader = `${varying}uniform vec3 houseKey, houseTint, houseFill; uniform sampler2D grain;\n${surfaceTint}`;
  };
  material.customProgramCacheKey = () => (room ? "pressure-plaster" : timber ? "pressure-wood" : "pressure");
  return material;
}

export function palette(root: T.Group) {
  const key = new T.Vector3(0, 2.17, 0.6);
  const tint = new T.Color().setRGB(1.35, 1.03, 0.78);
  const fill = new T.Color().setRGB(0.37, 0.47, 0.56);
  const dry = surface(key, tint, fill, false);
  const wood = surface(key, tint, fill, true);
  ownResources(root, noiseMap);
  function mount(k: Furnishing, grain = false, parent: T.Object3D = root) {
    const mesh = new T.Mesh(k.finish(), grain ? wood : dry);
    parent.add(mesh);
    return mesh;
  }
  function plaster(k: Furnishing) {
    root.add(new T.Mesh(k.finish(), surface(key, tint, fill, false, true)));
  }
  return { root, key, fill, tint, mount, plaster };
}
export type Palette = ReturnType<typeof palette>;

export function sheet(parent: T.Object3D, map: T.Texture, x: number, y: number, z: number, w: number, h: number, yaw = pi, pitch = 0) {
  const m = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  plane(m, x, y, z, w, h, yaw, 0, pitch, parent);
  return m;
}

function haze() {
  haloMap ??= paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, "#ffffffff");
    g.addColorStop(0.28, "#ffffffc2");
    g.addColorStop(0.61, "#ffffff47");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  return haloMap;
}
export function pool(parent: T.Object3D, x: number, y: number, z: number, w: number, d: number, strength = 0.5) {
  const shade = sheet(parent, haze(), x, y, z, w, d, 0, -half);
  shade.color.setHex(0x100c09);
  shade.opacity = strength;
  return shade;
}
export function flare(parent: T.Object3D, x: number, y: number, z: number, w: number, h: number, color: number, opacity: number) {
  const m = new T.SpriteMaterial({
    map: haze(), color, opacity, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  });
  const sprite = new T.Sprite(m);
  sprite.scale.set(w, h, 1);
  sprite.position.set(x, y, z);
  parent.add(sprite);
  return sprite;
}

export function rainWindow(p: Palette, x: number, y: number, z: number, w: number, h: number, day = false) {
  rainMap ??= skylineTexture("rain-glass.webp");
  const glass = new T.MeshBasicMaterial({ map: rainMap, color: day ? 0xc5e7ff : 0xffe5c5 });
  plane(glass, x, y, z, w, h, pi, 0, 0, p.root);
  const frame = furnishing(1.2);
  const iron = 0x344648;
  for (const s of [-1, 1]) {
    frame.cuboid(x, y + s * h * 0.5, z - 0.045, w + 0.12, 0.068, 0.096, iron);
    frame.cuboid(x + s * w * 0.5, y, z - 0.045, 0.07, h, 0.096, iron);
    frame.cuboid(x + s * 0.026, y, z - 0.04, 0.04, h, 0.081, iron);
    frame.cuboid(x + s * 0.053, y - 0.14, z - 0.094, 0.022, 0.145, 0.036, 0xbea068, 0.006);
  }
  frame.cuboid(x, y + h * 0.28, z - 0.04, w, 0.034, 0.074, iron);
  frame.cuboid(x, y - h * 0.5, z - 0.09, w + 0.23, 0.076, 0.21, 0x8c8374, 0.009);
  p.mount(frame);
  return glass;
}
