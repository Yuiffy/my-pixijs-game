import * as T from "three";
import type { PhotoRelatives, Relative } from "./studioHauntPlay";
import { lightbox } from "./studioHauntFilm";
import { moulding, printGuest } from "./studioHauntPrint";

function smooth(x: number) {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
}

// These bodies only cast a shadow on the portrait cloth. Two seated people
// lift their heads, stand, and leave by opposite sides of the photograph.
function silhouette(scene: T.Scene, side: number) {
  const actor = printGuest(side > 0 ? 0 : 7, true);
  const { root, printState } = actor;
  const cloth = new T.Group();
  cloth.position.z = 14.015;
  cloth.scale.z = 0.053;
  // A shallow projected stool anchors the seated silhouette to the floor.
  const chair = new T.InstancedMesh(
    new T.CylinderGeometry(1, 1, 1, 14),
    new T.MeshBasicMaterial({ color: 0x23191a, transparent: true, depthWrite: false }),
    3,
  );
  const x = side * 0.412;
  chair.setMatrixAt(0, new T.Matrix4().makeScale(0.362, 0.075, 0.29).setPosition(x, 0.815, 0.41));
  for (const s of [-1, 1]) {
    chair.setMatrixAt(
      s < 0 ? 1 : 2,
      new T.Matrix4().makeScale(0.034, 0.605, 0.03).setPosition(x + s * 0.247, 0.487, 0.38),
    );
  }
  cloth.add(root, chair);
  scene.add(cloth);
  root.visible = false;
  return (t: number) => {
    cloth.visible = t >= 0 && t < 2.37;
    if (!cloth.visible) return;
    root.visible = true;
    const u = t - (side > 0 ? 0.18 : 0);
    const turn = smooth(u / 0.51);
    const stand = smooth((u - 0.31) / 0.74);
    const leave = smooth((u - 0.83) / 1.39);
    printState.z = smooth(t * 5) * (1 - smooth((t - 1.58) / 0.79));
    chair.material.opacity = 0.96 * printState.z * (1 - leave);
    root.position.set(side * (0.412 + 1.259 * leave), 0.202, 0);
    root.rotation.y = Math.PI - side * (1.17 * leave + 0.43 * (1 - turn));
    root.scale.set(1.49, 2.276 / actor.height, 1.49);
    actor.update({
      time: t,
      distance: 6.8,
      walk: Math.sin(leave * Math.PI),
      stride: leave * 1.65,
      targetPitch: 0.54 - 0.62 * turn,
      targetYaw: side * (0.636 * (1 - turn) + 1.12 * leave),
      seated: 1 - stand,
    });
  };
}

// Tiny curls of emulsion detach for one beat after the shutter snaps. They
// retain the human silhouette while the rigid plate folds into the jamb.
function emulsionDust(scene: T.Scene) {
  const paper = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
  const flakes = new T.InstancedMesh(new T.PlaneGeometry(), paper, 82);
  const m = new T.Matrix4();
  const size = new T.Vector3();
  const spin = new T.Euler();
  const tint = new T.Color();
  const chips = Array.from({ length: flakes.count }, (_, i) => {
    const jitter = Math.sin(1.29 * i);
    const y = 0.182 + ((i * 137) % 197) / 100;
    const x = jitter * (y < 1.61 ? 0.28 : 0.139);
    const scale = 0.008 + 0.017 * 0.5 * (1 + Math.sin(i * 23.68));
    flakes.setColorAt(i, tint.set(i % 3 ? 0xf3c690 : 0xcfedff));
    return { x, y, scale, jitter };
  });
  flakes.frustumCulled = false;
  flakes.visible = false;
  scene.add(flakes);
  return (f: Relative, active: boolean) => {
    const t = f.sinceFlash;
    flakes.visible = active && !f.hidden && f.freeze > 0 && t > 0.065 && t < 0.98;
    if (!flakes.visible) return;
    flakes.position.set(f.x, 0, f.z);
    flakes.rotation.y = f.yaw;
    paper.opacity = 0.91 * (1 - smooth((t - 0.217) / 0.763));
    chips.forEach(({ x, y, scale, jitter }, i) => {
      const drift = 0.35 * Math.sin(i * 21.74) + 0.5 * jitter;
      const v = 1.1 + 0.49 * Math.sin(i * 0.491);
      const drop = y + t * v - 2.76 * t * t;
      m.makeRotationFromEuler(spin.set(i * 0.25 + t * 11.61, 12.4 * t + i, drift * 8.31));
      m.scale(size.set(scale, 2.13 * scale, scale));
      m.setPosition(x + t * drift, drop, 0.09 + 0.13 * Math.sin(i + t * 3));
      flakes.setMatrixAt(i, m);
    });
    flakes.instanceMatrix.needsUpdate = true;
  };
}

