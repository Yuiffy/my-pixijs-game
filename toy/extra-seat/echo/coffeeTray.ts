import * as T from "three";
import { coffeeTables, cafeOrder } from "./coffeePlan";
import { pineappleBun } from "./coffeePropBread";
import { trayHands } from "./coffeeTrayHands";
import { coffeeCup } from "./coffeePropCups";
import { pi, V, shadow, walnutTray } from "./coffeeProp";

export interface CoffeeTrayView {
  time: number;
  camera: T.PerspectiveCamera;
  seat: number;
  taken: number;
  served: number;
  sway: number;
  clink: number;
  share?: number;
  sharedFor?: number;
}
const ease = (x: number, a: number, b: number) => T.MathUtils.smoothstep(x, a, b);
const { clamp } = T.MathUtils;

export function coffeeTray(scene: T.Scene) {
  const tray = walnutTray();
  const places = new T.Group();
  places.rotation.y = pi / 2;
  tray.add(places);
  const bun = pineappleBun(places);
  const lin = coffeeCup(places, true);
  const mine = coffeeCup(places, false);
  const hands = trayHands(tray, places, mine.cup, mine.grip, bun.halves);
  const shade = shadow(scene, 0.933, 0.684, 0.64);
  const order = V(cafeOrder.x, 1.056, cafeOrder.z + 0.093);
  const table = V();
  const carried = V();
  const dir = V();
  const palm = V();
  const level = new T.Quaternion();
  const horizontal = new T.Quaternion();
  const up = V(0, 1, 0);
  const sitTurn = new T.Quaternion().setFromAxisAngle(up, -pi / 2);
  const meetLin = V(-0.049, 0.281, 0.202);
  const meetMe = V(-0.049, 0.281, 0.092);
  scene.add(tray);
  tray.name = "山茶冰室 · 茶盘";

  function draw({
    time,
    camera,
    seat,
    taken,
    served,
    sway,
    clink,
    share = 1,
    sharedFor = 1,
  }: CoffeeTrayView) {
    const place = coffeeTables[seat] ?? coffeeTables[1];
    table.set(place.x + 0.164, 0.748, place.z + 0.12);
    const lift = ease(taken, 0.189, 0.84);
    const placeDown = ease(served, 0.096, 0.964);
    const carriedByHand = lift * (1 - placeDown);
    const rocking = clamp(sway, -1, 1) * carriedByHand;
    camera.getWorldDirection(dir);
    const yaw = Math.atan2(dir.x, dir.z);
    const pitch = Math.asin(clamp(dir.y, -1, 1));
    const range = clamp(0.532 / Math.min(1, camera.aspect), 0.532, 0.766) + clamp(pitch, -1, 0) * 0.199;
    carried.copy(camera.position);
    carried.x += range * Math.sin(yaw) + 0.034 * rocking * Math.cos(yaw);
    carried.z += range * Math.cos(yaw) - 0.034 * rocking * Math.sin(yaw);
    carried.y += -0.306 + clamp(pitch, -0.79, 0.67) * 0.207 + 0.004 * Math.sin(2.94 * time);
    tray.position.copy(order).lerp(carried, lift).lerp(table, placeDown);
    tray.position.y += 0.117 * Math.sin(lift * pi) + 0.096 * Math.sin(placeDown * pi);
    const lean = 0.142 * rocking + 0.006 * carriedByHand * Math.cos(4.35 * time);
    const tip = 0.026 * Math.abs(rocking) + 0.036 * Math.sin(lift * pi);
    level.setFromAxisAngle(up, yaw);
    tray.quaternion.copy(horizontal).slerp(level, lift).slerp(sitTurn, placeDown);
    tray.rotateX(tip);
    tray.rotateZ(lean);
    shade.position.copy(placeDown > 0.5 ? table : order);
    shade.material.opacity = 0.63 * (1 - Math.min(1, Math.min(lift, 1 - placeDown) * 4));
    shade.visible = shade.material.opacity > 0.005;
    shade.rotation.y = placeDown > 0.5 ? -pi / 2 : 0;

    // Lift clear of the saucer, then move horizontally. Contact is between
    // the rims, with the fingers on the outside of the two handles.
    const reach = ease(clink, 0.4, 1.32) * (1 - ease(clink, 1.46, 2.39));
    const rise = ease(clink, 0.36, 1.186) * (1 - ease(clink, 1.594, 2.509));
    const after = Math.max(0, clink - 1.32);
    const knock = 0.018 * Math.exp(-6.5 * after) * Math.abs(Math.sin(27 * after));
    lin.cup.position.copy(lin.base).lerp(meetLin, reach);
    mine.cup.position.copy(mine.base).lerp(meetMe, reach);
    lin.cup.position.y = lin.base.y + 0.25 * rise;
    mine.cup.position.y = mine.base.y + 0.25 * rise;
    lin.cup.position.z += knock * 0.42;
    mine.cup.position.z -= knock;
    mine.cup.position.x += 0.173 * Math.sin(pi * reach);
    lin.cup.rotation.z = -0.042 * knock;
    mine.cup.rotation.z = 0.024 * Math.sin(pi * reach);
    lin.settle(time, lean + knock * 4, tip + 0.053 * Math.sin(reach * pi));
    mine.settle(time, lean - knock * 2, tip - 0.043 * Math.sin(reach * pi));
    bun.draw(share);
    hands(taken, served, clink, camera, carriedByHand, share, sharedFor);
    lin.cup.localToWorld(palm.copy(lin.grip));
  }
  return Object.assign(draw, { palm });
}
