import * as T from "three";
import {
  box,
  bright,
  floor,
  fuse,
  half,
  label,
  paint,
  piece,
  plane,
  pool,
  scene,
} from "./art";
import { annexes, brackets, surfaces } from "./sidePlan";
import { clamp } from "./plan";
import type { Play } from "./play";
import { balcony } from "./wingBalcony";
import { kitchen } from "./wingKitchen";
import { bedtime } from "./wingNursery";

const base = -7.2;
const steel = 0x283438;
const oak = 0x83462e;
const copper = 0xc69561;
const cities = new Map<number, T.Texture>();
function skyline(near: boolean) {
  if (cities.has(Number(near))) return cities.get(Number(near))!;
  let seed = near ? 9827 : 87343;
  const random = () => {
    seed = (1664525 * seed + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const image = paint(2048, 1024, (c, w, h) => {
    if (!near) {
      const sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#071521");
      sky.addColorStop(0.31, "#1d3553");
      sky.addColorStop(0.52, "#73667c");
      sky.addColorStop(1, "#172735");
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1430; i++) {
        c.fillStyle = random() < 0.25 ? "#d2dff659" : "#eee8ee29";
        c.fillRect(random() * w, random() * 400, 1 + random(), 0.7 + random());
      }
    }
    for (let layer = 0; layer < (near ? 1 : 3); layer++) {
      const gap = near ? 149 : 3;
      for (let x = near ? 37 : 0; x < w;) {
        const width = (near ? 150 : 43) + random() * (near ? 130 : 72);
        const top =
          (near ? 255 : 172) + random() * (near ? 396 : 220) + layer * 102;
        const palette = near
          ? ["#152332", "#121f2b", "#13252e"]
          : ["#525369", "#31465b", "#203647"];
        c.fillStyle = palette[layer];
        c.fillRect(x, top, width, h);
        c.fillRect(x + width * 0.22, top - 16, width * 0.63, 19);
        c.fillStyle = "#091a2d63";
        c.fillRect(x + width * 0.74, top, width * 0.26, h);
        c.fillRect(x + width * 0.31, top - 41, 2, 28);
        c.fillStyle = "#e85c48";
        c.fillRect(x + width * 0.31, top - 42, 2, 2);
        const col = near ? 16 : 8;
        for (let k = top + (near ? 17 : 7); k < h; k += col * 1.16) {
          for (let u = x + 4; u < x + width - col * 0.71; u += col * 0.94) {
            c.fillStyle =
              random() < 0.17
                ? ["#f8bd739c", "#d6dbec59", "#f1dfbdc4", "#e8f7ffc4"][
                    Math.floor(random() * 4)
                  ]
                : "#030f214f";
            c.fillRect(u, k, col * 0.58, col * 0.66);
            c.fillStyle = "#0c152270";
            c.fillRect(u + col * 0.29, k, 1, col * 0.65);
            if (near && random() > 0.82) {
              c.fillStyle = "#495362";
              c.fillRect(u, k + col * 0.68, col * 0.7, col * 0.27);
              c.fillStyle = "#192937";
              c.fillRect(u + 1, k + col * 0.7, col * 0.4, col * 0.18);
            }
          }
          c.fillStyle = "#0d142541";
          c.fillRect(x, k + col * 0.78, width, col * 0.16);
        }
        if (!near && random() < 0.31) {
          c.fillStyle = random() < 0.51 ? "#ff66568c" : "#4ec1dabb";
          c.fillRect(x, top, width, 2.5);
          c.fillRect(x + width - 2, top, 2, h);
        }
        x += width + random() * gap;
      }
    }
  });
  image.wrapS = T.RepeatWrapping;
  cities.set(Number(near), image);
  return image;
}

function windowBay(x: number, z: number, length: number, index: number) {
  const s = Math.sign(x);
  const orientation = -half * s;
  const mat = new T.ShaderMaterial({
    uniforms: {
      farBuildings: { value: skyline(false) },
      nearBuildings: { value: skyline(true) },
      tint: { value: new T.Color([0xcdb9af, 0x71a3c3, 0xb28485][index]) },
      division: { value: index + 1 },
      time: { value: 0 },
    },
    vertexShader: `
      varying vec3 surface;
      void main(){
        surface=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(surface,1.);
      }`,
    fragmentShader: `
      varying vec3 surface;
      uniform float time,division;
      uniform vec3 tint;
      uniform sampler2D farBuildings,nearBuildings;
      float drip(vec2 p){
        float lane=floor(p.x);
        float seed=fract(sin(lane*938.13)*318.797);
        float span=fract(p.y+time*(2.3+seed)*.35+seed*12.);
        return (1.-smoothstep(.0,.29,abs(fract(p.x)-.5)))*(1.-smoothstep(.0,.096,span))*step(.71,seed);
      }
      void main(){
        vec3 dir=normalize(surface-cameraPosition);
        vec2 ray=dir.zy/max(abs(dir.x),.41);
        vec2 area=vec2(surface.z*.0197+division*.25,.49+(surface.y+5.5)*.042);
        vec4 distant=texture2D(farBuildings,area+ray*vec2(.092,.25));
        vec4 nearby=texture2D(nearBuildings,area+ray*vec2(.028,.096));
        vec3 c=mix(distant.rgb,nearby.rgb,nearby.a);
        float bloom=pow(1.-abs(dir.x),3.);
        float curtain=pow(.5+.5*cos(area.x*78.),14.);
        float drops=drip(vec2(surface.z*35.+surface.y*3.,surface.y*.65));
        c+=tint*(.016+.108*bloom+curtain*.029);
        c+=vec3(.092,.152,.218)*drops;
        c+=.032*tint*pow(max(.0,cos((surface.y+4.88)*4.6-ray.y*.62)),21.);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
  plane(mat, x, base + 1.61, z, length, 2.63, orientation);
  box(x, base + 0.184, z, 0.27, 0.369, length, steel, 1);
  box(x, base + 0.389, z, 0.38, 0.053, length, index === 0 ? 0x979994 : oak, 2);
  box(x, base + 2.933, z, 0.29, 0.19, length, steel);
  const count = Math.ceil(length / 2.22);
  for (let i = 0; i <= count; i++) {
    const k = z - length / 2 + (length * i) / count;
    box(x, base + 1.61, k, 0.211, 2.67, 0.084, steel);
    box(x - s * 0.114, base + 1.61, k, 0.016, 2.67, 0.016, 0x556462);
  }
  for (const height of [0.99, 2.39]) box(x, base + height, z, 0.134, 0.044, length, steel);
  return (t: number) => {
    mat.uniforms.time.value = t;
  };
}
function signDoor(i: number) {
  const d = brackets[i];
  const side = Math.sign(d.x);
  const frame = i < 2 ? 0x87634d : i < 4 ? 0x344446 : 0x8c4a36;
  const ink = i < 2 ? 0xf3d498 : i < 4 ? 0xc5e3cd : 0xffdaa6;
  for (const s of [-1, 1]) {
    box(
      d.x,
      base + 1.28,
      d.z + s * (d.d / 2 - 0.015),
      0.34,
      2.56,
      0.09,
      frame,
      i < 2 ? 1 : 2,
    );
    box(
      d.x - side * 0.18,
      base + 1.29,
      d.z + (s * d.d) / 2,
      0.038,
      2.54,
      0.035,
      i < 4 ? 0xa3b3b6 : copper,
    );
  }
  box(d.x, base + 2.78, d.z, 0.36, 0.46, d.d + 0.18, frame);
  box(d.x, base + 0.019, d.z, 0.253, 0.028, d.d, steel);
  label(
    d.x - side * 0.194,
    base + 2.765,
    d.z,
    1.53,
    0.286,
    -side * half,
    d.name,
    "",
    i < 2 ? "#704734" : i < 4 ? "#184349" : "#812c22",
    "#f8e3bb",
  );
  box(d.x + side * 0.07, base + 2.49, d.z, 0.28, 0.041, d.d - 0.24, 0x3b3029);
  piece(
    scene,
    bright(ink),
    d.x + side * 0.07,
    base + 2.459,
    d.z,
    0.088,
    0.014,
    d.d - 0.3,
  );
  pool(d.x, base + 2.28, d.z, ink, 1.39, 3.12);
}
function shell(index: number) {
  const [x0, x1, z0, z1] = annexes[index];
  const w = Math.abs(x1 - x0);
  const d = z1 - z0;
  const x = (x0 + x1) / 2;
  const z = (z0 + z1) / 2;
  const floorMat = [1, 3, 2][index];
  const tone = [0x9d9d93, 0xb9c5c1, 0xd1a477][index];
  floor(x, z, w, d, tone, floorMat, false);
  box(x, base + 3.131, z, w, 0.24, d, index ? 0xe5dcbd : 0x8e948d, 0);
  for (let i = 1; i < 5; i++) {
    const at = z0 + (d * i) / 5;
    box(
      x,
      base + 2.953,
      at,
      w,
      0.18,
      index ? 0.125 : 0.37,
      index === 0 ? 0xa2a09a : 0xbaab90,
      0,
    );
  }
  for (const part of surfaces) {
    if (
      Math.abs(part.z - z) > (d + 0.02) / 2 ||
      Math.abs(part.x - x) > (w + 0.02) / 2
    ) continue;
    if (part.kind === "glass" && part.depth > 10) continue;
    const { width, depth, height } = part;
    const color =
      part.kind === "tile" ? 0xd6dfd2 : [0xa3aba4, 0xb4c6bd, 0xf2d4ab][index];
    box(
      part.x,
      base + height / 2,
      part.z,
      width,
      height,
      depth,
      color,
      index === 1 ? 3 : 0,
    );
    box(
      part.x,
      base + 0.074,
      part.z,
      width + 0.034,
      0.145,
      depth + 0.034,
      index === 0 ? steel : oak,
    );
    if (part.kind === "rail") {
      box(
        part.x,
        base + height,
        part.z,
        width + 0.047,
        0.081,
        depth + 0.047,
        oak,
        2,
      );
    } else if (index === 2) {
      box(
        part.x,
        base + 0.35,
        part.z,
        width + 0.044,
        0.69,
        depth + 0.044,
        0xa08561,
        2,
      );
      box(
        part.x,
        base + 0.693,
        part.z,
        width + 0.095,
        0.055,
        depth + 0.095,
        0xa66946,
        2,
      );
    }
  }
  signDoor(index * 2);
  signDoor(index * 2 + 1);
  return windowBay(x1, z, d, index);
}
export function* wings(camera: T.Camera) {
  // Keep each extra room as its own draw group, including the custom shaders.
  fuse(false);
  const buildRoom = (rect: (typeof annexes)[number], i: number) => {
    const skip = scene.children.length;
    const view = shell(i);
    const action = [balcony, kitchen, bedtime][i](camera);
    fuse(false);
    const room = new T.Group();
    scene.children.slice(skip).forEach((node) => room.add(node));
    room.visible = false;
    scene.add(room);
    return { room, action, view, rect };
  };
  const rooms: ReturnType<typeof buildRoom>[] = [];
  for (const [i, rect] of annexes.entries()) {
    rooms.push(buildRoom(rect, i));
    yield 0.78 + 0.066 * i;
  }
  return (p: Play) => {
    for (const { room, action, view, rect } of rooms) {
      const [x0, x1, z0, z1] = rect;
      const nearX = clamp(p.x, Math.min(x0, x1), Math.max(x0, x1));
      const nearZ = clamp(p.z, z0, z1);
      room.visible = Math.hypot(nearX - p.x, nearZ - p.z) < 31.9;
      if (room.visible) view(p.clock);
      action(p);
    }
  };
}
