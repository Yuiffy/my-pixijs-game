import * as T from "three";
import { F, StudioBuild, pi } from "./studioBuild";
import { darkroom } from "./studioPropsDark";
import { frontage } from "./studioPropsFront";
import { morningLane } from "./studioPropsRear";
import { stageRoom } from "./studioPropsStage";
import { lobby } from "./studioProps";
import { arch, lamp, plate, proof, proofs, stock } from "./studioSigns";

function interior(b: StudioBuild) {
  const { brass, dark, old } = stock;
  const wall = 0xe3d5b8;
  b.box(0, -0.102, 3, 10.93, 0.204, 6, 0xbdb591, F.tile);
  b.box(0, -0.102, 10.75, 10.93, 0.204, 9.5, 0xa36e4b, F.oak);
  b.box(0, -0.102, 18.9, 10.93, 0.204, 6.8, 0x69655f, F.tile);
  b.box(0, 3.45, 11.194, 10.95, 0.2, 22.46, 0xe1d7bd, F.plaster);
  for (const side of [-1, 1]) {
    const edge = 5.4 * side;
    b.box(5.467 * side, 1.675, 7.75, 0.134, 3.35, 15.5, wall, F.plaster);
    b.box(5.467 * side, 1.675, 18.9, 0.134, 3.35, 6.8, 0x544d45, F.plaster);
    for (const [z, d] of [
      [3, 6],
      [10.75, 9.5],
    ]) {
      b.box(edge, 0.511, z, 0.056, 1.022, d, z < 6 ? 0x294849 : 0x63412b, F.wood);
      for (const y of [0.108, 0.935, 1.048, 3.295]) b.box(edge, y, z, 0.134, 0.077, d, old, F.wood);
      b.box(edge, 1.091, z, 0.163, 0.019, d, brass, F.metal);
    }
    b.box(3.37 * side, 1.675, 6, 4.06, 3.35, 0.22, wall, F.plaster);
    b.box(3.37 * side, 0.463, 6, 4.06, 0.926, 0.258, 0x3c5c52, F.wood);
    b.box(3.37 * side, 0.962, 6, 4.06, 0.082, 0.289, old, F.wood);
    b.box(5.015 * side, 1.675, 15.5, 0.77, 3.35, 0.22, dark, F.wood);
    b.box(3.33 * side, 1.675, 22.3, 4.14, 3.35, 0.21, 0x57493b, F.plaster);
    b.box(edge, 0.84, 18.9, 0.063, 1.68, 6.82, 0x877d6c, F.tile);
    b.box(edge, 1.716, 18.9, 0.124, 0.091, 6.82, dark, F.wood);
  }
  b.box(0, 2.895, 6, 2.68, 0.91, 0.22, wall, F.plaster);
  arch(b, 6, 0, 2.68, 2.44, true);
  // A luminous white border from the back makes the entrance read as a
  // life-size picture frame, even through the darkness after the first shot.
  for (const side of [-1, 1]) {
    b.box(1.445 * side, 1.272, 6.197, 0.145, 2.544, 0.046, 0xffe6af, F.safe);
    b.box(1.532 * side, 1.278, 6.175, 0.048, 2.556, 0.122, old, F.wood);
  }
  b.box(0, 2.517, 6.198, 3.038, 0.163, 0.049, 0xffedc9, F.safe);
  b.box(0, 2.615, 6.178, 3.108, 0.049, 0.132, old, F.wood);
  plate(
    b,
    "影  棚",
    "请入座   ·   自助快照",
    0,
    2.935,
    5.822,
    2.131,
    0.562,
    pi,
    "#1b443d",
    "#f9deac",
    true,
  );
  b.box(0, 1.675, 15.5, 5.38, 3.35, 0.22, 0x493630, F.wood);
  for (const s of [-1, 1]) {
    const x = s * 3.66;
    b.box(x, 2.835, 15.5, 1.94, 1.03, 0.22, 0x3b332f, F.wood);
    arch(b, 15.5, x, 1.94, 2.32);
    plate(b, "暗  房", "显 影   /   定 影", x, 2.785, 15.281, 1.483, 0.551, pi, "#5e0a09", "#ffd4ab", true);
    plate(b, "返 回 影 棚", "", x, 2.705, 15.698, 1.504, 0.348, 0, "#351012", "#ffc293", true);
    b.box(x, 2.302, 15.351, 1.813, 0.052, 0.13, 0xff3414, F.red);
    b.glow(x, 2.29, 15.153, 2.914, 1.741, 0xff321a, 0.441);
  }
  b.box(0, 2.835, 22.3, 2.52, 1.03, 0.21, 0x48382b, F.wood);
  arch(b, 22.3, 0, 2.52, 2.32);
  lamp(b, -2.43, 2.642, 3.05, 0.292);
  lamp(b, 1.173, 2.888, 3.33, 0.346);
  lamp(b, 0, 2.672, 18.66, 0.369, true);
  for (const s of [-1, 1]) {
    lamp(b, 3.334 * s, 2.92, 9.282, 0.282);
    lamp(b, 3.63 * s, 2.884, 16.624, 0.219, true);
  }
  for (const z of [1.41, 5.02, 7.45, 10.81, 13.57, 16.43, 20.419]) {
    b.box(0, 3.264, z, 10.8, 0.172, 0.121, z > 15 ? dark : old, F.wood);
  }
  b.finish("光记 · 院内");
}

function area<T>(b: StudioBuild, build: () => T) {
  const start = b.scene.children.length;
  const value = build();
  const batch = new T.Group();
  batch.add(...b.scene.children.slice(start));
  b.scene.add(batch);
  return [batch, value] as const;
}

export function studioPlace(scene: T.Scene) {
  const b = new StudioBuild(scene);
  const ambient = new T.HemisphereLight(0xffead5, 0x78574c, 1.22);
  const key = new T.DirectionalLight(0xffe4ba, 1.55);
  key.position.set(-2, 5, -2.4);
  scene.add(ambient, key);
  const prints = proofs();
  interior(b);
  const [hall] = area(b, () => {
    proof(b, prints, 0, 3.423, 1.993, 5.814, 1.292, pi);
    lobby(b, prints);
  });
  stageRoom(b, prints);
  const [lab] = area(b, () => darkroom(b, prints));
  const [street] = area(b, () => frontage(b, prints));
  const [river, wish] = area(b, () => morningLane(b));
  const update = (time: number, stage: number, tension: number, flash: number, eyeZ?: number) => {
    // The offset darkroom doors break sight lines between both streets.
    // Inside the shop keep the front glass visible even through the studio.
    hall.visible = eyeZ === undefined || eyeZ < 22.5;
    street.visible = hall.visible;
    river.visible = stage >= 8 && (eyeZ === undefined || eyeZ > 6);
    lab.visible = eyeZ === undefined || stage >= 2 || eyeZ > 15.32;
    const night = stage >= 3 && stage <= 5;
    ambient.intensity = (night ? 0.453 : 1.22) - 0.15 * tension + flash;
    key.intensity = (night ? 0.416 : 1.55) + 2.4 * flash;
    b.show(time, stage, tension, flash);
  };
  return Object.assign(update, wish);
}
