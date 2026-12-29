import { supper } from "./dawnSupper";
import { projectionCase } from "./saturdayCase";
import { measure } from "./dawnMeasure";
import { laundry } from "./dawnLaundry";
import { morningDust } from "./dawnLight";
import { printOnSill } from "./dawnPaper";
import { drapes, fan } from "./dawnCloth";
import { roomDetails } from "./dawnRooms";
import { morningX } from "./lastMeal";
import { dawnWindow } from "./dawnWindow";
import * as T from "three";
import {
  ball,
  box,
  floor,
  deferredPaint,
  plane,
  label,
  light,
  pi,
  withBatchTag,
  batchObjects,
  pool,
  scene,
  shadow,
  tube,
} from "./art";
import { block, panels, walls } from "./plan";
import { keepsake } from "./keepsake";
import type { Play } from "./play";

const y = -7.2;
const wood = 0x77523b;
const iron = 0x293436;
const linen = 0xf2d7b4;
const haze = deferredPaint(128, 128, (c) => {
  const glow = c.createRadialGradient(64, 64, 1, 64, 64, 64);
  glow.addColorStop(0, "white");
  glow.addColorStop(0.33, "#ffffff54");
  glow.addColorStop(1, "#fff0");
  c.fillStyle = glow;
  c.fillRect(0, 0, 128, 128);
});
function morningView(x: number, index: number) {
  dawnWindow(x, index);
  for (let j = -3; j <= 3; j++) box(x + j * 1.47, y + 1.67, 180.817, 0.051, 2.62, 0.132, iron);
  box(x, y + 2.53, 180.82, 9.6, 0.044, 0.13, iron);
  box(x, y + 0.44, 180.593, 9.64, 0.16, 0.617, wood, 2);
  for (let i = -7; i <= 7; i++) tube(x + i * 0.66, y + 0.47, 180.62, x + i * 0.66, y + 1.08, 180.62, 0.012, iron);
  tube(x - 4.77, y + 1.08, 180.62, x + 4.77, y + 1.08, 180.62, 0.03, iron);
  // A billboard clips across the glass on oblique shots. Keep the flare
  // parallel to the pane and let the muntins occlude it.
  const reflection = new T.MeshBasicMaterial({
    map: haze(),
    color: 0xffdea3,
    transparent: true,
    opacity: [0.24, 0.39, 0.46][index],
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  plane(
    reflection,
    x + [-1.62, 0.119, -0.77][index],
    y + [1.73, 2.12, 1.946][index],
    180.746,
    4.81,
    4.93,
    pi,
  );
  for (let j = -1; j <= 1; j++) pool(x + 2.8 * j, y + 1.64, 180.15, index === 0 ? 0xb5cfea : 0xffc981, 9, 8);
}
function boxes(x: number, z: number, n: number) {
  for (let j = 0; j < n; j++) {
    box(x, y + 0.33 + j * 0.653, z, 0.95, 0.648, 0.813, 0xb58b64, 0);
    box(x, y + 0.33 + j * 0.653, z, 0.154, 0.651, 0.818, 0x765539);
    label(x - 0.218, y + 0.36 + j * 0.653, z - 0.413, 0.31, 0.134, pi, "易 碎", "", "#b5966a", "#552b1b");
  }
  block(x - 0.48, x + 0.48, z - 0.41, z + 0.41, n * 0.65);
  shadow(x, z, 2.39, 1.72);
}
function table(x: number, z: number) {
  block(x - 1.36, x + 1.36, z - 0.74, z + 0.74, 0.9);
  box(x, y + 0.83, z, 2.67, 0.11, 1.45, wood, 2);
  shadow(x, z, 4.4, 2.53);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(x + 1.18 * a, y + 0.397, z + 0.62 * b, 0.097, 0.826, 0.097, wood, 2);
}
export function dawn() {
  for (const w of walls) {
    if (w.kind !== "dawn") continue;
    const x = (w.l + w.r) / 2;
    const z = (w.n + w.s) / 2;
    const width = w.r - w.l;
    const d = w.s - w.n;
    box(x, y + 1.5, z, width, 3, d, 0xdcc7ac, 0);
    box(x, y + 0.093, z, width + 0.041, 0.186, d + 0.041, wood, 2);
  }
  const shoe = document.getElementById("shoe") as HTMLImageElement;
  const photo = new T.Texture(shoe);
  photo.colorSpace = T.SRGBColorSpace;
  photo.anisotropy = 4;
  const expose = () => {
    // Old saves and newly taken prints need not have the same dimensions.
    photo.dispose();
    photo.needsUpdate = true;
  };
  shoe.addEventListener("load", expose);
  if (shoe.complete && shoe.naturalWidth) expose();
  const print = new T.MeshBasicMaterial({ map: photo });
  const rooms = morningX.map((x, i) => {
    const start = scene.children.length;
    const tag = `dawn-${i}`;
    const baked = batchObjects(tag);
    const animate = withBatchTag(tag, () => {
      floor(x, 175.5, 10, 11, i === 0 ? 0x9d9e9e : 0xbf9363, i === 0 ? 1 : 2);
      morningView(x, i);
      light(x - 2.51, y + 2.81, 174.83, i === 0 ? 0x668ba3 : 0xffdfaa, 3);
      table(x + 2.4, 176.8);
      box(x, y + 2.67, 170, 2.7, 0.71, 0.22, wood, 2);
      label(
        x,
        y + 2.61,
        169.871,
        2.32,
        0.42,
        pi,
        ["１８０４", "２０３", "棉 川"][i],
        "",
        "#392e26",
        "#d6c4a8",
      );
      if (i === 0) {
        for (let j = 0; j < 7; j++) boxes(-16 + (j % 3) * 1.02, 173 + Math.floor(j / 3) * 1.09, [1, 2, 1, 2, 1, 1, 3][j]);
      } else if (i === 1) {
        box(-2.68, y + 0.38, 175.26, 2.42, 0.75, 3.64, wood, 2);
        box(-2.68, y + 0.779, 175.26, 2.46, 0.212, 3.66, linen, 0);
        box(-2.68, y + 0.902, 174.63, 2.51, 0.124, 2.79, 0x618999, 0);
        block(-3.94, -1.39, 173.4, 177.08, 1.04);
        for (const u of [-3.25, -2.1]) ball(u, y + 0.949, 176.49, 1.07, 0.234, 0.614, 0xffefcf);
      }
      // A saved visit can reuse this scene. The view through the doors
      // must not contain the previous ending's hands, tape or laundry.
      const closeup = new T.Group();
      scene.add(closeup);
      const supperTick = supper(i, closeup);
      const tickets = projectionCase(i);
      const drape = drapes(x, i);
      const rotor = fan(x, 174.828, [0, 0.786, 1.04][i]);
      const room = roomDetails(x, i);
      const action = new T.Group();
      action.position.set(x, y, 0);
      scene.add(action);
      const dust = morningDust(action);
      const gestures = new T.Group();
      gestures.position.copy(action.position);
      closeup.add(gestures);
      let tape: ReturnType<typeof measure> | undefined;
      let hang: ReturnType<typeof laundry> | undefined;
      const printTick = printOnSill(action, i, print);
      const tray = new T.Group();
      scene.add(tray);
      tray.position.set(x - 2.51, y + 0.528, 180.448);
      for (let j = 0; j < 9; j++) {
        const thing = keepsake(j);
        thing.position.x = 0.45 * j;
        thing.rotation.y = 0.16 * Math.sin(j * 4);
        tray.add(thing);
      }
      return (p: Play) => {
        dust(p.clock);
        closeup.visible = p.echoes.arrived === i;
        if (i === 0 && closeup.visible) {
          tape ??= measure(gestures);
          tape(p.echoes.meal.filmTime, p.echoes.meal.heard);
        }
        if (i === 1 && closeup.visible) {
          hang ??= laundry(gestures);
          hang(p.echoes.meal.filmTime, p.clock, p.echoes.meal.heard);
        }
        printTick(p);
        tray.children.forEach((model, j) => {
          model.visible = p.items.has(j);
        });
        supperTick(p);
        tickets(p);
        drape(p.clock);
        rotor(p.clock);
        room(p);
      };
    });
    const loose = new T.Group();
    loose.add(...scene.children.slice(start));
    scene.add(loose);
    return (p: Play) => {
      const show =
        p.z > 136.5 &&
        (p.echoes.arrived === i || (p.echoes.arrived < 0 && (panels[7 + i].slide > 0.001 || p.z > 164.06)));
      if (loose.visible !== show || (!show && baked[0]?.visible)) {
        loose.visible = show;
        baked.forEach((mesh) => {
          mesh.visible = show;
        });
      }
      if (show) animate(p);
    };
  });
  return (p: Play) => {
    rooms.forEach((update) => update(p));
  };
}