function visitor(scene: T.Scene, variant: number) {
  const shed = emulsionDust(scene);
  const actor = printGuest(variant);
  const { root, printState } = actor;
  const frame = variant >= 0 ? moulding() : undefined;
  const left = new T.Vector3();
  const right = new T.Vector3();
  root.visible = false;
  scene.add(root);
  if (frame) root.add(frame.trim);
  return (time: number, play: PhotoRelatives, f: Relative, active: boolean) => {
    shed(f, active);
    const exposed = f.sinceFlash;
    const pin = smooth(exposed / 0.364) * smooth(f.freeze / 0.56);
    const inverse = smooth(exposed / 0.073) * smooth(f.freeze / 0.55);
    const released = f.passed ? smooth(f.freeze / 0.67) : 1;
    const close = smooth((f.distance - 0.45) / 0.49);
    const alpha = released * (frame ? 1 : close * (1 - pin));
    root.visible = active && !f.hidden && alpha > 0.003;
    if (!root.visible) return;
    const pose = f.freeze > 0 ? time - exposed : time;
    const lift = f.reach;
    const press = f.aimed ? play.held : 0;
    const flat = frame ? 1 - 0.933 * inverse : 1;
    const size = frame ? 1.861 / actor.height : 1;
    const { side } = f;
    const hinge = side * (play.stage === 5 ? -1 : 1);
    root.position.set(f.x + side * 0.814 * pin, 0.009, f.z);
    root.rotation.set(0, f.yaw + hinge * 1.454 * pin, 0);
    root.scale.set(size, size, size * flat);
    // Empty frames fill in as the two silhouettes walk out of the cloth.
    const appear =
      frame && play.stage === 3
        ? Math.max(smooth((play.elapsed - 1.248) / 0.733), smooth((4.61 - f.distance) / 1.26), inverse)
        : 1;
    printState.set(0.2 + 0.74 * lift + press * 0.42, inverse, alpha * appear, 0);
    actor.update({
      time: pose,
      alarm: lift,
      walk: f.walk,
      stride: f.stride,
      reach: lift,
      attack: frame ? 0 : 0.18 + 0.73 * lift,
      targetYaw: f.gaze,
      targetPitch: 0.226 * (1 - lift) - 0.024 + 0.094 * Math.sin(pose * 2.27 + side),
      distance: f.distance,
    });
    if (!frame) return;
    const { trim, sheen } = frame;
    // Anchor the handles to this visitor's animated palms. The large frame
    // narrows around the view as the relatives ask you to stand together.
    left.set(-0.039, -0.059, 0.018);
    right.set(0.039, -0.059, 0.018);
    root.worldToLocal(actor.leftHand.localToWorld(left));
    root.worldToLocal(actor.rightHand.localToWorld(right));
    trim.scale.setScalar(1 / size);
    trim.position.lerpVectors(left, right, 0.5);
    trim.position.z += 0.019 * press;
    trim.rotation.z = Math.atan2(left.y - right.y, left.x - right.x) + 0.024 * Math.sin(pose * 1.62 + side);
    sheen.set(0.34 * lift + 0.64 * press, inverse, alpha, 0.21 * lift + 0.48 * press);
  };
}

export function hauntView(scene: T.Scene, play: PhotoRelatives) {
  const display = lightbox(scene);
  const shadows = [-1, 1].map((side) => silhouette(scene, side));
  const actors = [7, 0, -1].map((id) => visitor(scene, id));
  return (time: number, stage: number) => {
    display(time, stage, play);
    const active = stage === 3 || stage === 5;
    for (const draw of shadows) draw(stage === 3 ? play.elapsed : -1);
    actors.forEach((draw, i) => draw(time, play, play.figures[i], active));
  };
}
