import * as T from "three";
import type { cast } from "./cast";
import { studioCamera, studioSeat } from "./studioPlan";
import { cameraLens } from "./studioCameraLens";
import { F, half, print, StudioBuild, tau, type XYZ } from "./studioBuild";

const metal = 0x424246;
const leather = 0x251e21;
const brass = 0xbe8d4c;
const ebony = 0x1d1e26;
const walnut = 0x925132;

function tripod(b: StudioBuild, x: number, z: number, top: number, stand = false) {
  const r = stand ? 0.353 : 0.404;
  const joint = stand ? 0.398 : 0.895;
  b.cyl(x, (top + 0.15) * 0.5, z, stand ? 0.018 : 0.029, top - 0.15, metal, F.metal);
  b.cyl(x, joint, z, stand ? 0.033 : 0.079, 0.078, ebony, F.metal);
  b.cyl(x, joint + 0.027, z, stand ? 0.034 : 0.08, 0.009, brass, F.metal);
  for (let i = 0; i < 3; i++) {
    const a = (i * tau) / 3 + (stand ? 0.61 : 0);
    const dx = Math.sin(a);
    const dz = Math.cos(a);
    const at = (f: number): XYZ => [
      x + dx * (0.04 + (r - 0.04) * f),
      joint * (1 - f) + 0.025 * f,
      z + dz * (0.04 + (r - 0.04) * f),
    ];
    b.rod(at(0), at(1), stand ? 0.012 : 0.024, metal);
    if (!stand) {
      for (const side of [-1, 1]) {
        const leg = (f: number): XYZ => {
          const q = at(f);
          return [q[0] + side * dz * 0.023, q[1], q[2] - side * dx * 0.023];
        };
        b.rod(leg(0), leg(0.612), 0.014, walnut, F.wood);
      }
      for (const f of [0.089, 0.537, 0.749]) b.rod(at(f), at(f + 0.034), f < 0.6 ? 0.041 : 0.029, brass);
    }
    b.rod(at(0.735), [x, joint * 0.423, z], 0.007, metal);
    b.rod(at(0.946), at(1), stand ? 0.02 : 0.032, ebony);
  }
}

function body(b: StudioBuild) {
  const { z, y } = studioCamera;
  tripod(b, 0, z, y - 0.121);
  b.cyl(0, 1.073, z, 0.077, 0.049, metal, F.metal);
  b.cyl(0, 1.076, z, 0.079, 0.013, brass, F.metal);
  b.box(0, 1.109, z, 0.327, 0.038, 0.358, walnut, F.wood);
  b.box(0, 1.122, z, 0.331, 0.008, 0.361, brass, F.metal);
  // Accordion bellows, mahogany dark slide and toothed brass rails.
  for (let i = 0; i < 14; i++) {
    const size = 0.152 + 0.049 * (1 - i / 14);
    b.box(0, y, z + (i - 7) * 0.0121, size * 1.16, size, 0.0128, i % 2 ? 0x431d1d : leather, F.cloth);
  }
  for (const s of [-1, 1]) {
    b.rod([s * 0.134, 1.138, z - 0.147], [s * 0.134, 1.138, z + 0.174], 0.011, brass);
    b.box(0, y + 0.008, z + s * 0.098, 0.292, 0.238, 0.041, walnut, F.wood);
    b.box(0, y + 0.009, z + s * 0.12, 0.253, 0.201, 0.008, leather, F.cloth);
    b.box(s * 0.149, y + 0.024, z + 0.093, 0.009, 0.199, 0.021, brass, F.metal);
    b.cyl(s * 0.16, y + 0.034, z + 0.092, 0.024, 0.023, brass, F.metal, 0, 0, half);
    b.box(s * 0.151, y + 0.014, z - 0.118, 0.012, 0.243, 0.059, metal, F.metal);
    for (let j = 0; j < 4; j++) {
      b.cyl(s * 0.137, y - 0.095 + j * 0.069, z + 0.121, 0.004, 0.008, brass, F.metal, 0, half);
    }
  }
  b.box(0, y, z - 0.13, 0.221, 0.176, 0.014, metal, F.metal);
  b.box(0, y, z - 0.138, 0.209, 0.164, 0.008, 0x6e8881, F.glass);
  b.cyl(0.098, 1.379, z + 0.092, 0.031, 0.021, brass, F.metal);
  b.cyl(0.098, 1.389, z + 0.092, 0.028, 0.005, ebony, F.metal);
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20;
    b.box(
      0.098 + Math.sin(a) * 0.022,
      1.392,
      z + 0.092 + Math.cos(a) * 0.022,
      0.0012,
      0.001,
      i % 5 ? 0.004 : 0.009,
      brass,
      F.metal,
      a,
    );
  }
  b.cyl(0.134, y, z + 0.124, 0.014, 0.014, brass, F.metal, 0, half);
  b.cyl(0, y, z + 0.182, 0.071, 0.121, ebony, F.metal, 0, half);
  for (let i = 0; i < 8; i++) {
    b.cyl(
      0,
      y,
      z + 0.134 + i * 0.016,
      i === 0 ? 0.085 : 0.076,
      i === 0 ? 0.014 : 0.008,
      i % 3 === 0 || i === 7 ? brass : metal,
      F.metal,
      0,
      half,
    );
  }
  b.cyl(0, y, z + 0.247, 0.071, 0.009, ebony, F.metal, 0, half);
  b.rim(0, y, z + 0.25, 0.117, 0.117, 0x968980);
  const mark = print(512, 86, (c, w, h) => {
    c.fillStyle = "#43312c";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#c49761";
    c.lineWidth = 5;
    c.strokeRect(6, 6, w - 12, h - 12);
    c.font = "bold 48px SimSun";
    c.textAlign = "center";
    c.fillStyle = "#f6cd88";
    c.fillText("光 记　·　6 × 7", w / 2, 61);
  });
  b.panel(mark, -0.024, 1.386, z + 0.098, 0.153, 0.0257, 0);
  b.box(-0.024, 1.386, z + 0.091, 0.16, 0.03, 0.011, metal, F.metal);
}

