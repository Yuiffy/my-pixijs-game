import * as T from "three";
import { half, paint, pi } from "./art";
import { furnishing, type Furnishing } from "./reunionFurniture";
import { hand, prop } from "./dawnHands";
import { penumbra } from "./dawnLight";
import { ramp } from "./walker";
import type { Play } from "./play";

let stock: T.Texture;
function broth() {
  stock ??= paint(384, 384, (c, w, h) => {
    const rim = c.createRadialGradient(227, 126, 10, 192, 192, 196);
    rim.addColorStop(0, "#e9b467");
    rim.addColorStop(0.617, "#cb8746");
    rim.addColorStop(0.93, "#8d441a");
    rim.addColorStop(1, "#dcab6d");
    c.fillStyle = rim;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 403; i++) {
      const u = (i * 147.6553) % w;
      const v = 192 + 190 * Math.sin(i * 10.422);
      c.beginPath();
      c.fillStyle = i % 11 === 0 ? "#8a59245b" : "#ffd05194";
      c.arc(u, v, (i % 3) + 1.83 * Math.sin(i) ** 12 + 0.431, 0, pi * 2);
      c.fill();
      c.fillStyle = "#fff8dc8c";
      c.fillRect(u, v - 1.37, 1.8, 1.052);
    }
    for (let i = 0; i < 17; i++) {
      c.lineWidth = 0.982 + 2 * Math.cos(i) ** 2;
      c.strokeStyle = "#fff4c666";
      c.beginPath();
      c.arc(192, 192, 158 + i * 1.96, 0.21 + i * 0.966, 0.436 + i * 0.961);
      c.stroke();
    }
  });
  return new T.MeshBasicMaterial({ map: stock });
}

