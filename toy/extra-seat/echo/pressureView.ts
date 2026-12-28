import * as T from "three";
import { clamp } from "./plan";
import { ramp } from "./walker";
import type { lens } from "./lens";
import type { Play } from "./play";
import type { LightEdge } from "./lightEdge";
import type { FamilyYears } from "./pressureYears";
import { releaseRoom } from "./firstFrame";
import { pressureCast } from "./pressureCast";
import { pressureSet, pressureShots } from "./pressureSet";
import { pressureProps, pressureGlints } from "./pressureProps";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
function direct(camera: T.PerspectiveCamera, p: Play, a: FamilyYears) {
  const step = reduced.matches ? 0 : 0.019 * Math.sin(p.stride * 5.5) * p.walking;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.position.set(p.x, p.eye + step, p.z);
  camera.rotation.set(p.pitch, p.yaw + Math.PI, 0, "YXZ");
  camera.fov = 67 - 9 * p.focus - a.zoom * (33 - 7 * p.focus);
  if (a.ending) pressureShots(a.frame(), camera);
  else if (a.closing) {
    const saved = camera.quaternion.clone();
    const sit = a.closing === "sat";
    const shift = a.closing === "work";
    const f = ramp(a.elapsed / (reduced.matches ? 0.25 : 1.24));
    const drawIn = reduced.matches ? 0 : ramp((a.elapsed - 1.25) / 5.3);
    if (sit) {
      camera.position.lerp(new T.Vector3(0.02, 1.209, -0.694), f);
      camera.lookAt(0, 1.045 + 0.083 * f, 1.14);
    } else if (shift) {
      camera.position.lerp(new T.Vector3(2.37, 1.161, -1.203), f);
      camera.lookAt(3.06, 1.023, -1.108);
    } else {
      // Keep the player's heading while they cross the threshold.
      camera.position.z -= f * 0.31;
    }
    camera.quaternion.slerp(saved, 1 - f);
    camera.fov -= (sit ? 17 : 7) * f;
    if (sit && camera.aspect > 1.1) camera.fov -= 9 * drawIn;
    if (shift) camera.fov -= 15 * drawIn;
    if (!sit && !shift && a.elapsed > 1.42) {
      // A separate shot from the landing. The player is no longer moving.
      camera.position.set(0.06 - 0.04 * drawIn, 1.33, -4.33 - drawIn * 0.21);
      camera.lookAt(0, 1.101, 1.43);
      camera.fov = 35 - drawIn * 3;
    }
    if (a.callLog >= 0) {
      // The same phone that someone else answered four years earlier.
      const s = reduced.matches ? 0.54 : ramp(a.interludeTime / a.interlude);
      const shiftX = camera.aspect <= 1.22 ? 0 : Math.min(camera.aspect, 2.5) * 0.057;
      camera.position.set(-0.8 + shiftX + 0.017 * s, 1.116 - 0.023 * s, 0.042 - 0.013 * s);
      camera.lookAt(-0.78 + shiftX, 0.785, camera.aspect <= 1.22 ? 0.126 : 0.17);
      camera.fov = camera.aspect <= 1.22 ? 47 : 38 - 1.47 * s;
    }
  }
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

export function pressureView(optics: ReturnType<typeof lens>) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(67, 1, 0.023, 28);
  const home = new T.Group();
  const daylight = new T.HemisphereLight(0xffeedc, 0x68433a, 1.75);
  const lamp = new T.DirectionalLight(0xffddad, 1.55);
  lamp.position.set(-1.2, 3.1, -1.6);
  scene.background = new T.Color(0x1b2422);
  scene.fog = new T.FogExp2(0x29201c, 0.046);
  scene.add(home, daylight, lamp, camera);
  const set = pressureSet(home);
  let parents: ReturnType<typeof pressureCast> | undefined;
  let detail: ReturnType<typeof pressureProps> | undefined;
  let upload: (() => number) | undefined;
  let warm = false;
  function position(p: Play, a: FamilyYears) {
    const frame = a.frame();
    const cold = frame.scene === "school" || frame.scene === "clinic" || frame.scene === "flat";
    daylight.color.setHex(cold || a.callLog >= 0 ? 0xc7eeff : 0xffeedc);
    lamp.color.setHex(cold ? 0xd3f5fa : a.callLog >= 0 ? 0xffe5ca : 0xffddad);
    (scene.fog as T.FogExp2).density = cold ? 0.047 : 0.031 + clamp(a.heat) * 0.036;
    direct(camera, p, a);
    set(frame);
    parents ??= pressureCast(home);
    detail ??= pressureProps(home);
    parents(frame.scene === "home" ? { ...frame, x: camera.position.x, z: camera.position.z, eye: camera.position.y } : frame);
    detail(a);
  }
  // The train has its own scene. Prepare one part of the household per
  // tick without advancing the family clock or starting a single cue.
  function prepare(p: Play, a: FamilyYears) {
    if (warm) return;
    if (!parents) parents = pressureCast(home);
    else if (!detail) detail = pressureProps(home);
    else if (!upload) {
      position(p, a);
      upload = optics.prepare(scene, camera);
    } else if (upload() >= 1) {
      warm = true;
      upload = undefined;
    }
  }
  function draw(p: Play, a: FamilyYears, light: LightEdge) {
    warm = true;
    upload = undefined;
    position(p, a);
    if (p.mode === "play" && light.begin(camera, p, scene)) {
      pressureGlints(light, a);
      light.finish();
    }
    optics.paint(p, scene, camera);
  }
  function rest() {
    if (!warm && !upload) return;
    warm = false;
    upload = undefined;
    // The glint mesh attached to the scene is shared across chapters.
    releaseRoom(home);
  }
  return { prepare, draw, rest };
}
