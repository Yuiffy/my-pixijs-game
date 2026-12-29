import { cast } from "./cast";
import { dist, clamp, decoys, dryer, doors, gates, ground, lamps, memories } from "./plan";
import { angleDelta, facing } from "./walker";
import * as T from "three";
import {
  box,
  bright,
  glow,
  half,
  joinTrim,
  label,
  pi,
  piece,
  realtime,
  scene,
  tube,
} from "./art";
import { mementos } from "./memoryLight";
import { keepsake } from "./keepsake";
import type { Play } from "./play";

const black = bright(0x11191c);
const steel = bright(0x516460);
function guardian() {
  const figure = cast("watcher");
  scene.add(figure.root);
  return (p:Play) => {
    const h = p.hunter;
    const distance = dist(p, h);
    figure.root.visible = h.present(p.region) && distance < 32;
    if (!figure.root.visible) {
      realtime[5].w = 0;
      return;
    }
    const chase = h.state === "pursue";
    const y = ground(h.z);
    figure.root.position.set(h.x, y, h.z);
    figure.root.rotation.y = h.yaw;
    const attention = h.listening;
    const scan = chase ? angleDelta(facing(h, p) - h.yaw) : h.state === "search" ? Math.sin(p.clock * 2.9) : 0.12;
    const turn = dist(h, h.target) > 0.24 ? angleDelta(facing(h, h.target) - h.yaw) : 0;
    figure.update({
      time: p.clock,
distance,
stride: h.stride,
walk: h.motion,
      attack: chase ? 1 : 0.18,
      listen: attention,
      targetYaw: scan + (turn - scan) * attention,
      targetPitch: Math.atan2(y + 1.72 - p.y, distance) * (1 - attention) + 0.41 * attention,
      reach: clamp(1 - distance / 3) * (1 - attention),
      alarm: chase ? 1 : 0.24,
      warm: -0.25,
      light: 0.77,
    });
    realtime[5].set(h.x, y + 1.65, h.z, chase ? 6 : 2.36);
  }
}
export function actors() {
  const watch = guardian();
  const alarms = decoys.map((d, i) => {
    const y = ground(d.z) + d.height;
    const pos =
      d === dryer ? d.z : d.z + (i === 0 ? 0.016 : i === 1 ? -0.016 : i % 2 === 0 ? 0.35 : -0.35);
    const lamp = piece(
      scene,
      bright(0xb6e8f9),
      d.x,
      y,
      pos,
      0.048,
      0.051,
      0.061,
    );
    const light = glow(d.x, y, pos, 0x66d6ec, 0.66, 0.47);
    return { lamp, light };
  });
  const doors3d = doors.map((d, i) => {
    const a = new T.Group();
    scene.add(a);
    const w = d.width;
    const y = ground(d.z);
    a.position.set(d.x, y, d.z);
    for (const s of [-1, 1]) {
      box(
        d.x + s * (w / 2 + 0.026),
        y + 1.13,
        d.z,
        0.097,
        2.26,
        0.224,
        0x303b3d,
      );
      piece(a, steel, s * w * 0.26, 1.13, s * 0.037, 0.39 * w, 2.03, 0.03);
      piece(a, black, s * w * 0.28, 1.05, s * 0.075, 0.098, 0.23, 0.035);
      piece(
        a,
        bright(0xd6c1a0),
        s * (w * 0.28 - 0.08),
        1.059,
        s * 0.11,
        0.21,
        0.032,
        0.044,
      );
      label(
        0,
        1.66,
        s * 0.078,
        0.55,
        0.211,
        s === 1 ? 0 : pi,
        i === 3 ? "１８０４" : i ? "推　拉" : "２０３",
        "",
        "#163234",
        "#d5d6b5",
        0,
        a,
      );
      for (let j = 0; j < 7; j++) piece(
          a,
          black,
          (j - 3) * w * 0.134,
          1.25,
          s * 0.061,
          0.027,
          1.85,
          0.032,
        );
    }
    piece(a, bright(i ? 0x3a5254 : 0x424440), 0, 1.13, 0, w, 2.26, 0.09);
    box(d.x, y + 2.26, d.z, w + 0.1, 0.085, 0.211, 0x263334);
    joinTrim(a);
    return a;
  });
  const gates3d = gates.map((g, i) => {
    const y = ground(g.z);
    const w = g.width;
    const door = new T.Group();
    scene.add(door);
    door.position.set(g.x, y, g.z);
    for (let j = 0; j < 18; j++) piece(
        door,
        steel,
        -w / 2 + ((j + 0.5) * w) / 18,
        1.16,
        0,
        0.055,
        2.32,
        0.085,
      );
    for (const height of [0.12, 1.19, 2.28]) piece(door, black, 0, height, 0, w, 0.095, 0.09);
    joinTrim(door);
    const lock = label(
      0,
      1.33,
      -0.068,
      2.29,
      0.63,
      pi,
      i === 2 ? "双 人 同 行" : i ? "三 灯 同 亮" : "双 灯 同 亮",
      i === 2 ? "两人分别站上脚印" : "声 控 联 动 闸",
      "#4e251e",
      "#f6ddac",
      0,
      door,
    );
    box(g.x, y + 2.67, g.z, w, 0.68, 0.28, 0x214242);
    label(
      g.x,
      y + 2.72,
      g.z - 0.156,
      w * 0.68,
      0.33,
      pi,
      i === 2 ? "末班车　↓" : i ? "地 铁　↓" : "楼 梯　↓",
      "",
      "#094441",
      "#b3ffcb",
    );
    const pair = i === 0 ? label(0, 1.33, -0.068, 2.29, 0.63, pi, "下 楼 通 道", "请结伴通行", "#174438", "#c4edca", 0, door) : null;
    const keys: T.Object3D[] = [];
    const bulbs = lamps
      .filter((l) => l.group === i)
      .map((l, k, arr) => {
        const x = (k - (arr.length - 1) * 0.5) * 0.61;
        keys.push(label(
          x + 0.177,
          y + 2.445,
          g.z - 0.161,
          0.18,
          0.16,
          pi,
          l.name,
          "",
          "#202b2b",
        ));
        return piece(
          scene,
          bright(0xff4226),
          x,
          y + 2.45,
          g.z - 0.165,
          0.139,
          0.139,
          0.055,
          1,
        );
      });
    return { door, bulbs, lock, pair, keys };
  });
  const lights = lamps.map((l, i) => {
    const start = scene.children.length;
    const y = ground(l.z);
    const side = i < 4;
    const s = Math.sign(l.x);
    const { x } = l;
    const z = l.z + (side ? 0 : -0.17);
    if (side) {
      box(x, y + 1.42, z, 0.23, 1.14, 0.81, 0x2a302b);
      label(
        x - s * 0.13,
        y + 1.81,
        z,
        0.59,
        0.29,
        -s * half,
        `${l.name} · 声控`,
        "",
        "#533713",
        "#f5df9d",
      );
      for (const k of [-1, 1]) tube(
          x,
          y + 1.97,
          z + k * 0.25,
          x,
          y + 3,
          z + k * 0.25,
          0.024,
          0x262f32,
        );
    } else {
      box(x, y + 1.42, z, 0.9, 1.14, 0.22, 0x2a302b);
      label(
        x,
        y + 1.81,
        z - 0.125,
        0.64,
        0.29,
        pi,
        `${l.name} · 声控`,
        "",
        "#533713",
        "#f5df9d",
      );
      tube(x, y + 1.97, z, x, y + 2.72, z, 0.024, 0x262f32);
    }
    const m = bright(0xffb637).clone();
    const px = x - (side ? 0.15 * s : 0);
    const pz = z - (side ? 0 : 0.156);
    piece(scene, m, px, y + 1.348, pz, 0.452, 0.452, 0.452, 1);
    const glowBall = glow(px, y + 1.36, pz, 0xffd259, 1.67, 1.71);
    const bars = Array.from({ length: 7 }, (_, j) => piece(
        scene,
        m,
        side ? px : x + (j - 3) * 0.092,
        y + 0.99,
        side ? z + (j - 3) * 0.08 : pz,
        side ? 0.029 : 0.067,
        0.095,
        side ? 0.055 : 0.024,
      ),);
    const cage = piece(
      scene,
      black,
      px,
      y + 2.37,
      pz,
      side ? 0.18 : 1.16,
      0.4,
      side ? 1.16 : 0.18,
    );
    piece(
      scene,
      m,
      cage.position.x - (side ? 0.11 * s : 0),
      y + 2.37,
      pz - (side ? 0 : 0.11),
      side ? 0.058 : 1.06,
      0.19,
      side ? 1.06 : 0.058,
    );
    const display = new T.Group();
    for (const item of scene.children.slice(start))display.add(item);
    scene.add(display);
    return { m, glowBall, bars, display };
  });
  const items = memories.map((item, i) => {
    const group = keepsake(i);
    scene.add(group);
    group.position.set(item.x, mementos[i].y, item.z);
    group.rotation.y = mementos[i].yaw;
    const dot = glow(
      item.x,
      group.position.y + 0.17,
      item.z,
      0xffcd71,
      0.68,
      0.68,
    );
    return { group, dot };
  });
  return (p:Play) => {
    watch(p);
    alarms.forEach(({ lamp, light }, i) => {
      const active = p.decoys[i].remaining > 0;
      lamp.material = bright(active ? 0xff5a2a : 0x63e6f8);
      light.material.color.copy(bright(active ? 0xff5a2a : 0x63e6f8).color);
      light.material.opacity = active
        ? 0.75 + 0.22 * Math.cos(p.clock * 11)
        : 0.22 + 0.12 * Math.sin(p.clock * 2);
      light.scale.setScalar(active ? 1.9 : 0.59);
    });
    doors.forEach((d, i) => {
      doors3d[i].position.x = d.x - d.progress * d.width;
    });
    gates.forEach((g, i) => {
      const { door, bulbs, lock, pair, keys } = gates3d[i];
      if (pair) pair.visible = p.pair;
      lock.visible = i === 2 || !p.pair;
      keys.forEach((k) => { k.visible = !p.pair });
      bulbs.forEach((k) => { k.visible = !p.pair });
      door.position.y = ground(g.z) + 2.5 * g.progress;
      door.visible = g.progress < 1;
      lamps
        .filter((l) => l.group === i)
        .forEach((l, k) => {
          bulbs[k].material = bright(
            l.time > 0 || g.open ? 0x64ffbd : 0xff4525,
          );
        });
    });
    lights.forEach(({ m, glowBall, bars, display }, i) => {
      display.visible = !p.pair;
      if (p.pair) { realtime[i].w = 0; return }
      const l = lamps[i];
      const done = gates[l.group].open;
      const power = done ? 1 : clamp(l.time / l.max);
      m.color.setHex(done ? 0x69ffc2 : power ? 0xfffcca : 0xffa538);
      glowBall.material.color.copy(m.color);
      glowBall.material.opacity = power
        ? 0.58
        : 0.29 + Math.sin(p.clock * 3) * 0.13;
      bars.forEach((bar, j) => {
        bar.visible = j < 7 * power;
      });
      realtime[i].set(l.x * 0.985, ground(l.z) + 1.64, l.z, power ? 7 : 0.97);
    });
    items.forEach(({ group, dot }, i) => {
      group.visible = !p.items.has(i);
      dot.visible = group.visible;
      dot.material.opacity = 0.47 + Math.sin(p.clock * 3) * 0.28;
    });
  };
}
export function projectiles() {
  // All dots use one material. Upload their transforms once per visible
  // throw rather than submitting each tiny sphere to the driver separately.
  const dots = 15;
  const preview = new T.InstancedMesh(new T.SphereGeometry(0.5, 8, 5), bright(0xf1d5a3), dots);
  preview.name = "硬币轨迹";
  preview.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // Always ahead of this camera, but moves between rooms. A cached
  // world bounding sphere from the first throw would hide later throws.
  preview.frustumCulled = false;
  preview.visible = false;
  const dot = new T.Matrix4();
  scene.add(preview);
  const impact = new T.Mesh(
    new T.RingGeometry(0.26, 0.3, 32),
    new T.MeshBasicMaterial({
      color: 0xffce78,
      side: T.DoubleSide,
      depthWrite: false,
      transparent: true,
      opacity: 0.8,
    }),
  );
  impact.rotation.x = -half;
  scene.add(impact);
  const flying = Array.from({ length: 3 }, () => piece(scene, bright(0xffdc87), 0, 0, 0, 0.101, 0.023, 0.101, 2),);
  const waves = Array.from({ length: 8 }, () => {
    const mesh = new T.Mesh(
      new T.RingGeometry(0.976, 1, 56),
      new T.MeshBasicMaterial({
        color: 0xf7d286,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    mesh.rotation.x = -half;
    scene.add(mesh);
    return mesh;
  });
  return (p: Play) => {
    const hit = p.showCoinArc ? p.aim() : null;
    // At arm's length the first dots would pass through the camera.
    // Leave the ring on the floor, and limit the dots' apparent width.
    const range = hit ? dist(p, hit.b) : 0;
    preview.visible = !!hit && !hit.pane && range >= 0.85;
    if (hit && preview.visible) {
      const y = p.y - 0.25;
      for (let i = 0; i < dots; i++) {
        const k = (i + 1) / dots;
        const size = i === dots - 1 ? Math.min(0.092, range * 0.03) : Math.min(0.014 + 0.026 * k, range * k * 0.017);
        dot.makeScale(size, size, size).setPosition(
          p.x + (hit.b.x - p.x) * k,
          y + (hit.y - y) * k + 0.45 * Math.sin(k * pi),
          p.z + (hit.b.z - p.z) * k,
        );
        preview.setMatrixAt(i, dot);
      }
      preview.instanceMatrix.needsUpdate = true;
    }
    impact.visible = !!hit;
    if (hit?.pane) {
      // A short ring on the actual pane, instead of a trail straight
      // across the approaching face and a landing circle on the floor.
      impact.rotation.set(0, hit.pane.axis === "x" ? half : 0, 0);
      impact.position.set(hit.b.x, hit.y, hit.b.z);
      impact.scale.setScalar(clamp(range * 0.108, 0.06, 0.47));
    } else if (hit) {
      impact.rotation.set(-half, 0, 0);
      impact.position.set(hit.b.x, ground(hit.b.z, hit.b.x) + 0.051, hit.b.z);
      impact.scale.setScalar(clamp(range / 2, 0.32, 1));
    }

    flying.forEach((o, i) => {
      const b = p.shots[i];
      o.visible = !!b;
      if (!b) return;
      const k = b.t / b.duration;
      const { y } = b;
      o.position.set(b.x, y + (b.end - y) * k + 0.45 * Math.sin(k * pi), b.z);
      o.rotation.z = p.clock * 27;
    });
    waves.forEach((o, i) => {
      const r = p.rings[i];
      o.visible = !!r && (p.story.city || r.type === "coin");
      if (!r) return;
      o.position.set(r.x, ground(r.z, r.x) + 0.026, r.z);
      o.scale.setScalar(r.age * r.size * 1.18);
      o.material.opacity =
        (1 - r.age / 0.86) * (r.type === "run" ? 0.29 : 0.84);
    });
  };
}
