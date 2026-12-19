import * as T from "three";
import {
  box,
  bright,
  glow,
  half,
  label,
  pi,
  piece,
  pool,
  scene,
  tube,
} from "./art";
import { bells, clamp, dist, exits, panels, prices, shifts } from "./plan";
import { delay } from "./echoes";
import type { Play } from "./play";

const y = -7.2;
const ink = [
  0xffb160, 0x56e6ef, 0xff7365, 0x85ebf0, 0xffb657, 0xff7047, 0x84dfe0,
  0xf7bc65,
];
function copy(i: number) {
  const g = new T.Group();
  scene.add(g);
  const fill = new T.MeshBasicMaterial({
    color: i ? 0xffcb81 : 0x79ffed,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const edge = new T.MeshBasicMaterial({
    color: fill.color,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    wireframe: true,
  });
  piece(g, fill, 0, 1.29, 0, 0.49, 0.748, 0.282, 1);
  piece(g, fill, 0, 1.809, 0.037, 0.329, 0.451, 0.336, 1);
  piece(g, edge, 0, 1.69, 0.037, 0.301, 0.124, 0.27, 2);
  piece(g, fill, 0, 1.38, -0.18, 0.398, 0.554, 0.198);
  const legs = [-1, 1].map((s) => {
    const hip = new T.Group();
    hip.position.set(s * 0.117, 0.959, 0);
    const shoulder = new T.Group();
    shoulder.position.set(s * 0.272, 1.53, 0);
    g.add(hip, shoulder);
    piece(hip, fill, 0, -0.47, 0, 0.156, 0.939, 0.159, 2);
    piece(hip, fill, 0, -0.902, 0.063, 0.156, 0.111, 0.277);
    piece(shoulder, fill, 0, -0.36, 0, 0.115, 0.771, 0.123, 2);
    return { hip, shoulder, s };
  });
  const name = label(
    0,
    2.19,
    0,
    0.83,
    0.224,
    0,
    i ? "−12 s" : "−6 s",
    "",
    "#183235",
    i ? "#ffce80" : "#9fffea",
    0,
    g,
  );
  return (p: Play) => {
    const pose = p.echoes.copies[i];
    g.visible = !!pose && dist(pose, p) > 0.6;
    if (!g.visible) return;
    g.position.set(pose.x, y + 0.03, pose.z);
    g.rotation.y = pose.yaw;
    name.rotation.y = p.yaw + pi - pose.yaw;
    g.scale.y = pose.low ? 0.61 : 1;
    const step = Math.sin(pose.step * 2.79);
    for (const { hip, shoulder, s } of legs) {
      hip.rotation.x = s * step * 0.47;
      shoulder.rotation.x = -s * step * 0.4;
    }
  };
}
export function mechanisms() {
  const ghosts = [copy(0), copy(1)];
  const sliding = panels.map((p, i) => {
    const group = new T.Group();
    const width = p.phase >= 5 ? 2.6 : 3.24;
    scene.add(group);
    group.position.set(p.x, y, p.z);
    group.rotation.y = p.across ? half : 0;
    const hex = ink[p.phase];
    const frame = new T.Group();
    frame.position.copy(group.position);
    frame.rotation.copy(group.rotation);
    scene.add(frame);
    const paint = bright(hex);
    const name = [
      ...prices.map((v) => `${v} 万`),
      "下 班",
      "开 席",
      "认 购",
      "续 租",
      "回 家",
    ][p.phase];
    for (const s of [-1, 1]) {
      piece(frame, paint, s * (width / 2 - 0.035), 1.42, 0, 0.051, 2.84, 0.27);
      piece(
        group,
        bright(0x352921),
        s * width * 0.25,
        1.3,
        0,
        width * 0.498,
        2.6,
        0.192,
      );
      label(
        0,
        2.72,
        s * 0.148,
        width * 0.82,
        0.328,
        s < 0 ? pi : 0,
        name,
        "",
        "#191c20",
        `#${hex.toString(16)}`,
        0,
        frame,
      );
      for (let k = 0; k < 11; k++) piece(
          group,
          bright(0x4c3830),
          width * (k - 5) * 0.089,
          1.38,
          s * 0.11,
          0.056,
          2.45,
          0.047,
        );
      label(
        0,
        1.39,
        0.139 * s,
        width * 0.64,
        0.57,
        s < 0 ? pi : 0,
        name,
        p.phase >= 5
          ? "硬币叩门　·　十秒"
          : p.phase < 3
            ? "云 岸 里"
            : "考勤联动",
        "#302526",
        `#${hex.toString(16)}`,
        0,
        group,
      );
    }
    piece(frame, bright(0x1b1a1a), 0, 2.736, 0, width, 0.531, 0.274);
    piece(frame, paint, 0, 0.025, 0, width, 0.036, 0.176);
    if (i < 5) pool(p.x, y + 1.38, p.z, hex, 1.68, 3);
    return group;
  });
  const signs = bells.map((b, i) => {
    const a = i === 0 ? pi : i === 1 ? half : i === 2 ? -half : pi;
    const group = new T.Group();
    group.position.set(b.x, y, b.z);
    group.rotation.y = a;
    scene.add(group);
    const arm = new T.Group();
    group.add(arm);
    arm.position.set(0, 1.92, 0);
    piece(group, bright(0x262221), 0, 1.33, -0.245, 1.6, 2.54, 0.216);
    piece(arm, bright(0xd89b49), 0, -0.32, 0, 0.36, 0.29, 0.36, 1);
    piece(arm, bright(0x906128), 0, -0.411, 0, 0.448, 0.071, 0.448, 2);
    piece(arm, bright(0xffe497), 0, -0.505, 0, 0.112, 0.13, 0.112, 1);
    piece(arm, bright(0xffcd86), 0, -0.139, 0, 0.038, 0.309, 0.038, 2);
    label(
      0,
      2.21,
      -0.12,
      1.45,
      0.44,
      0,
      i === 3 ? "148 万" : "178 ⇄ 162",
      "敲铃换户型",
      "#3e2417",
      "#f6d187",
      0,
      group,
    );
    const values = prices.map((v, k) => label(
        0,
        1.01,
        -0.117,
        1.37,
        0.43,
        0,
        `${v} 万`,
        "当前挂牌",
        "#251f1c",
        `#${ink[k].toString(16)}`,
        0,
        group,
      ),);
    const dot = glow(
      b.x + Math.sin(a) * 0.19,
      y + 1.56,
      b.z + Math.cos(a) * 0.19,
      0xffb347,
      1.28,
      1.21,
      0.56,
    );
    pool(b.x, y + 1.7, b.z, 0xffab49, 3);
    return { values, arm, dot };
  });
  const pads = shifts.map((row, k) => row.map((p, i) => {
      const light = bright(0xedad66).clone();
      box(p.x, y + 0.023, p.z, 2.81, 0.046, 2.81, 0x211916, 1);
      for (const s of [-1, 1]) {
        piece(scene, light, p.x + s * 1.35, y + 0.059, p.z, 0.067, 0.049, 2.75);
        piece(scene, light, p.x, y + 0.059, p.z + s * 1.35, 2.75, 0.049, 0.067);
        piece(
          scene,
          light,
          p.x + s * 0.25,
          y + 0.065,
          p.z - 0.21,
          0.3,
          0.054,
          0.3,
          1,
        );
        piece(
          scene,
          light,
          p.x + s * 0.25,
          y + 0.065,
          p.z + 0.21,
          0.377,
          0.05,
          0.52,
          1,
        );
      }
      const top = new T.Group();
      scene.add(top);
      top.position.set(p.x, y + 2.43, p.z);
      tube(p.x, y + 2.62, p.z, p.x, y + 3, p.z, 0.016, 0x775633);
      label(
        0,
        0,
        0,
        1.63,
        0.56,
        0,
        p.name,
        k ? "三人席" : "双人打卡",
        "#232327",
        "#f2e4bc",
        0,
        top,
      );
      const aura = glow(p.x, y + 0.22, p.z, 0xffa534, 2.44, 0.71);
      const bars = Array.from({ length: 12 }, (_, j) => piece(
          top,
          bright(0xe7b76c),
          (j - 5.5) * 0.127,
          -0.349,
          0,
          0.107,
          0.061,
          0.036,
        ),);
      return (game: Play) => {
        const on =
          game.echoes.open[k] ||
          (game.region === 5 + k && game.echoes.occupied[i]);
        light.color.setHex(on ? 0x89ffd5 : 0xff9e52);
        aura.material.color.copy(light.color);
        top.rotation.y = Math.atan2(game.x - p.x, game.z - p.z);
        const amount = game.echoes.atPad[i] || 0;
        bars.forEach((bar, n) => {
          bar.visible = game.region === k + 5 && n < (amount * 12) / delay;
        });
      };
    }),);
  for (const exit of exits) {
    pool(exit.x, y + 1.14, exit.z - 0.62, 0xff612b, 3.08);
    glow(exit.x, y + 1.66, exit.z - 0.243, 0xffbc6d, 1.63, 0.95, 0.35);
  }
  return (game: Play) => {
    const state = game.echoes;
    for (const actor of ghosts) actor(game);
    sliding.forEach((group, i) => {
      const panel = panels[i];
      group.visible = panel.slide < 1;
      group.position.y = y - 2.69 * panel.slide;
    });
    signs.forEach(({ values, arm, dot }, i) => {
      values.forEach((sign, k) => {
        sign.visible = k === state.phase;
      });
      arm.rotation.z =
        state.ringing === i
          ? Math.sin(state.flash * 19) * clamp(state.flash) * 0.38
          : 0;
      dot.material.opacity = 0.48 + 0.22 * Math.sin(game.clock * 3.8);
    });
    for (const row of pads) for (const pad of row) pad(game);
  };
}