function dumpling(k: Furnishing, x: number, z: number, angle: number) {
  const point = (u: number, v: number) => [
    x + u * Math.cos(angle) + v * Math.sin(angle),
    z + v * Math.cos(angle) - u * Math.sin(angle),
  ];
  k.shape(x, -0.002, z, 0.065, 0.034, 0.039, 0xfae5b2, angle, 0, 0.18, 18);
  // Pinch the ridge with overlapping pleats. A little bit of dough remains
  // below the line of the broth on every piece.
  for (let i = 0; i < 8; i++) {
    const a = i * 0.371 + 0.24;
    const [u, v] = point(0.032 * Math.cos(a), -0.005 + 0.0089 * Math.sin(a));
    k.shape(u, 0.013 * Math.sin(a), v, 0.015, 0.024, 0.012, 0xf5d59d, angle + 0.23, 0.33, a - 1.32, 8);
  }
}
function springOnion(k: Furnishing, x: number, y: number, z: number, i: number) {
  k.circlet(x, y, z, 0.006, 0.0022, i % 3 ? 0x598534 : 0x8eaa36, half + 0.51 * Math.sin(i), i, 10);
  k.circlet(x, y + 0.0018, z, 0.0059, 0.001, 0xbcc868, half + 0.51 * Math.sin(i), i, 10);
}
export function hotBowl(parent: T.Group, x: number, y: number, z: number, i: number) {
  const soup = new T.Group();
  soup.position.set(x, y, z);
  parent.add(soup);
  const circle = new T.Mesh(new T.CircleGeometry(0.114, 56), broth());
  circle.rotation.x = -half;
  soup.add(circle);
  const k = furnishing(1.72);
  const fresh = furnishing(1.46);
  for (let j = 0; j < 4; j++) {
    const a = j * 1.58 + i * 2.38 + 0.543;
    dumpling(k, Math.sin(a) * 0.066, Math.cos(a) * 0.066, a + Math.sin(i + j) * 0.34);
  }
  for (let j = 0; j < 19; j++) {
    const d = 0.052 + 0.048 * Math.sin(j * 1.96 + i);
    springOnion(fresh, Math.sin(j * 2.69) * d, 0.002 + Math.sin(j) * 0.0015, Math.cos(j * 2.69) * d, j);
  }
  const onion = prop(fresh);
  soup.add(prop(k), onion);
  const shadow = penumbra(parent, 0.301, 0.314, 0.54);
  shadow.ground.position.set(x, y - 0.108, z - 0.013);
  return (plain: boolean) => {
    onion.visible = !plain;
  };
}
function slice(k: Furnishing, x: number, y: number, z: number, a: number) {
  const phase = x * 7.9 + z * 32;
  const long = 0.043 + 0.004 * Math.sin(phase);
  const thick = 0.021 + 0.0016 * Math.sin(phase * 4);
  const p = (u: number, v: number) => [
    x + u * Math.cos(a) + v * Math.sin(a),
    z + v * Math.cos(a) - u * Math.sin(a),
  ];
  const curved = (v: number, f: number) => Math.sign(v) * Math.abs(v) ** f;
  for (const top of [false, true]) {
    const shell = new T.SphereGeometry(1, 24, 16);
    const pos = shell.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = curved(pos.getX(i), 0.62);
      const v = curved(pos.getZ(i), 0.47);
      const grain = 0.00112 * Math.cos(phase + u * 12 + v * 6);
      const slope = -0.008 * u * u + grain + 0.003 * Math.sin(phase) * u;
      const h = slope + (top ? 0.018 + 0.0068 * pos.getY(i) : 0.019 * curved(pos.getY(i), 0.618));
      const width = (1 - 0.16 * u - 0.091 * u ** 2) * thick;
      pos.setXYZ(i, u * long, h, v * (width + grain) + 0.0046 * Math.cos(u * 2.96 + phase));
    }
    shell.computeVertexNormals();
    shell.rotateY(a).translate(x, y, z);
    k.add(shell, top ? 0xe29c47 : 0xe7c4a8, top ? 0.15 : 0.021);
    const tint = shell.attributes.color;
    for (let i = 0; i < tint.count; i++) {
      const m = 0.918 + 0.123 * Math.cos(i * 13.763);
      tint.setXYZ(i, tint.getX(i) * m, tint.getY(i) * m, tint.getZ(i) * m);
    }
  }
  for (let j = 0; j < 27; j++) {
    const d = 0.036 * Math.cos(j * 2.462 + phase);
    const [u, v] = p(d, 0.014 * Math.sin(j * 12.73));
    const h = y + 0.0235 - 0.009 * (d / long) ** 2;
    k.shape(u, h, v, 0.003, 0.002, 0.003, j % 4 ? 0xd49a4c : 0xffdf9b, a, 0, 0, 6);
  }
  const [u, v] = p(-0.039, -0.005);
  k.shape(u, y - 0.007, v, 0.007, 0.012, 0.014, 0xd1906e, a, 0, 0.14, 11);
}
// The five mandarins catch the light as the camera lowers to the hands.
function citrus(table: T.Group) {
  const bowl = new T.Group();
  table.add(bowl);
  bowl.position.set(0.518, 0, 0.263);
  const k = furnishing(1.42);
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * pi) / 5;
    const x = 0.106 * Math.cos(a);
    const z = 0.106 * Math.sin(a);
    const r = 0.061 + 0.0032 * Math.sin(i * 848);
    const h = 0.021 + 0.892 * r;
    const orange = new T.SphereGeometry(1, 44, 32);
    const p = orange.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const m = p.getY(j);
      const u = p.getX(j);
      const v = p.getZ(j);
      const ridges = Math.cos(9 * Math.atan2(u, v) + i);
      const width = (1 + 0.017 * ridges * m * m) * r;
      const cap = (0.011 + 0.0019 * ridges * (1 - m ** 16)) * Math.max(0, m) ** 31;
      p.setXYZ(j, x + width * u, h + 0.896 * m * r - cap, z + width * v);
    }
    orange.computeVertexNormals();
    k.add(orange, [0xf08023, 0xf3a224, 0xe88716, 0xe0690f, 0xe99814][i], 0.14);
    const { color } = orange.attributes;
    for (let j = 0; j < color.count; j++) {
      const pore = 0.966 + 0.089 * Math.sin(37.141 * j + i) + 0.077 * Math.cos(48.584 * j);
      color.setXYZ(j, color.getX(j) * pore, color.getY(j) * pore, color.getZ(j) * pore);
    }
    const tip = h + r * 0.834;
    k.disk(x, tip, z, 0.004, 0.023, 0x5b652c, 8);
    const yaw = a + 1.44 * Math.sin(2 * a);
    const leaf = new T.SphereGeometry(0.5, 18, 14);
    const points = leaf.attributes.position;
    for (let n = 0; n < points.count; n++) {
      const u = points.getX(n) + 0.5;
      points.setXYZ(
        n,
        0.079 * u,
        0.005 * points.getY(n) + 0.061 * u * (0.759 - u),
        0.072 * points.getZ(n) * Math.sin(pi * u) * (1.1 - u),
      );
    }
    leaf.rotateY(yaw).translate(x, tip + 0.006, z);
    leaf.computeVertexNormals();
    k.add(leaf, i % 2 ? 0x4c7b2d : 0x607329, 0.037);
    const dx = 0.076 * Math.cos(yaw);
    const dz = -0.076 * Math.sin(yaw);
    k.filament(
      [
        [x, tip + 0.009, z],
        [x + dx * 0.424, tip + 0.017, z + dz * 0.424],
        [x + dx, tip - 0.007, z + dz],
      ],
      0.00081,
      0x8c8c48,
      9,
    );
    const contact = penumbra(bowl, 0.161, 0.157, 0.85);
    contact.ground.position.set(x, 0.021, z);
  }
  bowl.add(prop(k));
}