function seat(b: StudioBuild) {
  const { z, y } = studioSeat;
  for (let i = 0; i < 4; i++) {
    const a = (i + 0.5) * half;
    const x = Math.sin(a);
    const dz = Math.cos(a);
    b.rod([x * 0.157, 0.416, z + dz * 0.157], [x * 0.231, 0.021, z + dz * 0.231], 0.022, walnut, F.wood);
    b.ball(x * 0.231, 0.022, z + dz * 0.231, 0.056, 0.041, 0.056, brass, F.metal);
  }
  b.rim(0, 0.166, z, 0.422, 0.422, brass, F.metal, 0, half);
  b.cyl(0, 0.418, z, 0.239, 0.043, walnut, F.wood);
  b.cyl(0, 0.432, z, 0.242, 0.007, brass, F.metal);
  b.cyl(0, 0.453, z, 0.237, 0.038, 0x651c2d, F.cloth);
  b.ball(0, y - 0.021, z, 0.469, 0.045, 0.469, 0x8c2c34, F.cloth);
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24;
    b.ball(0.237 * Math.sin(a), 0.452, z + 0.237 * Math.cos(a), 0.011, 0.011, 0.011, brass, F.metal);
  }
  b.box(0, 0.008, z - 0.06, 2.894, 0.012, 2.997, 0x514039, F.cloth);
  const shade = print(384, 384, (c) => {
    function feather(u: number, v: number, w: number, h: number, a: number) {
      c.save();
      c.translate(u, v);
      c.scale(w, h);
      const gradient = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      gradient.addColorStop(0, "#08060a");
      gradient.addColorStop(0.314, "#08060abd");
      gradient.addColorStop(1, "#08060a00");
      c.globalAlpha = a;
      c.fillStyle = gradient;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    feather(192, 192, 116, 107, 0.38);
    for (const s of [-1, 1]) {
      feather(192 + 61 * s, 239, 102, 86, 0.39);
      for (const j of [-1, 1]) feather(192 + 38 * s, 192 + 38 * j, 18, 15, 0.84);
    }
  });
  const shadow = b.panel(shade, 0, 0.0158, z, 1.645, 1.645, 0, 0xffffff, -half);
  shadow.material.transparent = true;
  shadow.material.depthWrite = false;
  for (const s of [-1, 1]) {
    b.box(s * 1.417, 0.015, z - 0.06, 0.016, 0.002, 2.957, brass, F.cloth);
    b.box(0, 0.015, z - 0.06 + s * 1.478, 2.833, 0.002, 0.016, brass, F.cloth);
    b.box(s * 0.18, 0.015, z - 0.49, 0.09, 0.002, 0.023, 0xe7c380, F.cloth);
    b.box(s * 0.214, 0.015, z - 0.449, 0.023, 0.002, 0.106, 0xe7c380, F.cloth);
  }
}

