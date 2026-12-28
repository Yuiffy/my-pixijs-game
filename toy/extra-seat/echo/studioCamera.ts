import { readPrint } from "./photograph";
import * as T from "three";
import { ownResources } from "./firstFrame";
import { cast } from "./cast";
import type { PortraitPose } from "./studioPortrait";
import { currentLook } from "./linWardrobe";
import { studioCamera, studioSeat } from "./studioPlan";
import { cameraRig } from "./studioCameraRig";
import { groundGlass } from "./studioCameraLens";
import { focusGlass, paperBand, portraitCloth } from "./studioCameraGlass";

const shutter = 4.83;
const duration = 7.3;
const printLayer = 18;

function ease(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}
function printTarget(name: string) {
  const target = new T.WebGLRenderTarget(720, 900, {
    colorSpace: T.SRGBColorSpace,
    samples: 2,
    depthBuffer: true,
  });
  target.texture.name = name;
  return target;
}

// Only the cloth and the sitters can expose the negative. The camera rig,
// other visitors and the viewfinder itself stay out of both photographs.
export function studioCameraView(scene: T.Scene, renderer: T.WebGLRenderer) {
  const rig = cameraRig(scene, printLayer);
  const finder = groundGlass(scene, renderer);
  const screen = focusGlass(scene);
  const cloth = portraitCloth();
  const lin = cast("date", 0);
  const visitor = cast("guest", 2);
  const lens = new T.PerspectiveCamera(20, 0.8, 0.1, 8);
  lens.layers.set(printLayer);
  visitor.head.add(paperBand());
  for (const part of [cloth.roll, lin.root, visitor.root]) {
    part.traverse((child) => child.layers.enable(printLayer));
    scene.add(part);
  }
  function clearStudio() {
    lin.root.visible = false;
    visitor.root.visible = false;
  }
  clearStudio();
  const mistake = printTarget("双人");
  const portrait = printTarget("林雨");
  // The album owns its canvas copies. Only the two GPU exposures belong
  // to the rig, and a new visit always takes them again.
  ownResources(cloth.roll, mistake, portrait);
  let look = currentLook();
  let framing: PortraitPose | undefined;
  let idleAtLens = 0;
  function preview(options: PortraitPose, idle: number, outfit: number) {
    look = outfit;
    framing = options;
    idleAtLens = idle;
  }
  const proofs = new Map<boolean, HTMLCanvasElement>();

  // GPU readback is reserved for the album or download, never a frame of
  // play. The render target is already sRGB. Reverse rows, not gamma.
  function print(retake: boolean) {
    const previous = proofs.get(retake);
    if (previous) return previous;
    const target = retake ? portrait : mistake;
    const sheet = readPrint(renderer, target);
    proofs.set(retake, sheet);
    return sheet;
  }

  function pose(t: number, double: boolean, retake: boolean) {
    const settle = ease(t / 1.53);
    const glance = ease((t - 1.2) / 0.91) * (1 - ease((t - 2.28) / 0.84));
    const breathe = ease((t - 3.4) / 1.19);
    // For a breath the exposure looks like a still. Then the stranger
    // turns inside the frame. He moves first, Lin notices a beat later.
    const turn = double ? ease((t - 5.715) / 0.491) : 0;
    const startle = double ? ease((t - 6.079) / 0.367) : 0;
    const nod = retake ? ease((t - 5.569) / 0.427) * (1 - ease((t - 6.058) / 0.407)) : 0;
    const setting = retake ? framing : undefined;
    const directed = setting ? ease((t - 2.73) / 1.17) : 0;
    const motion =
      (retake ? idleAtLens : 0) + Math.min(t, shutter) + Math.max(0, t - 5.568) * (double ? 0.42 : 1);

    lin.root.visible = true;
    lin.root.position.set(double ? -0.209 - 0.026 * startle : 0, 0, studioSeat.z + 0.041 * startle);
    lin.root.rotation.y = Math.PI + (1 - settle) * 0.24;
    lin.update({
      time: motion,
      look,
      distance: 0.8,
      seated: settle,
      posing: 0.66 * settle,
      offer: 1 - 0.24 * (1 - settle),
      light: 1.21,
      warm: 0.106 - startle * 0.132,
      targetYaw:
        0.32 * (1 - settle) -
        (retake ? 0.49 : 0.74) * glance -
        startle * 0.924 +
        directed * (setting?.yaw ?? 0),
      tilt: directed * (setting?.tilt ?? 0),
      eyelids: directed && setting ? setting.blink : undefined,
      lookAtLens: directed * (setting?.yaw ?? 0),
      targetPitch:
        0.46 * (1 - settle) +
        0.21 * glance -
        0.038 -
        startle * 0.183 +
        nod * 0.269 +
        directed * (setting?.pitch ?? 0),
      smile: retake
        ? -0.08 + 1.06 * breathe * (1 - directed) + directed * (0.08 + (setting?.smile ?? 0.98))
        : 0.29 - 0.58 * glance - Number(double) * 0.66 - 0.581 * startle,
    });
    visitor.root.visible = double;
    if (double) {
      visitor.root.position.set(0.212, 0.028, studioSeat.z + 0.041);
      visitor.root.rotation.y = Math.PI + 0.088;
      visitor.update({
        time: motion,
        distance: 1,
        seated: 1,
        light: 0.67 - 0.123 * turn,
        warm: -0.04,
        targetYaw: 1.188 * turn,
        targetPitch: 0.155 + turn * 0.071,
      });
    }
    cloth.show(double, 0, setting?.swatch);
  }

  // Same projection for the on-screen ground glass and the two 4:5 prints.
  // The masking glass simply takes the centre crop of the live 3D picture.
  function align(camera: T.PerspectiveCamera, double: boolean, fit = 1) {
    camera.position.set(studioCamera.x, studioCamera.y, studioCamera.z + 0.31);
    camera.lookAt(0, double ? 1.119 : 1.18, studioSeat.z - 0.1);
    camera.fov = (360 / Math.PI) * Math.atan((double ? 0.128 : 0.067) / fit);
    camera.updateProjectionMatrix();
  }

  function start(retake: boolean) {
    if (!retake) look = currentLook();
    proofs.delete(retake);
    // Render the exact shutter pose even if a slow frame or a skip crosses
    // the entire exposure. A second take never overwrites the first print.
    pose(shutter, !retake, retake);
    rig.release(lin, shutter);
    align(lens, !retake);
    const previous = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(retake ? portrait : mistake);
      renderer.clear();
      renderer.render(scene, lens);
    } finally {
      renderer.setRenderTarget(previous);
      clearStudio();
      rig.release(lin, 0);
      cloth.show(false, 0);
    }
  }

  function draw(time: number, stage: number, takeTime: number, camera: T.PerspectiveCamera, tension = 0) {
    const taking = stage === 2 || stage === 6;
    const t = taking ? Math.min(takeTime, duration) : 0;
    const retake = stage === 6;
    const exposed = t >= shutter;
    const wrong = exposed && !retake;
    const flash = exposed ? 1 - ease((t - shutter - 0.057) / 0.318) : 0;
    const fit = Math.min(0.91, camera.aspect * 1.138);
    const viewing = t >= 2.14 && t < 6.61;
    clearStudio();
    if (taking && t < 6.61) pose(t, wrong, retake);
    else cloth.show(false, stage >= 3 && stage <= 5 ? 1 : 0);
    rig.show(time, stage, flash, tension, t);
    rig.release(lin, t);
    screen.show(viewing, camera.aspect, fit, flash, t - shutter);
    finder.show(stage);
    if (!taking) return;
    const wide = (degrees: number, width: number) => {
      const factor = Math.min(2, Math.max(1, width / camera.aspect));
      return (360 / Math.PI) * Math.atan(Math.tan(degrees * (Math.PI / 360)) * factor);
    };
    if (t < 0.82) {
      // Watch the winding knob turn, including its brass tick marks.
      const f = ease(t / 1.08);
      camera.position.set(0.318 - f * 0.116, 1.531 - f * 0.059, 8.904 - 0.033 * f);
      camera.lookAt(0.026, 1.27, 8.444);
      camera.fov = wide(39, 1.13);
    } else if (t < 2.14) {
      const f = ease((t - 0.59) / 1.93);
      camera.position.set(1.354 - 0.393 * f, 1.107 - 0.082 * f, 11.27 - 0.27 * f);
      camera.lookAt(0, 0.992 - 0.107 * f, 12.48);
      camera.fov = wide(46 - 5 * f, 0.88);
    } else if (viewing) {
      align(camera, wrong, fit);
      return;
    } else {
      const f = ease((t - 6.61) / (duration - 6.61));
      camera.position.set(0, 1.24 + f * 0.32, 12.218 - 0.418 * f);
      camera.lookAt(0, camera.position.y - 0.298 * (1 - f), 14.28);
      camera.fov = 60 + 10 * f;
    }
    camera.updateProjectionMatrix();
  }
  return {
    start,
    preview,
    draw,
    print,
    clearPrints: () => proofs.clear(),
    photo: (retake: boolean) => (retake ? portrait : mistake).texture,
    duration,
    shutter,
  };
}