function platter() {
  const k = furnishing(1.24);
  for (let i = 0; i < 3; i++) {
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.043 + i * 0.008;
      const z = (i - 1) * (0.083 - j * j * 0.0022);
      if (i === 2 && j === 1) continue;
      const bank = 0.006 * Math.sin(3 * j + 1.5 * i);
      slice(k, x, 0.044 + bank + (1 - Math.abs(i - 1)) * 0.013, z, -1.494 + 0.14 * (j + i - 1));
    }
  }
  // A spray of coriander and fine slivers of ginger, off to one side.
  for (let i = 0; i < 17; i++) {
    const a = 1.91 * i;
    const x = 0.088 * Math.sin(a);
    const z = 0.047 * Math.cos(a);
    const h = 0.081 + Math.sin(i * 1.63) * 0.006;
    if (i % 2) springOnion(k, x, h, z, i);
    else k.filament(
        [
          [x, h, z],
          [x + 0.023, h + 0.018, z - 0.017],
          [x + 0.044, h, z + 0.013],
        ],
        0.0016,
        0xf9d28e,
        10,
      );
    if (i % 3) continue;
    k.filament(
      [
        [0, 0.084, 0],
        [x * 0.39, 0.097, z * 0.68],
        [x, 0.101, z],
      ],
      0.0016,
      0x78913b,
    );
    for (let j = -2; j <= 2; j++) {
      const ang = a + j * 0.539;
      k.shape(
        x + Math.sin(ang) * 0.016,
        0.102 + 0.003 * Math.cos(ang),
        z + Math.cos(ang) * 0.016,
        0.014,
        0.0038,
        0.029,
        j % 2 ? 0x5d8836 : 0x76a13e,
        ang,
        0.33,
        0.21,
      );
    }
  }
  return prop(k);
}