function lamp(b: StudioBuild, s: number) {
  const x = s * 1.864;
  const z = 10.86;
  const y = s === 1 ? 1.947 : 1.721;
  tripod(b, x, z, y, true);
  const yaw = -0.84 * s;
  const pitch = s === 1 ? 0.371 : 0.177;
  const point = (u: number, v: number, d: number): XYZ => {
    const p = new T.Vector3(u, v, d).applyEuler(new T.Euler(pitch, yaw, 0, "YXZ"));
    return [p.x + x, p.y + y, p.z + z];
  };
  b.cyl(x, 1.29, z, 0.028, 0.109, metal, F.metal);
  b.cyl(x, 1.304, z, 0.029, 0.012, brass, F.metal);
  b.cyl(...point(0, 0, -0.119), 0.099, 0.322, metal, F.metal, yaw, pitch + half);
  b.cyl(...point(0, 0, -0.223), 0.104, 0.012, 0x852422, F.metal, yaw, pitch + half);
  b.cyl(...point(0, 0, 0.149), 0.427, 0.366, ebony, F.cloth, yaw, pitch - half, 0, true);
  b.cyl(...point(0, 0, 0.336), 0.429, 0.044, leather, F.cloth, yaw, pitch + half);
  b.cyl(...point(0, 0, 0.361), 0.407, 0.007, s > 0 ? 0xffebce : 0xc8e6ff, F.bulb, yaw, pitch + half);
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8;
    b.rod(
      point(0.24 * Math.cos(a), 0.24 * Math.sin(a), -0.034),
      point(0.429 * Math.cos(a), 0.429 * Math.sin(a), 0.342),
      0.005,
      metal,
    );
  }
  b.glow(...point(0, 0, 0.389), 1.45, 1.45, s > 0 ? 0xffebc2 : 0xcbf0ff, 0.359, true);
}

export function cameraRig(scene: T.Scene, printLayer: number) {
  const b = new StudioBuild(scene);
  const iris = cameraLens(scene);
  body(b);
  seat(b);
  for (const s of [-1, 1]) {
    lamp(b, s);
    b.cyl(s * 2.167, 1.398, 14.317, 0.025, 2.774, metal, F.metal);
    b.cyl(s * 2.167, 0.069, 14.317, 0.099, 0.136, metal, F.metal);
    b.cyl(s * 2.167, 2.671, 14.317, 0.039, 0.11, brass, F.metal);
  }
  b.cyl(0, 2.772, 14.321, 0.057, 4.369, 0x52757c, F.cloth, 0, 0, half);
  b.cyl(0, 0.052, 14.307, 0.037, 4.208, metal, F.metal, 0, 0, half);
  b.finish("影棚");
  const winding = new T.Mesh(
    new T.BoxGeometry(0.005, 0.004, 0.027),
    new T.MeshBasicMaterial({ color: 0xf6ce93 }),
  );
  winding.position.set(0.098, 1.395, 8.422);
  scene.add(winding);
  const release = shutterRelease(scene, printLayer);
  function show(time: number, stage: number, flash: number, tension: number, t: number) {
    b.show(time, stage, tension, flash);
    iris(t);
    winding.rotation.y = Math.min(1, t / 0.75) * tau;
  }
  return { show, release };
}

