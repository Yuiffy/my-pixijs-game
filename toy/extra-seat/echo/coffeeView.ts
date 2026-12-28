import * as T from "three";
import { releaseRoom } from "./firstFrame";
import type { LightEdge } from "./lightEdge";
import { cafeOrder, cafeRack, coffeeTables } from "./coffeePlan";
import { coffeeRoom } from "./coffeeRoom";
import { coffeeStreet } from "./coffeeStreet";
import { coffeeTray } from "./coffeeTray";
import { coffeeCast } from "./coffeeCast";
import { coffeeGlass } from "./coffeeGlass";
import { ramp } from "./walker";
import type { CoffeeChapter } from "./coffeeChapter";

function frameCamera(camera: T.PerspectiveCamera, g: CoffeeChapter) {
  const { p, clink } = g;
  camera.aspect = window.innerWidth / window.innerHeight;
  const sit = ramp((g.served - 0.046) * 1.04);
  const dip = Math.sin(g.step * 5.47) * 0.023 * g.speed;
  const angle = p.pitch - 0.008 * g.speed * Math.sin(g.step * 5.47) + 0.04 * g.p.warning;
  const { x } = g.who;
  camera.position.set(p.x, 1.574 + dip - 0.358 * sit, p.z);
  camera.rotation.set(angle, p.yaw + Math.PI, 0.004 * g.speed * Math.cos(g.step * 3.94), "YXZ");
  camera.fov = 69 + 3 * Number(p.sprint) - 15 * sit;
  const lean = ramp(clink * 1.11) * ramp((2.727 - clink) * 1.78);
  camera.position.x -= lean * 0.083;
  camera.position.z += lean * 0.026;
  camera.fov += lean * 3;
  const bread = ramp((g.served - 0.59) * 1.34) * (1 - ramp((g.sharedFor - 0.275) * 1.22));
  if (bread > 0) {
    const body = camera.quaternion.clone();
    camera.position.lerp(new T.Vector3(x + 0.73, 1.322, 1.621), bread);
    camera.lookAt(x + 0.237, 0.845, 1.708);
    camera.quaternion.slerp(body, 1 - bread);
    camera.fov -= bread * 18;
  }
  function shot(ax: number, y: number, z: number, bx: number, by: number, bz: number, deg: number) {
    camera.position.set(x + ax, y, z);
    camera.lookAt(x + bx, by, bz);
    const magnify = Math.max(1, Math.min(1.84, 1.42 / camera.aspect));
    camera.fov = (360 / Math.PI) * Math.atan(Math.tan((deg * Math.PI) / 360) * magnify);
  }
  if (g.nextWeek) {
    const f = ramp((clink - 13.05) / 1.92);
    const offset = ramp(g.returnKnocks / 2.35);
    shot(
      -0.124 + 0.104 * f,
      1.391 - 0.059 * f,
      -1.371 + 0.678 * f,
      0.281 + 0.235 * offset,
      1.141 + 0.009 * f,
      2.3,
      28 - 0.95 * f - 3.62 * offset,
    );
  } else if (clink > 9.37) {
    // Stay out on the other side of the glass for the credits.
    const f = ramp((clink - 9.37) / 3.27);
    shot(-0.19 - 0.28 * f, 1.33 + 0.17 * f, -1.69 - 1.32 * f, 0.61 + 0.938 * f, 1.17, 2.17, 36 + 3 * f);
  } else if (clink > 6.51) {
    const f = ramp((clink - 6.51) / 2.86);
    shot(0.347 + 0.108 * f, 1.557 - 0.232 * f, 2.231, 0.13, 0.787, 1.68, 40 + 4 * f);
  } else if (clink > 3.24) {
    const f = ramp((clink - 3.24) / 3.27);
    shot(0.657 - 0.134 * f, 1.194 + 0.024 * f, 1.453 + 0.059 * f, 0.059, 1.179, 2.385, 33 - f * 3);
  }
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
function cafeLight(light: LightEdge, scene: T.Scene, camera: T.PerspectiveCamera, g: CoffeeChapter) {
  const { stage, p } = g;
  if (p.mode !== "play" || stage >= 3 || !light.begin(camera, p, scene)) return;
  if (stage === 0 && !g.reply) {
    // Identical condensation rings on all three panes. The reply still
    // has to be recognised by its rhythm or by watching the fingers.
    coffeeTables.forEach(({ x }, i) => {
      if (!g.wrong.includes(i)) light.face("glass", g.target === i, x + 0.335, 1.379, -0.023, 0.094, 0.094, Math.PI, 0, 1, 3.45);
    });
  } else if (stage === 1 && p.z >= 0.36) {
    if (!g.hang) light.top("rack", g.atRack, cafeRack.x, 0.418, cafeRack.z, 0.283, 0.283, 0, 1, 2.7);
    light.top("tray", !!g.near && !g.atRack, cafeOrder.x, 1.094, cafeOrder.z + 0.093, 0.527, 0.389, 0, 0.035, 6.1);
  } else if (stage === 2 && g.taken > 0.79) {
    // Trace the real table edge. The stool is tucked away until the film.
    light.top("window-table", !!g.near, g.who.x, 0.746, 1.57, 1.272, 1.272, 0, 1, 6.9);
  }
  light.finish();
}
export function coffeeView(renderer: T.WebGLRenderer) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(69, 1, 0.022, 78);
  const room = coffeeRoom(scene);
  const street = coffeeStreet(scene);
  const guests = coffeeCast(scene);
  const show = coffeeTray(scene);
  const glass = coffeeGlass(scene, camera);
  // Only the set belongs to this chapter. LightEdge attaches its shared
  // mesh after construction, when the first interaction appears.
  const set = scene.children.slice();
  function draw(g: CoffeeChapter, light: LightEdge) {
    const { stage, time, warmth, door, scare, taken, served, clink, sway } = g;
    const seat = stage > 0 ? g.seat : -1;
    frameCamera(camera, g);
    room(time, warmth, seat, served, camera.position, g.nextWeek);
    street(time, warmth, door, seat, scare);
    glass(g);
    const order = {
      time,
      camera,
      seat,
      taken,
      served,
      sway,
      clink,
      share: g.nextWeek ? 0 : g.share,
      sharedFor: g.sharedFor,
    };
    show(order);
    guests(g, show.palm);
    cafeLight(light, scene, camera, g);
    renderer.info.reset();
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  }
  return Object.assign(draw, { rest: () => releaseRoom(...set) });
}
