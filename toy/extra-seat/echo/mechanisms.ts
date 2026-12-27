import * as T from "three";
import {
  bright,
  glow,
  half,
  joinTrim,
  label,
  pi,
  piece,
  plane,
  pool,
  scene,
} from "./art";
import { bells, clamp, exits, panels, prices } from "./plan";
import { employees } from "./insideEcho";
import { frontDoor } from "./dawnDoor";
import type { Play } from "./play";

const y = -7.2;
const ink = [
  0xffb160, 0x56e6ef, 0xff7365, 0x85ebf0, 0xffb657, 0xff7047, 0x84dfe0,
  0xf7bc65,
];
declare const scans: Record<string, string>;

// The open shutter frames the next Saturday like one of Fang Yao's
// slides. Carry the perforations down both sides of the actual passage.
function nextFrame(gate: T.Group) {
  gate.position.set(0, y, panels[5].z);
  const map = new T.TextureLoader().load(scans["chapters/darkroom.jpg"]);
  map.colorSpace = T.SRGBColorSpace;
  const picture = new T.MeshBasicMaterial({ map, color: 0xffebc9 });
  plane(picture, 0, 1.42, 2.093, 5.038, 2.834, pi, 0, 0, gate);
  const edge = bright(0x2b1413);
  const brass = bright(0xaa5428);
  const light = bright(0xffcc77);
  piece(gate, edge, 0, 1.531, 2.166, 5.168, 3.095, 0.093);
  piece(gate, bright(0x853820), 0, 0.016, 1.1, 3.44, 0.022, 2.16);
  for (const side of [-1, 1]) {
    const x = 1.676 * side;
    piece(gate, edge, x, 1.51, 1.132, 0.093, 3.066, 2.15);
    piece(gate, brass, x - 0.072 * side, 1.466, 0.203, 0.298, 2.92, 0.084);
    piece(gate, edge, x - 0.076 * side, 1.466, 0.149, 0.271, 2.92, 0.047);
    for (let i = 0; i < 11; i++) {
      piece(gate, light, x - 0.11 * side, 0.139 + 0.226 * i, 0.122, 0.124, 0.094, 0.027);
    }
    for (const h of [0.072, 2.38]) {
      piece(gate, brass, x - 0.061 * side, h, 1.113, 0.074, 0.127, 2.04);
      piece(gate, light, x - 0.107 * side, h, 1.113, 0.024, 0.034, 2.04);
    }
  }
  label(0, 2.362, 0.268, 2.924, 0.323, pi, "西 堤　 ／   五 月   ·   周 六", "", "#441d17", "#ffde96", 0, gate);
  joinTrim(gate);
}

export function mechanisms() {
  // Register the root with the room even when the slide is never seen.
  const film = new T.Group();
  scene.add(film);
  const ghosts = employees();
  const entries = exits.map((_, i) => frontDoor(i));
  const sliding = panels.slice(0, panels.length - exits.length).map((p, i) => {
    const group = new T.Group();
    const width = 3.24;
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
        p.phase < 3 ? "云 岸 里" : "考勤联动",
        "#302526",
        `#${hex.toString(16)}`,
        0,
        group,
      );
    }
    piece(frame, bright(0x1b1a1a), 0, 2.736, 0, width, 0.531, 0.274);
    piece(frame, paint, 0, 0.025, 0, width, 0.036, 0.176);
    joinTrim(frame);
    joinTrim(group);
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
  for (const exit of exits) {
    pool(exit.x, y + 1.14, exit.z - 0.62, 0xff612b, 3.08);
    glow(exit.x, y + 2.611, exit.z - 0.28, 0xffbc6d, 2.205, 0.807, 0.127);
  }
  return (game: Play) => {
    const state = game.echoes;
    const develop = game.goingToLab && state.open[0];
    if (develop && !film.children.length) nextFrame(film);
    film.visible = develop;
    ghosts(game);
    entries.forEach((update) => update(game));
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
  };
}