function shutterRelease(scene: T.Scene, printLayer: number) {
  const start = new T.Vector3(0.135, 1.239, 8.448);
  const wire = new T.CatmullRomCurve3([
    start,
    new T.Vector3(0.473, 0.757, 8.547),
    new T.Vector3(0.577, 0.126, 8.747),
    new T.Vector3(0.691, 0.025, 9.079),
    new T.Vector3(0.571, 0.025, 10.275),
    new T.Vector3(0.675, 0.025, 11.79),
    new T.Vector3(0.473, 0.025, 12.535),
    new T.Vector3(0.393, 0.149, 12.588),
  ]);
  const tube = new T.TubeGeometry(wire, 108, 0.006, 6);
  const vertex = tube.attributes.position;
  for (let i = 0; i < vertex.count; i++) {
    const mat = vertex.getZ(i) >= 11.032;
    vertex.setY(i, Math.max(mat ? 0.0156 : 0.0009, vertex.getY(i)));
  }
  const cable = new T.Mesh(tube, new T.MeshBasicMaterial({ color: 0x241c1f }));
  scene.add(cable);
  const handle = new T.Group();
  const metalPart = new T.MeshBasicMaterial({ color: 0xcead77 });
  const grip = new T.Mesh(
    new T.CylinderGeometry(0.014, 0.016, 0.089, 16),
    new T.MeshBasicMaterial({ color: 0x3c2520 }),
  );
  const button = new T.Mesh(new T.CylinderGeometry(0.017, 0.013, 0.018, 16), metalPart);
  const cap = new T.Mesh(
    new T.CylinderGeometry(0.012, 0.012, 0.013, 16),
    new T.MeshBasicMaterial({ color: 0xd94b3b }),
  );
  button.position.y = 0.049;
  handle.add(grip, button, cap);
  const length = 24;
  const sides = 7;
  const flexible = new T.TubeGeometry(
    new T.LineCurve3(new T.Vector3(), new T.Vector3(0, 1, 0)),
    length,
    0.0054,
    sides,
  );
  const tail = new T.Mesh(flexible, cable.material);
  tail.frustumCulled = false;
  handle.traverse((part) => part.layers.enable(printLayer));
  tail.layers.enable(printLayer);
  scene.add(handle, tail);
  const bob = new T.Vector3();
  const anchor = new T.Vector3(0.393, 0.149, 12.588);
  const curve = new T.CubicBezierCurve3(anchor, new T.Vector3(), new T.Vector3(), new T.Vector3());
  const tangent = new T.Vector3();
  const end = new T.Vector3();
  const lift = new T.Vector3();
  const bend = new T.Vector3();
  const axis = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), half);
  function lead() {
    // A live curve keeps the connection to the moving cable release taut.
    // Reuse the vertex buffer; the negative contains this exact curve.
    end.set(0, -0.042, 0).applyQuaternion(handle.quaternion).add(handle.position);
    curve.v3.copy(end);
    curve.v2.copy(end).add(lift.set(0, -0.248, 0.028).applyQuaternion(handle.quaternion));
    curve.v1.set(0.303, 0.283, Math.min(12.501, end.z - 0.045));
    const points = flexible.attributes.position;
    for (let j = 0; j <= length; j++) {
      curve.getPoint(j / length, bob);
      curve.getTangent(j / length, tangent);
      bend.set(1, 0, 0).cross(tangent).normalize();
      lift.crossVectors(tangent, bend);
      for (let i = 0; i <= sides; i++) {
        const a = (i * tau) / sides;
        const c = 0.0054 * Math.cos(a);
        const s = 0.0054 * Math.sin(a);
        points.setXYZ(
          j * (sides + 1) + i,
          bob.x + c * lift.x + s * bend.x,
          bob.y + c * lift.y + s * bend.y,
          bob.z + c * lift.z + s * bend.z,
        );
      }
    }
    points.needsUpdate = true;
  }
  let resting = false;
  return (lin: ReturnType<typeof cast>, t: number) => {
    const seated = lin.root.visible && t > 0.8;
    if (!seated && resting) return;
    resting = !seated;
    if (seated) {
      lin.palm.getWorldPosition(handle.position);
      lin.palm.getWorldQuaternion(handle.quaternion);
      handle.quaternion.multiply(axis);
    } else {
      handle.position.set(0.214, 0.503, studioSeat.z);
      handle.rotation.set(0.13, 0, 0.84);
    }
    lead();
    cap.position.y = 0.062 - 0.008 * Math.min(1, Math.max(0, (t - 4.55) / 0.22));
  };
}