// The two sticks meet the same piece that leaves the platter. It remains
// in the bowl on the final frame, including when the player skips the cut.
export function serve(parent: T.Group, x: number, y: number, z: number) {
  const table = new T.Group();
  parent.add(table);
  table.position.set(x, y, z);
  table.add(platter());
  citrus(table);
  const server = new T.Group();
  table.add(server);
  const k = furnishing(1.39);
  slice(k, 0, 0, 0, 0);
  const bite = prop(k);
  table.add(bite);
  const thanks = hand("thanks");
  const shade = penumbra(table, 0.206, 0.209);
  const knuckles = penumbra(table, 0.068, 0.054);
  table.add(thanks);
  const grip = hand("serve");
  grip.position.set(-0.089, 0.113, 0.012);
  grip.rotation.z = -0.373;
  server.add(grip);
  const chopsticks = [-1, 1].map((s) => {
    const stick = furnishing(1.56);
    const wood = new T.CylinderGeometry(0.006, 0.003, 0.304, 16);
    stick.add(wood.translate(0, 0.152, 0), 0xba753d, 0.077);
    for (const h of [0.238, 0.25, 0.287]) stick.disk(0, h, 0, 0.0067, 0.008, 0xc7934c);
    stick.disk(0, 0.269, 0, 0.0065, 0.03, 0x84281d);
    const shaft = prop(stick);
    server.add(shaft);
    return (wide: number) => {
      shaft.position.z = s * (0.022 + 0.026 * wide);
      shaft.rotation.set(-s * (0.036 + wide * 0.124), 0, 0.701);
    };
  });
  const ripple = new T.Mesh(
    new T.RingGeometry(0.93, 1, 48),
    new T.MeshBasicMaterial({
      color: 0xffdc9a,
      transparent: true,
      depthWrite: false,
    }),
  );
  ripple.rotation.x = -half;
  ripple.position.set(0.048, 0.115, 0.472);
  table.add(ripple);
  return (p: Play) => {
    const t = p.echoes.meal.filmTime;
    const bend = ramp((t - 3.75) / 1.166);
    const lift = ramp((t - 5.113) / 0.963);
    const offer = ramp((t - 5.96) / 1.666);
    const sink = ramp((t - 7.522) / 0.867);
    const release = ramp((t - 8.329) / 0.334);
    const exit = ramp((t - 8.727) / 1.08);
    const angle = -1.41 + 0.735 * offer;
    const high = 0.045 + lift * 0.185 - 0.117 * sink;
    bite.position.set(0.061 - 0.012 * offer, high, 0.088 + 0.383 * offer);
    bite.rotation.set(0.03 + 0.087 * sink, angle, 0.119 * Math.sin(pi * lift) - 0.131 * sink);
    server.visible = t > 3.71 && exit < 1;
    server.position.copy(bite.position);
    server.position.y += (1 - bend) * 0.179 + exit * 0.204;
    server.position.x -= (1 - bend) * 0.243 + exit * 0.327;
    server.position.z -= (1 - bend) * 0.128 + exit * 0.441;
    server.rotation.y = angle;
    const spread = 1 - ramp((t - 4.88) / 0.244) + release;
    chopsticks.forEach((pinch) => pinch(spread));
    // Echo Lin's two taps at the noodle shop, on the same interval. A
    // clear third beat passes without an answer from the empty place.
    const knock = ramp(1 - 6.8 * Math.min(Math.abs(t - 10.58), Math.abs(t - 10.89)));
    const away = 1 - ramp((t - 9.92) / 0.525) + ramp((t - 11.196) / 0.46);
    const rise = 0.023 * (1 - knock);
    thanks.visible = away < 1;
    thanks.position.set(0.278 + 0.091 * away, 0.002 + 0.147 * away + rise, 0.444 + 0.25 * away);
    thanks.rotation.set(-0.044 * away, 1.954 + 0.101 * away, 0.138 * (1 - knock - away), "YXZ");
    shade.ground.position.set(thanks.position.x + 0.015, 0.004, thanks.position.z + 0.08);
    shade.shade.opacity = 0.389 * (1 - away);
    knuckles.ground.position.set(thanks.position.x - 0.008, 0.0042, thanks.position.z + 0.015);
    knuckles.shade.opacity = (0.3 + 0.389 * knock) * (1 - away);
    const pulse = ramp((t - 8.24) / 0.789);
    ripple.visible = pulse > 0 && pulse < 1;
    ripple.scale.setScalar(0.031 + 0.075 * pulse);
    ripple.material.opacity = 0.69 * Math.sin(pi * pulse);
  };
}
