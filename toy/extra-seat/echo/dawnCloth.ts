import * as T from "three";
import { line, scene, pi, tube, piece, bright, paint, box, plane } from "./art";

const y = -7.2;
const wood = 0x805438;
const wire = 0x55493c;
const ochre = 0xc49658;
type Form = "curtain" | "towel" | "shirt" | "sheet";
let fabric: T.Texture;
function cotton() {
  if (fabric) return fabric;
  fabric = paint(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#eee9df";
    ctx.fillRect(0, 0, w, h);
    for (let v = 0; v < 256; v += 2) {
      ctx.fillStyle = v % 4 ? "#5d341714" : "#a18b7224";
      ctx.fillRect(v, 0, 1, h);
      ctx.fillRect(0, v, w, 1);
    }
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = i % 2 ? "#ffffff4f" : "#71422e21";
      ctx.fillRect((i * 476.301) % w, (i * 169.91) % h, (i % 6) + 3, 0.8);
    }
  });
  fabric.wrapS = T.RepeatWrapping;
  fabric.wrapT = T.RepeatWrapping;
  fabric.repeat.set(2, 3);
  return fabric;
}

function cloth(
  x: number,
  h: number,
  z: number,
  color: number,
  form: Form,
  width: number,
  height: number,
  side = 1,
) {
  const geo = new T.PlaneGeometry(width, height, 50, 34);
  const mesh = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      color,
      map: cotton(),
      side: T.DoubleSide,
      vertexColors: true,
    }),
  );
  scene.add(mesh);
  mesh.position.set(x, y + h, z);
  const pos = geo.attributes.position as T.BufferAttribute;
  const uvs = geo.attributes.uv;
  const colors = [];
    const amounts:[number, number, number][] = [];
  for (let i = 0; i < pos.count; i++) {
    const u = uvs.getX(i);
      const v = 1 - uvs.getY(i);
    const edge = Math.abs(u - 0.5) * 2;
    let w = width;
    let a = pos.getX(i);
      let b = -v * height;
    let ripple = 0;
    let shade = 1;
    const p = (u + 0.013 * Math.sin(v + u * 42 + z)) * 6.1 * pi;
    if (form === "curtain") {
      const knot = Math.exp(-(((v - 0.691) * 6.47) ** 2));
      w *= 1.014 - knot * 0.813;
      a = (u - 0.5) * w - side * (width - w) * 0.512;
      ripple = 0.096 * Math.sin(p * 2.07) + 0.034 * Math.sin(p * 3.95 + 0.24);
      ripple += 0.094 * Math.cos(Math.min(1, v * 1.473) * pi);
      b += 0.061 * v * v * Math.sin(p * 1.07);
      shade *= 1 - 0.54 * knot;
      if (knot > 0.978) shade = 2.33;
    } else if (form === "shirt") {
      // Pinched neck, sloping shoulders and two loose sleeves.
      const sleeve = 1 - Math.min(1, Math.max(0, (v - 0.278) * 19));
      w = width * (0.72 + 0.28 * sleeve);
      a = w * (u - 0.5);
      b +=
        Math.max(0, 1 - v * 3.62) *
        (-0.177 * edge - 0.108 * Math.exp(-(edge ** 2) * 28));
      b -= 0.017 * Math.cos(p) * v;
      ripple =
        0.061 * Math.sin(p + 0.62 * v) + 0.017 * Math.sin(2.91 * p + 4 * v);
      if ((u < 0.149 || u > 0.851) && v < 0.31) shade *= 0.869;
      if (v < 0.039 && edge < 0.337) shade *= 0.28;
      if ((v > 0.926 && v < 0.943) || (v > 0.684 && v < 0.703)) shade *= 1.31;
    } else {
      ripple = 0.026 * Math.sin(p) + 0.011 * Math.sin(2 * p + v * 8);
      a = pos.getX(i) + 0.047 * Math.sin(v * 1.893);
      b += 0.011 * Math.sin(p * 3 + v) * v;
      if (v > 0.875 && v < 0.92) shade *= 0.64;
    }
    if (v > 0.969 || v < 0.03 || edge > 0.96) shade *= 0.78;
    shade *=
      0.76 + 0.23 * Math.sin(p + 0.63) + 0.13 * Math.cos(u * 58.3 - v * 3);
    if (form === "curtain") shade *= 0.9 + 0.12 * Math.sin(p * 2.07);
    if (form === "sheet") shade *= 0.75 + 0.25 * Math.cos(v * 2.6);
    colors.push(shade * 1.16, shade, shade * 0.813);
    pos.setXYZ(i, a, b, ripple);
    amounts.push([v, ripple, Math.sin(u * 4.98)]);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeBoundingSphere();
  pos.setUsage(T.DynamicDrawUsage);
  let next = -1;
  return (t: number) => {
    if (t < next) return;
    next = t + 1 / 52;
    const wind =
      Math.sin(t * 1.69 + x) * 0.039 + Math.sin(0.73 * t + x * 2) * 0.081;
    for (let i = 0; i < pos.count; i++) {
      const [v, d, u] = amounts[i];
      pos.setZ(
        i,
        d + (wind * 0.73 + 0.035 * Math.sin(t * 2.27 + v * 4 + u)) * v * v,
      );
    }
    pos.needsUpdate = true;
  };
}
export function drapes(x: number, index: number) {
  const tick: ((t: number) => void)[] = [];
  for (const side of [-1, 1]) {
    const u = x + 4.183 * side;
    const z = 180.14;
    for (let i = -4; i <= 4; i++) tube(
        u + i * 0.138,
        y + 2.827,
        z,
        u + i * 0.138,
        y + 2.963,
        z,
        0.019,
        wire,
      );
    tick.push(
      cloth(
        u,
        2.928,
        z,
        [0xbbb4a7, 0xb98958, 0x913e2c][index],
        "curtain",
        1.275,
        2.481,
        -side,
      ),
    );
    box(u + side * 0.455, y + 1.215, z, 0.273, 0.059, 0.135, ochre, 2);
    for (let i = 0; i < 6; i++) tube(
        u + side * 0.51,
        y + 1.189,
        z - 0.112,
        u + side * 0.508 + i * 0.007,
        y + 0.844,
        z - 0.117,
        0.005,
        ochre,
      );
  }
  if (index === 1) {
    tube(x - 4.75, y + 2.562, 179.62, x + 4.75, y + 2.562, 179.62, 0.014, wire);
    for (const [i, u] of [-3.436, -2.384, 3.316].entries()) {
      const z = 179.63;
        const h = y + 2.319;
      const hanger = wood;
      line(
        [
          [u - 0.397, h - 0.092, z],
          [u - 0.126, h + 0.016, z],
          [u, h + 0.058, z],
          [u + 0.127, h + 0.014, z],
          [u + 0.397, h - 0.09, z],
        ],
        0.016,
        hanger,
      );
      tube(u - 0.387, h - 0.093, z, u + 0.392, h - 0.093, z, 0.011, hanger);
      line(
        [
          [u, h + 0.048, z],
          [u, h + 0.156, z],
          [u - 0.053, h + 0.246, z],
          [u, h + 0.304, z],
          [u + 0.051, h + 0.259, z],
        ],
        0.009,
        wire,
      );
      tick.push(
        cloth(
          x + u,
          2.347,
          z,
          [0xc85e47, 0x79979b, 0x446475][i],
          i === 1 ? "towel" : "shirt",
          i === 1 ? 0.561 : 1.035,
          i === 1 ? 0.96 : 1.275,
        ),
      );
    }
  }
  if (index === 2) {
    const map = paint(320, 320, (c, w, h) => {
      c.fillStyle = "#a62f1b";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#f3b868";
      c.lineWidth = 8;
      c.strokeRect(14, 14, 292, 292);
      c.translate(160, 160);
      c.rotate(-pi / 4);
      c.fillStyle = "#fbbd64";
      c.font = "bold 195px KaiTi,SimSun";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("福", 0, 0);
    });
    plane(
      new T.MeshBasicMaterial({ map }),
      x - 3.673,
      y + 1.955,
      180.636,
      0.526,
      0.526,
      pi,
      pi / 4,
    );
  }
  return (t: number) => tick.forEach((fn) => fn(t));
}
export function fan(x: number, z: number, speed: number) {
  const group = new T.Group();
  scene.add(group);
  group.position.set(x, y + 2.623, z);
  tube(x, y + 2.61, z, x, y + 3, z, 0.029, wire);
  tube(x, y + 2.896, z, x, y + 2.985, z, 0.12, wire);
  for (let i = 0; i < 3; i++) {
    const blade = new T.Group();
    group.add(blade);
    blade.rotation.y = (i * pi * 2) / 3;
    piece(blade, bright(0x7f684d), 0.506, 0, 0, 0.91, 0.017, 0.163).rotation.x =
      -0.128;
    piece(blade, bright(0x675839), 0.188, -0.009, 0, 0.25, 0.024, 0.067);
  }
  piece(group, bright(0x472f23), 0, 0, 0, 0.361, 0.129, 0.361, 2);
  piece(group, bright(0xcaa36e), 0, -0.062, 0, 0.32, 0.089, 0.32, 1);
  return (t: number) => {
    group.rotation.y = t * speed;
  };
}
